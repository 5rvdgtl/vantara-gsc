import { google } from 'googleapis'

function auth(accessToken) {
  const a = new google.auth.OAuth2(process.env.GOOGLE_CLIENT_ID, process.env.GOOGLE_CLIENT_SECRET)
  a.setCredentials({ access_token: accessToken })
  return a
}

export async function listGSCSites(token) {
  const wm = google.webmasters({ version: 'v3', auth: auth(token) })
  const res = await wm.sites.list()
  return (res.data.siteEntry || []).map(s => ({ url: s.siteUrl }))
}

export async function getGSCData(token, siteUrl, startDate, endDate, dimensions, queryFilter = null) {
  const wm = google.webmasters({ version: 'v3', auth: auth(token) })
  const body = { startDate, endDate, dimensions, rowLimit: 500 }
  if (queryFilter) {
    body.dimensionFilterGroups = [{ filters: [{ dimension: 'query', operator: 'equals', expression: queryFilter }] }]
  }
  const res = await wm.searchanalytics.query({ siteUrl, requestBody: body })
  return res.data.rows || []
}

export async function getGSCSitemaps(token, siteUrl) {
  const wm = google.webmasters({ version: 'v3', auth: auth(token) })
  const res = await wm.sitemaps.list({ siteUrl })
  return res.data.sitemap || []
}

export async function listGA4Properties(token) {
  const admin = google.analyticsadmin({ version: 'v1beta', auth: auth(token) })
  const res = await admin.properties.list({ filter: 'parent:accounts/-' })
  return (res.data.properties || []).map(p => ({ id: p.name.split('/')[1], displayName: p.displayName }))
}

export async function getGA4Report(token, propertyId, startDate, endDate, metrics, dimensions = []) {
  const analytics = google.analyticsdata({ version: 'v1beta', auth: auth(token) })
  const res = await analytics.properties.runReport({
    property: `properties/${propertyId}`,
    requestBody: {
      dateRanges: [{ startDate, endDate }],
      metrics: metrics.map(m => ({ name: m })),
      dimensions: dimensions.map(d => ({ name: d })),
      limit: 500,
    },
  })
  return res.data
}
