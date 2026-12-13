import { getServerSession } from 'next-auth/next'
import { authOptions } from './auth/[...nextauth]'
import { getGA4Report } from '../../lib/google'

const cache = new Map()
const TTL = 3 * 60 * 1000

export default async function handler(req, res) {
  const session = await getServerSession(req, res, authOptions)
  if (!session) return res.status(401).json({ error: 'Not authenticated' })

  const { propertyId, days = '28', type = 'overview' } = req.query
  if (!propertyId) return res.status(400).json({ error: 'propertyId required' })

  const key = `${session.accessToken.slice(-8)}|${propertyId}|${days}|${type}`
  const hit = cache.get(key)
  if (hit && Date.now() - hit.ts < TTL) return res.json(hit.data)

  const end = new Date().toISOString().split('T')[0]
  const start = new Date(Date.now() - parseInt(days) * 86400000).toISOString().split('T')[0]

  try {
    let data = {}
    if (type === 'overview') {
      const r = await getGA4Report(session.accessToken, propertyId, start, end, ['sessions','totalUsers','conversions','purchaseRevenue','bounceRate','engagementRate'])
      const row = r.rows?.[0]?.metricValues || []
      data.overview = Object.fromEntries((r.metricHeaders||[]).map((h,i) => [h.name, parseFloat(row[i]?.value||0)]))
    }
    if (type === 'channels') {
      const r = await getGA4Report(session.accessToken, propertyId, start, end, ['sessions','totalUsers','conversions','purchaseRevenue'], ['sessionDefaultChannelGroup'])
      data.channels = (r.rows||[]).map(row => ({ channel: row.dimensionValues[0].value, sessions: parseInt(row.metricValues[0].value), users: parseInt(row.metricValues[1].value), conversions: parseInt(row.metricValues[2].value), revenue: parseFloat(row.metricValues[3].value) }))
    }
    if (type === 'pages') {
      const r = await getGA4Report(session.accessToken, propertyId, start, end, ['screenPageViews','sessions','bounceRate','conversions'], ['pagePath'])
      data.pages = (r.rows||[]).map(row => ({ page: row.dimensionValues[0].value, views: parseInt(row.metricValues[0].value), sessions: parseInt(row.metricValues[1].value), bounceRate: parseFloat(row.metricValues[2].value), conversions: parseInt(row.metricValues[3].value) }))
    }
    if (type === 'geo') {
      const r = await getGA4Report(session.accessToken, propertyId, start, end, ['sessions','totalUsers','conversions'], ['country'])
      data.geo = (r.rows||[]).map(row => ({ country: row.dimensionValues[0].value, sessions: parseInt(row.metricValues[0].value), users: parseInt(row.metricValues[1].value), conversions: parseInt(row.metricValues[2].value) }))
    }
    if (type === 'sources') {
      const r = await getGA4Report(session.accessToken, propertyId, start, end, ['sessions','totalUsers','conversions'], ['sessionSource','sessionMedium'])
      data.sources = (r.rows||[]).map(row => ({ source: row.dimensionValues[0].value, medium: row.dimensionValues[1].value, sessions: parseInt(row.metricValues[0].value), users: parseInt(row.metricValues[1].value), conversions: parseInt(row.metricValues[2].value) }))
    }
    cache.set(key, { data, ts: Date.now() })
    res.json(data)
  } catch (e) { res.status(500).json({ error: e.message }) }
}
