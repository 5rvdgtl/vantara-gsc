import { serialize, parse } from 'cookie'

const COOKIE = 'vantara_agency'
const SECRET = process.env.AGENCY_SECRET || 'vantara5rv2024'

export function isAgencyAuthed(req) {
  const cookies = parse(req.headers.cookie || '')
  try { return Buffer.from(cookies[COOKIE]||'','base64').toString() === SECRET+':ok' } catch { return false }
}

export default function handler(req, res) {
  if (req.method === 'POST') {
    const { username, password } = req.body
    const u = process.env.AGENCY_USERNAME || '5rv'
    const p = process.env.AGENCY_PASSWORD || '5rv'
    if (username === u && password === p) {
      res.setHeader('Set-Cookie', serialize(COOKIE, Buffer.from(SECRET+':ok').toString('base64'), {
        httpOnly: true, secure: process.env.NODE_ENV==='production', sameSite:'lax', maxAge: 60*60*24*30, path:'/'
      }))
      return res.json({ ok: true })
    }
    return res.status(401).json({ error: 'Incorrect credentials' })
  }
  if (req.method === 'DELETE') {
    res.setHeader('Set-Cookie', serialize(COOKIE, '', { maxAge: -1, path:'/' }))
    return res.json({ ok: true })
  }
  res.status(405).end()
}
