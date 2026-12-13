import { getServerSession } from 'next-auth/next'
import { authOptions } from './auth/[...nextauth]'
import { listGSCSites, listGA4Properties } from '../../lib/google'

export default async function handler(req, res) {
  const session = await getServerSession(req, res, authOptions)
  if (!session) return res.status(401).json({ error: 'Not authenticated' })
  try {
    const [gsc, ga4] = await Promise.all([
      listGSCSites(session.accessToken).catch(() => []),
      listGA4Properties(session.accessToken).catch(() => []),
    ])
    res.json({ gsc, ga4 })
  } catch (e) { res.status(500).json({ error: e.message }) }
}
