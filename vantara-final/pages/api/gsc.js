import { getServerSession } from 'next-auth/next'
import { authOptions } from './auth/[...nextauth]'
import { getGSCData, getGSCSitemaps } from '../../lib/google'

const cache = new Map()
const TTL = 3 * 60 * 1000

export default async function handler(req, res) {
  const session = await getServerSession(req, res, authOptions)
  if (!session) return res.status(401).json({ error: 'Not authenticated' })

  const { site, days = '28', type = 'queries' } = req.query
  if (!site) return res.status(400).json({ error: 'site required' })

  const key = `${session.accessToken.slice(-8)}|${site}|${days}|${type}`
  const hit = cache.get(key)
  if (hit && Date.now() - hit.ts < TTL) return res.json(hit.data)

  const end = new Date().toISOString().split('T')[0]
  const start = new Date(Date.now() - parseInt(days) * 86400000).toISOString().split('T')[0]

  try {
    let data = {}
    const dim = { queries: ['query'], pages: ['page'], countries: ['country'], devices: ['device'] }
    if (dim[type]) {
      const rows = await getGSCData(session.accessToken, site, start, end, dim[type])
      const mapKey = { queries: 'query', pages: 'url', countries: 'country', devices: 'device' }[type]
      data[type] = rows.map(r => ({ [mapKey]: r.keys[0], clicks: r.clicks, impressions: r.impressions, ctr: +(r.ctr*100).toFixed(2), position: +r.position.toFixed(1) }))
    }
    // keyword → page mapping: fetch query+page together, group by query
    if (type === 'keyword_pages') {
      const { query } = req.query
      if (!query) return res.status(400).json({ error: 'query param required' })
      const rows = await getGSCData(session.accessToken, site, start, end, ['query', 'page'], query)
      data.pages = rows.map(r => ({ url: r.keys[1], clicks: r.clicks, impressions: r.impressions, ctr: +(r.ctr*100).toFixed(2), position: +r.position.toFixed(1) }))
    }
    if (type === 'sitemaps') {
      const sm = await getGSCSitemaps(session.accessToken, site)
      data.sitemaps = sm.map(s => ({ path: s.path, type: s.type, lastDownloaded: s.lastDownloaded, warnings: s.warnings||0, errors: s.errors||0, contents: (s.contents||[]).map(c => ({ type: c.type, submitted: c.submitted, indexed: c.indexed })) }))
    }
    cache.set(key, { data, ts: Date.now() })
    res.json(data)
  } catch (e) { res.status(500).json({ error: e.message }) }
}
