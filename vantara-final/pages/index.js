import { useSession, signIn, signOut } from 'next-auth/react'
import { useState, useEffect, useRef, useCallback } from 'react'

// ── WARM NEUTRAL PALETTE ─────────────────────────────────────────────────
const C = {
  bg: '#F7F5F2',      // warm off-white
  sf: '#FFFFFF',      // white cards
  sf2: '#F0EDE8',     // subtle hover
  bd: '#E5E0D8',      // warm border
  ac: '#1A56DB',      // strong blue — readable, not neon
  adim: 'rgba(26,86,219,0.08)',
  gn: '#0D7E4A',      // forest green — not neon
  rd: '#C0392B',      // deep red
  pu: '#6B46C1',      // muted purple
  yl: '#B45309',      // amber — warm not garish
  mu: '#6B7280',      // grey text
  tx: '#111827',      // near black
  tx2: '#374151',     // dark grey
  tx3: '#6B7280',     // medium grey
  sidebar: '#1C1917', // warm near-black sidebar
  sdtx: '#F5F4F2',    // sidebar text
  sdmu: '#A8A29E',    // sidebar muted
  sdbd: '#292524',    // sidebar border
  sdac: '#60A5FA',    // sidebar accent (lighter blue on dark)
}

const fmt = n => n == null ? '—' : n >= 1000000 ? (n/1000000).toFixed(1)+'M' : n >= 1000 ? (n/1000).toFixed(1)+'k' : String(Math.round(n))
const fmtc = n => n == null ? '—' : '£' + Number(n).toFixed(0).replace(/\B(?=(\d{3})+(?!\d))/g, ',')
const fmtp = n => n == null ? '—' : (n * 100).toFixed(1) + '%'

function posBadge(p) {
  if (p <= 3) return <span style={{display:'inline-flex',alignItems:'center',justifyContent:'center',minWidth:34,height:20,borderRadius:3,fontSize:11,fontWeight:600,background:'#D1FAE5',color:'#065F46',padding:'0 5px'}}>{p}</span>
  if (p <= 10) return <span style={{display:'inline-flex',alignItems:'center',justifyContent:'center',minWidth:34,height:20,borderRadius:3,fontSize:11,fontWeight:600,background:'#FEF3C7',color:'#92400E',padding:'0 5px'}}>{p}</span>
  return <span style={{display:'inline-flex',alignItems:'center',justifyContent:'center',minWidth:34,height:20,borderRadius:3,fontSize:11,fontWeight:600,background:'#FEE2E2',color:'#991B1B',padding:'0 5px'}}>{p}</span>
}

function Tile({ label, value, color, sub, delta }) {
  const isNeg = delta && delta.startsWith('-')
  return (
    <div style={{background:C.sf,border:`1px solid ${C.bd}`,borderRadius:8,padding:'18px 20px 16px',boxShadow:'0 1px 3px rgba(0,0,0,0.04)'}}>
      <div style={{fontSize:11,fontWeight:500,color:C.mu,marginBottom:8,textTransform:'uppercase',letterSpacing:'0.05em'}}>{label}</div>
      <div style={{fontSize:26,fontWeight:700,color:C.tx,letterSpacing:'-0.5px',lineHeight:1}}>{value}</div>
      {delta && <div style={{fontSize:11,color:isNeg?C.rd:C.gn,marginTop:6,fontWeight:500}}>{delta}</div>}
      {sub && !delta && <div style={{fontSize:11,color:C.mu,marginTop:5}}>{sub}</div>}
    </div>
  )
}

function Bar({ val, max, color }) {
  return (
    <div style={{display:'flex',alignItems:'center',gap:8,justifyContent:'flex-end'}}>
      <span style={{color:C.tx2,fontSize:13}}>{fmt(val)}</span>
      <div style={{width:48,height:3,background:C.bd,borderRadius:2,position:'relative',flexShrink:0}}>
        <div style={{position:'absolute',left:0,top:0,height:'100%',width:max>0?Math.min((val/max)*100,100)+'%':'0%',background:color,borderRadius:2}}/>
      </div>
    </div>
  )
}

function Card({ title, extra, children, noPad }) {
  return (
    <div style={{background:C.sf,border:`1px solid ${C.bd}`,borderRadius:8,overflow:'hidden',boxShadow:'0 1px 3px rgba(0,0,0,0.04)'}}>
      <div style={{padding:'14px 20px',borderBottom:`1px solid ${C.bd}`,display:'flex',alignItems:'center',justifyContent:'space-between'}}>
        <div style={{fontSize:13,fontWeight:600,color:C.tx}}>{title}</div>
        {extra}
      </div>
      {children}
    </div>
  )
}

function TH({ cols }) {
  return (
    <thead><tr style={{borderBottom:`1px solid ${C.bd}`}}>{cols.map((c, i) => (
      <th key={i} style={{padding:'9px 16px',textAlign:i===0?'left':'right',fontSize:11,fontWeight:500,color:C.mu,background:'#FAFAF9',whiteSpace:'nowrap'}}>{c}</th>
    ))}</tr></thead>
  )
}

function Empty({ msg }) {
  return <div style={{padding:'32px 20px',color:C.mu,fontSize:13,textAlign:'center'}}>{msg}</div>
}

// ── AGENCY LOGIN ─────────────────────────────────────────────────────────
function AgencyLogin({ onSuccess }) {
  const [un, setUn] = useState('')
  const [pw, setPw] = useState('')
  const [err, setErr] = useState('')

  async function doLogin(e) {
    e.preventDefault()
    const r = await fetch('/api/agency-login', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username: un, password: pw }),
    })
    if (r.ok) onSuccess()
    else setErr('Incorrect username or password')
  }

  return (
    <div style={{minHeight:'100vh',background:'#F7F5F2',display:'flex',alignItems:'center',justifyContent:'center',fontFamily:'Inter,sans-serif'}}>
      <style>{`@import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=DM+Serif+Display&display=swap');*{box-sizing:border-box;margin:0;padding:0;}`}</style>
      <form onSubmit={doLogin} style={{width:360,background:'#fff',border:'1px solid #E5E0D8',borderRadius:12,padding:'40px 36px',display:'flex',flexDirection:'column',gap:20,boxShadow:'0 4px 24px rgba(0,0,0,0.06)'}}>
        <div>
          <div style={{fontFamily:"'DM Serif Display',serif",fontSize:26,color:'#111827',letterSpacing:'-0.5px'}}>Vantara</div>
          <div style={{color:'#6B7280',fontSize:12,marginTop:4}}>Search performance dashboard</div>
        </div>
        <label style={{display:'flex',flexDirection:'column',gap:5}}>
          <span style={{fontSize:12,fontWeight:500,color:'#374151'}}>Username</span>
          <input value={un} onChange={e=>setUn(e.target.value)} type="text" placeholder="Username"
            style={{background:'#F9F8F6',border:'1px solid #E5E0D8',borderRadius:6,padding:'10px 12px',color:'#111827',fontSize:14,fontFamily:'inherit',outline:'none'}}
            onFocus={e=>e.target.style.borderColor='#1A56DB'} onBlur={e=>e.target.style.borderColor='#E5E0D8'}/>
        </label>
        <label style={{display:'flex',flexDirection:'column',gap:5}}>
          <span style={{fontSize:12,fontWeight:500,color:'#374151'}}>Password</span>
          <input value={pw} onChange={e=>setPw(e.target.value)} type="password" placeholder="Password"
            style={{background:'#F9F8F6',border:'1px solid #E5E0D8',borderRadius:6,padding:'10px 12px',color:'#111827',fontSize:14,fontFamily:'inherit',outline:'none'}}
            onFocus={e=>e.target.style.borderColor='#1A56DB'} onBlur={e=>e.target.style.borderColor='#E5E0D8'}/>
        </label>
        {err && <div style={{color:'#C0392B',fontSize:12}}>{err}</div>}
        <button type="submit" style={{background:'#1A56DB',color:'#fff',border:'none',borderRadius:6,padding:'11px',fontSize:14,fontWeight:600,cursor:'pointer',fontFamily:'inherit',marginTop:4}}>Sign in</button>
        <div style={{textAlign:'center',color:'#9CA3AF',fontSize:11}}>Vantara by 5RV Digital</div>
      </form>
    </div>
  )
}

// ── AI CHATBOT ───────────────────────────────────────────────────────────
function AIChatbot({ data, queries, channels, ga4ov, sitemaps, striking }) {
  const [open, setOpen] = useState(false)
  const [messages, setMessages] = useState([
    { role: 'assistant', text: 'Ask me anything about your data. For example: "Why did my traffic drop?" or "Which pages should I focus on?"' }
  ])
  const [input, setInput] = useState('')
  const bottomRef = useRef()

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: 'smooth' }) }, [messages])

  function analyse(q) {
    const lower = q.toLowerCase()
    const totalClicks = queries.reduce((s, r) => s + r.clicks, 0)
    const totalImpr = queries.reduce((s, r) => s + r.impressions, 0)
    const avgCTR = totalImpr ? (totalClicks / totalImpr * 100).toFixed(2) : 0
    const avgPos = queries.length ? (queries.reduce((s, r) => s + r.position, 0) / queries.length).toFixed(1) : 0
    const strikingCount = striking.length
    const smErrors = sitemaps.filter(s => s.errors > 0).length
    const noData = queries.length === 0

    if (noData) return 'No GSC data loaded yet. Connect your Google account in Settings, then select a property from the sidebar.'

    // Top keywords
    const top3 = queries.slice(0, 3).map(r => `"${r.query}" (pos ${r.position}, ${r.clicks} clicks)`).join(', ')
    // Low CTR high impression keywords
    const lowCTR = queries.filter(r => r.impressions > 100 && r.ctr < 2).slice(0, 3)
    // Best performing
    const topClick = queries[0]

    if (lower.includes('top keyword') || lower.includes('best keyword') || lower.includes('top 3') || lower.includes('top query')) {
      return `Your top keywords are: ${top3}. ${topClick ? `"${topClick.query}" drives the most clicks at ${topClick.clicks} clicks from position ${topClick.position}.` : ''}`
    }

    if (lower.includes('impression') || lower.includes('visibility')) {
      return `Total impressions: ${fmt(totalImpr)} across ${queries.length} keywords. Average position is ${avgPos}. ${totalImpr > 0 && parseFloat(avgCTR) < 3 ? `You're getting good visibility but only converting ${avgCTR}% of impressions to clicks — your titles and descriptions need attention.` : 'Your click-through rate looks healthy relative to impressions.'}`
    }

    if (lower.includes('low ctr') || lower.includes('ctr') || lower.includes('click through') || lower.includes('title')) {
      if (lowCTR.length > 0) return `${lowCTR.length} keywords have over 100 impressions but under 2% CTR: ${lowCTR.map(r => `"${r.query}" (${r.impressions} impr, ${r.ctr}% CTR, pos ${r.position})`).join('; ')}. These are your fastest CTR wins — rewrite the title tags on the pages ranking for them.`
      return `Average CTR is ${avgCTR}%. ${parseFloat(avgCTR) < 3 ? 'Below 3% is worth improving. Click any keyword in the GSC tab to see which page ranks, then update that page\'s title tag.' : 'That\'s healthy. Focus on moving position 4–15 keywords into the top 3 to compound it.'}`
    }

    if (lower.includes('striking') || lower.includes('quick win') || lower.includes('position 4') || lower.includes('page 1')) {
      if (strikingCount === 0) return `No keywords currently in positions 4–15. Most traffic is either in top 3 or beyond page 2. Check the Overview tab for a full breakdown.`
      const examples = striking.slice(0, 3).map(r => `"${r.query}" at position ${r.position} (${r.impressions} impressions)`).join(', ')
      return `${strikingCount} keywords in striking distance (positions 4–15): ${examples}. These already rank — a content refresh or stronger title tag can push them into top 3 without needing new backlinks.`
    }

    if (lower.includes('drop') || lower.includes('fell') || lower.includes('why') || lower.includes('traffic')) {
      const issues = []
      if (parseFloat(avgCTR) < 2) issues.push(`CTR is ${avgCTR}% (below 2% benchmark)`)
      if (parseFloat(avgPos) > 20) issues.push(`average position is ${avgPos} — most content is on page 2+`)
      if (smErrors > 0) issues.push(`${smErrors} sitemap error${smErrors > 1 ? 's' : ''} could be blocking crawling`)
      if (issues.length === 0) return `No obvious issues in the current data. ${fmt(totalClicks)} clicks, ${fmt(totalImpr)} impressions, average position ${avgPos}. Try switching to 90 days to see if there's a longer trend.`
      return `Possible reasons: ${issues.join('; ')}. The most actionable fix is usually CTR — start with the keywords that have high impressions but low clicks.`
    }

    if (lower.includes('sitemap')) {
      if (smErrors > 0) return `${smErrors} sitemap error${smErrors > 1 ? 's' : ''} found. Check the Sitemaps tab for the specific URLs — common causes are expired sitemap paths or pages returning wrong status codes.`
      if (sitemaps.length === 0) return 'No sitemaps loaded yet. Select a GSC property in the sidebar.'
      return `${sitemaps.length} sitemap${sitemaps.length > 1 ? 's' : ''} submitted, all clean — no errors flagged.`
    }

    if (lower.includes('channel') || lower.includes('source') || lower.includes('organic') || lower.includes('ga4')) {
      if (channels.length === 0) return 'No GA4 data loaded. Connect GA4 in Settings — it uses the same Google login as GSC.'
      const top = channels[0]
      const organic = channels.find(c => c.channel?.toLowerCase().includes('organic'))
      return `Top channel: ${top?.channel} with ${fmt(top?.sessions)} sessions. ${organic ? `Organic search brings ${fmt(organic.sessions)} sessions.` : ''} ${ga4ov.bounceRate > 0.6 ? `Bounce rate is ${fmtp(ga4ov.bounceRate)} — above 60% suggests some landing pages don't match search intent.` : `Bounce rate is ${fmtp(ga4ov.bounceRate)} — looking healthy.`}`
    }

    if (lower.includes('fix') || lower.includes('focus') || lower.includes('priority') || lower.includes('what should') || lower.includes('recommend')) {
      const fixes = []
      if (strikingCount > 0) fixes.push(`update content on your ${strikingCount} striking-distance keywords (positions 4–15) — biggest ranking upside with least effort`)
      if (lowCTR.length > 0) fixes.push(`rewrite title tags for ${lowCTR.length} keywords with high impressions but under 2% CTR`)
      if (smErrors > 0) fixes.push(`fix ${smErrors} sitemap error${smErrors > 1 ? 's' : ''}`)
      if (fixes.length === 0) return `Things look solid. ${fmt(totalClicks)} clicks at ${avgCTR}% CTR, position ${avgPos}. Focus on building content around your top impression keywords to compound growth.`
      return `Top priorities: 1) ${fixes.join('. 2) ')}.`
    }

    return `Current data: ${fmt(totalClicks)} clicks, ${fmt(totalImpr)} impressions, ${avgCTR}% CTR, average position ${avgPos}, ${strikingCount} keywords in striking distance. Ask about specific topics: "top keywords", "low CTR", "quick wins", "why is traffic down", "sitemap errors", or "what should I fix".`
  }

  function send() {
    if (!input.trim()) return
    const userMsg = input.trim()
    setInput('')
    setMessages(m => [...m, { role: 'user', text: userMsg }])
    setTimeout(() => {
      setMessages(m => [...m, { role: 'assistant', text: analyse(userMsg) }])
    }, 400)
  }

  return (
    <div style={{position:'fixed',bottom:24,right:24,zIndex:100}}>
      {open && (
        <div style={{width:360,height:440,background:C.sf,border:`1px solid ${C.bd}`,borderRadius:12,boxShadow:'0 8px 32px rgba(0,0,0,0.12)',display:'flex',flexDirection:'column',marginBottom:12,overflow:'hidden'}}>
          <div style={{padding:'14px 16px',borderBottom:`1px solid ${C.bd}`,display:'flex',alignItems:'center',justifyContent:'space-between',background:'#FAFAF9'}}>
            <div>
              <div style={{fontSize:13,fontWeight:600,color:C.tx}}>Ask about your data</div>
              <div style={{fontSize:11,color:C.mu,marginTop:1}}>Answers based on your live GSC and GA4 data</div>
            </div>
            <button onClick={()=>setOpen(false)} style={{background:'none',border:'none',cursor:'pointer',color:C.mu,fontSize:16,lineHeight:1}}>✕</button>
          </div>
          <div style={{flex:1,overflowY:'auto',padding:'14px 16px',display:'flex',flexDirection:'column',gap:10}}>
            {messages.map((m, i) => (
              <div key={i} style={{display:'flex',justifyContent:m.role==='user'?'flex-end':'flex-start'}}>
                <div style={{maxWidth:'85%',padding:'9px 13px',borderRadius:8,fontSize:13,lineHeight:1.5,background:m.role==='user'?C.ac:'#F0EDE8',color:m.role==='user'?'#fff':C.tx}}>
                  {m.text}
                </div>
              </div>
            ))}
            <div ref={bottomRef}/>
          </div>
          <div style={{padding:'10px 12px',borderTop:`1px solid ${C.bd}`,display:'flex',gap:8}}>
            <input value={input} onChange={e=>setInput(e.target.value)} onKeyDown={e=>e.key==='Enter'&&send()} placeholder="Ask a question..." style={{flex:1,background:'#F9F8F6',border:`1px solid ${C.bd}`,borderRadius:6,padding:'8px 12px',fontSize:13,fontFamily:'inherit',outline:'none',color:C.tx}}/>
            <button onClick={send} style={{background:C.ac,color:'#fff',border:'none',borderRadius:6,padding:'8px 14px',fontSize:13,fontWeight:600,cursor:'pointer',fontFamily:'inherit'}}>Send</button>
          </div>
        </div>
      )}
      <button onClick={()=>setOpen(o=>!o)} style={{background:C.ac,color:'#fff',border:'none',borderRadius:50,width:48,height:48,fontSize:20,cursor:'pointer',boxShadow:'0 4px 12px rgba(26,86,219,0.3)',display:'flex',alignItems:'center',justifyContent:'center',marginLeft:'auto'}}>
        {open ? '✕' : '?'}
      </button>
    </div>
  )
}

const NAV = [
  { id: 'ov', label: 'Overview' },
  { id: 'gsc', label: 'GSC Performance' },
  { id: 'ga4', label: 'GA4 Analytics' },
  { id: 'geo', label: 'Location' },
  { id: 'sources', label: 'Traffic Sources' },
  { id: 'pages', label: 'Pages' },
  { id: 'sm', label: 'Sitemaps' },
]

export default function Dashboard() {
  const { data: session, status } = useSession()
  const [agencyAuthed, setAgencyAuthed] = useState(false)
  const [view, setView] = useState('dashboard')
  const [sites, setSites] = useState({ gsc: [], ga4: [] })
  const [gscSite, setGscSite] = useState('')
  const [ga4Prop, setGa4Prop] = useState('')
  const [tab, setTab] = useState('ov')
  const [days, setDays] = useState(28)
  const [gscTab, setGscTab] = useState('queries')
  const [data, setData] = useState({})
  const [loading, setLoading] = useState(false)
  const [drill, setDrill] = useState(null)
  const [drillPages, setDrillPages] = useState([])
  const [drillLoading, setDrillLoading] = useState(false)
  const [countdown, setCountdown] = useState(180)
  const timer = useRef()

  useEffect(() => {
    if (session) {
      fetch('/api/sites').then(r => r.json()).then(d => {
        if (!d.error) {
          setSites(d)
          if (d.gsc?.length) setGscSite(d.gsc[0].url)
          if (d.ga4?.length) setGa4Prop(d.ga4[0].id)
        }
      })
    }
  }, [session])

  const fetchAll = useCallback(async () => {
    if (!session) return
    setLoading(true)
    const p = []
    if (gscSite) {
      const types = tab === 'gsc' ? [gscTab] : tab === 'pages' ? ['pages'] : tab === 'sm' ? ['sitemaps'] : ['queries', 'pages']
      types.forEach(t => p.push(
        fetch(`/api/gsc?site=${encodeURIComponent(gscSite)}&days=${days}&type=${t}`)
          .then(r => r.json()).then(d => setData(prev => ({ ...prev, [`gsc_${t}`]: d })))
      ))
    }
    if (ga4Prop) {
      const types = tab === 'ga4' ? ['overview', 'channels', 'pages'] : tab === 'geo' ? ['overview', 'geo'] : tab === 'sources' ? ['overview', 'sources'] : ['overview', 'channels']
      types.forEach(t => p.push(
        fetch(`/api/ga4?propertyId=${ga4Prop}&days=${days}&type=${t}`)
          .then(r => r.json()).then(d => setData(prev => ({ ...prev, [`ga4_${t}`]: d })))
      ))
    }
    await Promise.all(p)
    setLoading(false)
  }, [session, gscSite, ga4Prop, tab, days, gscTab])

  useEffect(() => { fetchAll() }, [tab, gscSite, ga4Prop, days, gscTab])

  useEffect(() => {
    clearInterval(timer.current)
    if (!session) return
    timer.current = setInterval(() => {
      setCountdown(c => { if (c <= 1) { fetchAll(); return 180 } return c - 1 })
    }, 1000)
    return () => clearInterval(timer.current)
  }, [session, fetchAll])

  const queries = data.gsc_queries?.queries || []
  const gscPages = data.gsc_pages?.pages || []
  const countries = data.gsc_countries?.countries || []
  const devices = data.gsc_devices?.devices || []
  const sitemaps = data.gsc_sitemaps?.sitemaps || []
  const ga4ov = data.ga4_overview?.overview || {}
  const channels = data.ga4_channels?.channels || []
  const ga4pages = data.ga4_pages?.pages || []
  const geo = data.ga4_geo?.geo || []
  const sources = data.ga4_sources?.sources || []
  const striking = queries.filter(r => r.position >= 4 && r.position <= 15)
  const totalClicks = queries.reduce((s, r) => s + r.clicks, 0)
  const totalImpr = queries.reduce((s, r) => s + r.impressions, 0)
  const avgCTR = totalImpr ? (totalClicks / totalImpr * 100).toFixed(2) + '%' : '—'
  const avgPos = queries.length ? (queries.reduce((s, r) => s + r.position, 0) / queries.length).toFixed(1) : '—'
  const mins = Math.floor(countdown / 60), secs = countdown % 60

  async function openKeywordDrill(r) {
    setDrill({ type: 'kw', data: r })
    setDrillPages([])
    if (!gscSite || !session) return
    setDrillLoading(true)
    try {
      const res = await fetch(`/api/gsc?site=${encodeURIComponent(gscSite)}&days=${days}&type=keyword_pages&query=${encodeURIComponent(r.query)}`)
      const d = await res.json()
      setDrillPages(d.pages || [])
    } catch(e) { setDrillPages([]) }
    setDrillLoading(false)
  }

  if (!agencyAuthed) return <AgencyLogin onSuccess={() => setAgencyAuthed(true)} />

  // SETTINGS
  if (view === 'settings') return (
    <div style={{ minHeight: '100vh', background: C.bg, fontFamily: 'Inter, sans-serif' }}>
      <style>{`@import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=DM+Serif+Display&display=swap');*{box-sizing:border-box;margin:0;padding:0;}`}</style>
      <div style={{ maxWidth: 640, margin: '0 auto', padding: '48px 24px' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 32 }}>
          <div>
            <div style={{ fontFamily: "'DM Serif Display',serif", fontSize: 22, color: C.tx }}>Vantara</div>
            <div style={{ fontSize: 13, color: C.mu, marginTop: 2 }}>Settings</div>
          </div>
          <button onClick={() => setView('dashboard')} style={{ background: C.sf, border: `1px solid ${C.bd}`, borderRadius: 6, padding: '7px 14px', fontSize: 12, color: C.tx2, cursor: 'pointer', fontFamily: 'inherit' }}>Back</button>
        </div>

        <div style={{ background: C.sf, border: `1px solid ${C.bd}`, borderRadius: 8, marginBottom: 12, overflow: 'hidden', boxShadow: '0 1px 3px rgba(0,0,0,0.04)' }}>
          <div style={{ padding: '16px 20px', borderBottom: `1px solid ${C.bd}`, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div>
              <div style={{ fontSize: 14, fontWeight: 600, color: C.tx }}>Google Search Console + GA4</div>
              <div style={{ fontSize: 12, color: C.mu, marginTop: 2 }}>One Google sign-in loads all your properties</div>
            </div>
            {session
              ? <span style={{ background: '#D1FAE5', color: '#065F46', padding: '4px 12px', borderRadius: 20, fontSize: 12, fontWeight: 600 }}>Connected</span>
              : <button onClick={() => signIn('google', { callbackUrl: '/' })} style={{ display: 'flex', alignItems: 'center', gap: 8, background: '#fff', color: '#1a1a1a', border: '1px solid #E5E0D8', borderRadius: 6, padding: '8px 14px', fontSize: 13, fontWeight: 600, cursor: 'pointer', fontFamily: 'inherit', boxShadow: '0 1px 2px rgba(0,0,0,0.05)' }}>
                <svg width="16" height="16" viewBox="0 0 24 24"><path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/><path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/><path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/><path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/></svg>
                Connect with Google
              </button>
            }
          </div>
          {!session && (
            <div style={{ padding: '16px 20px' }}>
              <div style={{ fontSize: 12, color: C.tx2, lineHeight: 1.7 }}>Sign in with the Google account that owns your GSC and GA4 properties. We only read data — nothing is stored or changed in your account.</div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6, marginTop: 12 }}>
                {['Sign in with Google below', 'Allow read access to Search Console and Analytics', 'Your properties appear in the dropdowns automatically'].map((s, i) => (
                  <div key={i} style={{ display: 'flex', gap: 10, fontSize: 12, color: C.mu }}>
                    <span style={{ color: C.ac, fontWeight: 700, flexShrink: 0, width: 16 }}>{i + 1}.</span>{s}
                  </div>
                ))}
              </div>
            </div>
          )}
          {session && (
            <div style={{ padding: '12px 20px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div style={{ fontSize: 12, color: C.mu }}>{session.user?.email}</div>
              <button onClick={() => signOut()} style={{ background: '#FEE2E2', border: '1px solid #FECACA', borderRadius: 6, padding: '5px 12px', fontSize: 12, color: C.rd, cursor: 'pointer', fontFamily: 'inherit' }}>Disconnect</button>
            </div>
          )}
        </div>

        <div style={{ background: C.sf, border: `1px solid ${C.bd}`, borderRadius: 8, overflow: 'hidden', boxShadow: '0 1px 3px rgba(0,0,0,0.04)' }}>
          <div style={{ padding: '16px 20px', borderBottom: `1px solid ${C.bd}` }}>
            <div style={{ fontSize: 14, fontWeight: 600, color: C.tx }}>Dashboard login</div>
            <div style={{ fontSize: 12, color: C.mu, marginTop: 2 }}>Change username or password in Vercel environment variables</div>
          </div>
          <div style={{ padding: '14px 20px', fontSize: 12, color: C.tx2, lineHeight: 1.7 }}>
            Update <code style={{ background: C.sf2, padding: '1px 6px', borderRadius: 3, fontSize: 11 }}>AGENCY_USERNAME</code> and <code style={{ background: C.sf2, padding: '1px 6px', borderRadius: 3, fontSize: 11 }}>AGENCY_PASSWORD</code> in your Vercel project settings, then redeploy.
          </div>
        </div>
      </div>
    </div>
  )

  // DASHBOARD
  return (
    <div style={{ display: 'flex', minHeight: '100vh', background: C.bg, fontFamily: 'Inter, sans-serif', fontSize: 14, color: C.tx }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=DM+Serif+Display&display=swap');
        *{box-sizing:border-box;margin:0;padding:0;}
        ::-webkit-scrollbar{width:4px;height:4px}
        ::-webkit-scrollbar-track{background:transparent}
        ::-webkit-scrollbar-thumb{background:#D1CBC0;border-radius:4px}
        select{appearance:none;-webkit-appearance:none;}
        tbody tr{border-bottom:1px solid ${C.bd};transition:background .1s;}
        tbody tr:hover{background:#FAFAF9;}
        tbody tr:last-child{border-bottom:none;}
        @keyframes pulse{0%,100%{opacity:1}50%{opacity:.4}}
      `}</style>

      {/* SIDEBAR */}
      <div style={{ width: 220, minHeight: '100vh', background: C.sidebar, display: 'flex', flexDirection: 'column', position: 'fixed', top: 0, left: 0, bottom: 0, overflowY: 'auto', zIndex: 10 }}>
        <div style={{ padding: '24px 20px 20px', borderBottom: `1px solid ${C.sdbd}` }}>
          <div style={{ fontFamily: "'DM Serif Display',serif", fontSize: 20, color: C.sdtx, letterSpacing: '-0.3px' }}>Vantara</div>
          <div style={{ fontSize: 11, color: C.sdmu, marginTop: 3 }}>5RV Digital</div>
        </div>

        <div style={{ padding: '14px 12px 6px' }}>
          <div style={{ fontSize: 10, fontWeight: 600, color: C.sdmu, letterSpacing: '.08em', marginBottom: 6, padding: '0 8px', textTransform: 'uppercase' }}>Search Console</div>
          <div style={{ position: 'relative', marginBottom: 10 }}>
            <select value={gscSite} onChange={e => setGscSite(e.target.value)} style={{ width: '100%', background: '#292524', border: `1px solid ${C.sdbd}`, borderRadius: 6, padding: '8px 28px 8px 10px', fontSize: 12, color: C.sdtx, fontFamily: 'inherit', outline: 'none', cursor: 'pointer' }}>
              {sites.gsc.length === 0 && <option>Not connected</option>}
              {sites.gsc.map(s => <option key={s.url} value={s.url}>{s.url.replace(/https?:\/\/(www\.)?/, '').replace(/\/$/, '')}</option>)}
            </select>
            <div style={{ position: 'absolute', right: 9, top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none', color: C.sdmu, fontSize: 9 }}>▼</div>
          </div>

          <div style={{ fontSize: 10, fontWeight: 600, color: C.sdmu, letterSpacing: '.08em', marginBottom: 6, padding: '0 8px', textTransform: 'uppercase' }}>Analytics</div>
          <div style={{ position: 'relative', marginBottom: 10 }}>
            <select value={ga4Prop} onChange={e => setGa4Prop(e.target.value)} style={{ width: '100%', background: '#292524', border: `1px solid ${C.sdbd}`, borderRadius: 6, padding: '8px 28px 8px 10px', fontSize: 12, color: C.sdtx, fontFamily: 'inherit', outline: 'none', cursor: 'pointer' }}>
              {sites.ga4.length === 0 && <option>Not connected</option>}
              {sites.ga4.map(p => <option key={p.id} value={p.id}>{p.displayName}</option>)}
            </select>
            <div style={{ position: 'absolute', right: 9, top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none', color: C.sdmu, fontSize: 9 }}>▼</div>
          </div>
        </div>

        <div style={{ padding: '4px 8px', borderTop: `1px solid ${C.sdbd}` }}>
          {NAV.map(n => (
            <div key={n.id} onClick={() => setTab(n.id)} style={{ padding: '9px 12px', borderRadius: 6, cursor: 'pointer', fontSize: 13, fontWeight: tab === n.id ? 600 : 400, marginBottom: 1, background: tab === n.id ? 'rgba(96,165,250,0.12)' : 'none', color: tab === n.id ? C.sdac : C.sdmu, transition: 'background .1s, color .1s' }}
              onMouseOver={e => { if (tab !== n.id) { e.currentTarget.style.background = '#292524'; e.currentTarget.style.color = C.sdtx } }}
              onMouseOut={e => { if (tab !== n.id) { e.currentTarget.style.background = 'none'; e.currentTarget.style.color = C.sdmu } }}>
              {n.label}
            </div>
          ))}
        </div>

        <div style={{ marginTop: 'auto', padding: '12px 12px 16px', borderTop: `1px solid ${C.sdbd}` }}>
          <button onClick={() => setView('settings')} style={{ width: '100%', background: 'none', border: `1px solid ${C.sdbd}`, borderRadius: 6, padding: '8px', fontSize: 12, color: C.sdmu, cursor: 'pointer', fontFamily: 'inherit', marginBottom: 8 }}>Settings</button>
          <div style={{ fontSize: 11, color: C.sdmu, textAlign: 'center', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{session?.user?.email || 'Not connected'}</div>
        </div>
      </div>

      {/* MAIN */}
      <div style={{ marginLeft: 220, padding: '28px 32px', flex: 1, minWidth: 0 }}>

        {/* TOPBAR */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24 }}>
          <div>
            <div style={{ fontSize: 18, fontWeight: 700, color: C.tx, letterSpacing: '-0.3px' }}>{NAV.find(n => n.id === tab)?.label}</div>
            <div style={{ fontSize: 12, color: C.mu, marginTop: 2 }}>{gscSite?.replace(/https?:\/\/(www\.)?/, '').replace(/\/$/, '') || 'No property selected'}</div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            {[28, 90, 180, 365].map(d => (
              <button key={d} onClick={() => setDays(d)} style={{ background: days === d ? C.ac : C.sf, border: `1px solid ${days === d ? C.ac : C.bd}`, borderRadius: 6, padding: '5px 12px', fontSize: 12, color: days === d ? '#fff' : C.tx2, cursor: 'pointer', fontFamily: 'inherit', fontWeight: days === d ? 600 : 400 }}>
                {d === 365 ? '12m' : d === 180 ? '6m' : `${d}d`}
              </button>
            ))}
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 11, color: C.mu, background: C.sf, border: `1px solid ${C.bd}`, borderRadius: 20, padding: '5px 12px' }}>
              <div style={{ width: 6, height: 6, borderRadius: '50%', background: loading ? C.yl : C.gn, animation: 'pulse 2s infinite' }} />
              {loading ? 'Updating...' : `${mins}:${secs.toString().padStart(2, '0')}`}
            </div>
          </div>
        </div>

        {/* TILES */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 12, marginBottom: 24 }}>
          {(tab === 'ov' || tab === 'gsc') && <>
            <Tile label="Clicks" value={fmt(totalClicks)} />
            <Tile label="Impressions" value={fmt(totalImpr)} />
            <Tile label="Avg CTR" value={avgCTR} delta={parseFloat(avgCTR) < 2 ? 'Below 2% target' : 'Above target'} />
            <Tile label="Avg Position" value={avgPos} />
          </>}
          {tab === 'ga4' && <>
            <Tile label="Sessions" value={fmt(ga4ov.sessions)} />
            <Tile label="Users" value={fmt(ga4ov.totalUsers)} />
            <Tile label="Bounce Rate" value={fmtp(ga4ov.bounceRate)} delta={ga4ov.bounceRate > 0.6 ? 'Above 60% — worth reviewing' : 'Looks healthy'} />
            <Tile label="Conversions" value={fmt(ga4ov.conversions)} />
          </>}
          {(tab === 'geo' || tab === 'sources') && <>
            <Tile label="Sessions" value={fmt(ga4ov.sessions)} />
            <Tile label="Users" value={fmt(ga4ov.totalUsers)} />
            <Tile label="Conversions" value={fmt(ga4ov.conversions)} />
            <Tile label="Revenue" value={fmtc(ga4ov.purchaseRevenue)} />
          </>}
          {tab === 'pages' && <>
            <Tile label="GSC Pages" value={String(gscPages.length)} />
            <Tile label="Total Clicks" value={fmt(totalClicks)} />
            <Tile label="Avg CTR" value={avgCTR} />
            <Tile label="Avg Position" value={avgPos} />
          </>}
          {tab === 'sm' && <>
            <Tile label="Submitted" value={String(sitemaps.length)} />
            <Tile label="Healthy" value={String(sitemaps.filter(s => !s.errors).length)} />
            <Tile label="Errors" value={String(sitemaps.filter(s => s.errors > 0).length)} delta={sitemaps.some(s => s.errors > 0) ? 'Needs attention' : 'All clear'} />
            <Tile label="Total URLs" value={fmt(sitemaps.reduce((a, s) => a + (s.contents?.[0]?.submitted || 0), 0))} />
          </>}
        </div>

        {/* OVERVIEW */}
        {tab === 'ov' && (
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
            <Card title="Top keywords by clicks">
              {queries.length === 0
                ? <Empty msg={loading ? 'Loading...' : session ? 'Select a GSC property above' : 'Connect Google in Settings to load data'} />
                : queries.slice(0, 8).map((r, i) => (
                  <div key={i} onClick={() => openKeywordDrill(r)} style={{ padding: '10px 16px', borderBottom: `1px solid ${C.bd}`, display: 'flex', alignItems: 'center', gap: 10, cursor: 'pointer' }}
                    onMouseOver={e => e.currentTarget.style.background = C.sf2} onMouseOut={e => e.currentTarget.style.background = ''}>
                    <span style={{ fontSize: 11, color: C.mu, width: 18, flexShrink: 0 }}>{i + 1}</span>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontSize: 13, fontWeight: 500, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{r.query}</div>
                      <div style={{ fontSize: 11, color: C.mu, marginTop: 1 }}>{r.clicks} clicks · position {r.position}</div>
                    </div>
                    {posBadge(r.position)}
                  </div>
                ))
              }
            </Card>

            <Card title="Quick wins" extra={<span style={{ fontSize: 11, background: '#FEF3C7', color: '#92400E', padding: '2px 8px', borderRadius: 4, fontWeight: 500 }}>Positions 4–15</span>}>
              {striking.length === 0
                ? <Empty msg={queries.length > 0 ? 'No keywords in positions 4–15 right now' : loading ? 'Loading...' : 'No data yet'} />
                : striking.slice(0, 8).map((r, i) => (
                  <div key={i} style={{ padding: '10px 16px', borderBottom: `1px solid ${C.bd}` }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 2 }}>
                      <div style={{ fontSize: 13, fontWeight: 500, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', flex: 1, marginRight: 8 }}>{r.query}</div>
                      {posBadge(r.position)}
                    </div>
                    <div style={{ fontSize: 11, color: C.mu }}>{fmt(r.impressions)} impressions · {r.ctr}% CTR · update content to reach top 3</div>
                  </div>
                ))
              }
            </Card>

            <Card title="Traffic channels">
              {channels.length === 0
                ? <Empty msg={loading ? 'Loading...' : 'Connect GA4 in Settings'} />
                : <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                  <TH cols={['Channel', 'Sessions', 'Conversions', 'Revenue']} />
                  <tbody>{channels.map((c, i) => <tr key={i}>
                    <td style={{ padding: '10px 16px', fontWeight: 500 }}>{c.channel}</td>
                    <td style={{ padding: '10px 16px', textAlign: 'right', color: C.tx2 }}>{fmt(c.sessions)}</td>
                    <td style={{ padding: '10px 16px', textAlign: 'right', color: C.tx2 }}>{c.conversions}</td>
                    <td style={{ padding: '10px 16px', textAlign: 'right', color: C.gn }}>{fmtc(c.revenue)}</td>
                  </tr>)}</tbody>
                </table>
              }
            </Card>

            <Card title="Things to check">
              {[
                striking.length > 0 && { type: 'opportunity', msg: `${striking.length} keyword${striking.length > 1 ? 's' : ''} in positions 4–15. A content update on those pages could move them into the top 3.` },
                totalClicks > 0 && parseFloat(avgCTR) < 2 && { type: 'issue', msg: `CTR is ${avgCTR}, below the 2% benchmark. Title tags and meta descriptions are worth reviewing.` },
                ga4ov.bounceRate > 0.6 && { type: 'issue', msg: `Bounce rate is ${fmtp(ga4ov.bounceRate)}. Check if landing page content matches what people searched for.` },
                sitemaps.some(s => s.errors > 0) && { type: 'issue', msg: `Sitemap errors detected. Google may be missing some of your pages. Check the Sitemaps tab.` },
                queries.length === 0 && !loading && { type: 'info', msg: session ? 'No GSC data loaded. Select a property in the left sidebar.' : 'Go to Settings to connect Google Search Console and Analytics.' },
              ].filter(Boolean).map((ins, i) => (
                <div key={i} style={{ display: 'flex', alignItems: 'flex-start', gap: 12, padding: '12px 16px', borderBottom: `1px solid ${C.bd}` }}>
                  <div style={{ width: 7, height: 7, borderRadius: '50%', marginTop: 5, flexShrink: 0, background: ins.type === 'issue' ? C.rd : ins.type === 'opportunity' ? C.ac : C.mu }} />
                  <div style={{ fontSize: 13, color: C.tx2, lineHeight: 1.5 }}>{ins.msg}</div>
                </div>
              ))}
            </Card>
          </div>
        )}

        {/* GSC */}
        {tab === 'gsc' && (
          <div>
            <div style={{ display: 'flex', gap: 4, marginBottom: 16 }}>
              {['queries', 'pages', 'countries', 'devices'].map(t => (
                <button key={t} onClick={() => setGscTab(t)} style={{ padding: '6px 14px', borderRadius: 6, border: `1px solid ${gscTab === t ? C.ac : C.bd}`, background: gscTab === t ? C.ac : C.sf, color: gscTab === t ? '#fff' : C.tx2, fontSize: 12, fontWeight: gscTab === t ? 600 : 400, cursor: 'pointer', fontFamily: 'inherit', textTransform: 'capitalize' }}>{t}</button>
              ))}
            </div>
            <Card title={gscTab.charAt(0).toUpperCase() + gscTab.slice(1)}>
              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                {gscTab === 'queries' && <><TH cols={['Query', 'Clicks', 'Impressions', 'CTR', 'Position']} /><tbody>{queries.map((r, i) => <tr key={i} onClick={() => openKeywordDrill(r)} style={{ cursor: 'pointer' }}>
                  <td style={{ padding: '10px 16px' }}><div style={{ fontWeight: 500 }}>{r.query}</div></td>
                  <td style={{ padding: '10px 16px', textAlign: 'right' }}><Bar val={r.clicks} max={Math.max(...queries.map(x => x.clicks), 1)} color={C.ac} /></td>
                  <td style={{ padding: '10px 16px', textAlign: 'right' }}><Bar val={r.impressions} max={Math.max(...queries.map(x => x.impressions), 1)} color={C.pu} /></td>
                  <td style={{ padding: '10px 16px', textAlign: 'right', color: C.tx2 }}>{r.ctr}%</td>
                  <td style={{ padding: '10px 16px', textAlign: 'right' }}>{posBadge(r.position)}</td>
                </tr>)}</tbody></>}
                {gscTab === 'pages' && <><TH cols={['Page', 'Clicks', 'Impressions', 'CTR', 'Position']} /><tbody>{gscPages.map((r, i) => <tr key={i} onClick={() => setDrill({ type: 'page', data: r })} style={{ cursor: 'pointer' }}>
                  <td style={{ padding: '10px 16px', color: C.ac, fontWeight: 500, fontSize: 12 }}>{r.url}</td>
                  <td style={{ padding: '10px 16px', textAlign: 'right', color: C.tx2 }}>{fmt(r.clicks)}</td>
                  <td style={{ padding: '10px 16px', textAlign: 'right', color: C.tx2 }}>{fmt(r.impressions)}</td>
                  <td style={{ padding: '10px 16px', textAlign: 'right', color: C.tx2 }}>{r.ctr}%</td>
                  <td style={{ padding: '10px 16px', textAlign: 'right' }}>{posBadge(r.position)}</td>
                </tr>)}</tbody></>}
                {gscTab === 'countries' && <><TH cols={['Country', 'Clicks', 'Impressions', 'CTR', 'Position']} /><tbody>{countries.map((r, i) => <tr key={i}>
                  <td style={{ padding: '10px 16px', fontWeight: 500 }}>{r.country}</td>
                  <td style={{ padding: '10px 16px', textAlign: 'right', color: C.tx2 }}>{fmt(r.clicks)}</td>
                  <td style={{ padding: '10px 16px', textAlign: 'right', color: C.tx2 }}>{fmt(r.impressions)}</td>
                  <td style={{ padding: '10px 16px', textAlign: 'right', color: C.tx2 }}>{r.ctr}%</td>
                  <td style={{ padding: '10px 16px', textAlign: 'right' }}>{posBadge(r.position)}</td>
                </tr>)}</tbody></>}
                {gscTab === 'devices' && <><TH cols={['Device', 'Clicks', 'Impressions', 'CTR', 'Position']} /><tbody>{devices.map((r, i) => <tr key={i}>
                  <td style={{ padding: '10px 16px', fontWeight: 500, textTransform: 'capitalize' }}>{r.device}</td>
                  <td style={{ padding: '10px 16px', textAlign: 'right', color: C.tx2 }}>{fmt(r.clicks)}</td>
                  <td style={{ padding: '10px 16px', textAlign: 'right', color: C.tx2 }}>{fmt(r.impressions)}</td>
                  <td style={{ padding: '10px 16px', textAlign: 'right', color: C.tx2 }}>{r.ctr}%</td>
                  <td style={{ padding: '10px 16px', textAlign: 'right' }}>{posBadge(r.position)}</td>
                </tr>)}</tbody></>}
              </table>
              {!loading && (data[`gsc_${gscTab}`]?.[gscTab] || []).length === 0 && <Empty msg="No data yet — select a GSC property" />}
            </Card>
          </div>
        )}

        {/* GA4 */}
        {tab === 'ga4' && (
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
            <Card title="Channels">
              {channels.length === 0 ? <Empty msg={loading ? 'Loading...' : 'No GA4 data'} /> :
                <table style={{ width: '100%', borderCollapse: 'collapse' }}><TH cols={['Channel', 'Sessions', 'Conv', 'Revenue']} /><tbody>{channels.map((c, i) => <tr key={i}>
                  <td style={{ padding: '10px 16px', fontWeight: 500 }}>{c.channel}</td>
                  <td style={{ padding: '10px 16px', textAlign: 'right', color: C.tx2 }}>{fmt(c.sessions)}</td>
                  <td style={{ padding: '10px 16px', textAlign: 'right', color: C.tx2 }}>{c.conversions}</td>
                  <td style={{ padding: '10px 16px', textAlign: 'right', color: C.gn }}>{fmtc(c.revenue)}</td>
                </tr>)}</tbody></table>}
            </Card>
            <Card title="Landing pages">
              {ga4pages.length === 0 ? <Empty msg={loading ? 'Loading...' : 'No GA4 data'} /> :
                <table style={{ width: '100%', borderCollapse: 'collapse' }}><TH cols={['Page', 'Views', 'Bounce', 'Conv']} /><tbody>{ga4pages.map((p, i) => <tr key={i}>
                  <td style={{ padding: '10px 16px', color: C.ac, fontWeight: 500, fontSize: 12 }}>{p.page}</td>
                  <td style={{ padding: '10px 16px', textAlign: 'right', color: C.tx2 }}>{fmt(p.views)}</td>
                  <td style={{ padding: '10px 16px', textAlign: 'right', color: p.bounceRate > 0.6 ? C.rd : C.gn }}>{fmtp(p.bounceRate)}</td>
                  <td style={{ padding: '10px 16px', textAlign: 'right', color: C.tx2 }}>{p.conversions}</td>
                </tr>)}</tbody></table>}
            </Card>
          </div>
        )}

        {tab === 'geo' && <Card title={`Traffic by country (${geo.length})`}>{geo.length === 0 ? <Empty msg={loading ? 'Loading...' : 'No data'} /> : <table style={{ width: '100%', borderCollapse: 'collapse' }}><TH cols={['Country', 'Sessions', 'Users', 'Conversions']} /><tbody>{geo.map((g, i) => <tr key={i}><td style={{ padding: '10px 16px', fontWeight: 500 }}>{g.country}</td><td style={{ padding: '10px 16px', textAlign: 'right', color: C.tx2 }}>{fmt(g.sessions)}</td><td style={{ padding: '10px 16px', textAlign: 'right', color: C.tx2 }}>{fmt(g.users)}</td><td style={{ padding: '10px 16px', textAlign: 'right', color: C.tx2 }}>{g.conversions}</td></tr>)}</tbody></table>}</Card>}

        {tab === 'sources' && <Card title="Traffic sources">{sources.length === 0 ? <Empty msg={loading ? 'Loading...' : 'No data'} /> : <table style={{ width: '100%', borderCollapse: 'collapse' }}><TH cols={['Source', 'Medium', 'Sessions', 'Users', 'Conv']} /><tbody>{sources.map((s, i) => <tr key={i}><td style={{ padding: '10px 16px', fontWeight: 500 }}>{s.source}</td><td style={{ padding: '10px 16px', color: C.mu, fontSize: 12 }}>{s.medium}</td><td style={{ padding: '10px 16px', textAlign: 'right', color: C.tx2 }}>{fmt(s.sessions)}</td><td style={{ padding: '10px 16px', textAlign: 'right', color: C.tx2 }}>{fmt(s.users)}</td><td style={{ padding: '10px 16px', textAlign: 'right', color: C.tx2 }}>{s.conversions}</td></tr>)}</tbody></table>}</Card>}

        {tab === 'pages' && <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
          <Card title="GSC pages">{gscPages.length === 0 ? <Empty msg={loading ? 'Loading...' : 'No data'} /> : <table style={{ width: '100%', borderCollapse: 'collapse' }}><TH cols={['Page', 'Clicks', 'CTR', 'Position']} /><tbody>{gscPages.map((r, i) => <tr key={i} onClick={() => setDrill({ type: 'page', data: r })} style={{ cursor: 'pointer' }}><td style={{ padding: '10px 16px', color: C.ac, fontWeight: 500, fontSize: 12 }}>{r.url}</td><td style={{ padding: '10px 16px', textAlign: 'right', color: C.tx2 }}>{fmt(r.clicks)}</td><td style={{ padding: '10px 16px', textAlign: 'right', color: C.tx2 }}>{r.ctr}%</td><td style={{ padding: '10px 16px', textAlign: 'right' }}>{posBadge(r.position)}</td></tr>)}</tbody></table>}</Card>
          <Card title="GA4 pages">{ga4pages.length === 0 ? <Empty msg={loading ? 'Loading...' : 'No data'} /> : <table style={{ width: '100%', borderCollapse: 'collapse' }}><TH cols={['Page', 'Views', 'Bounce', 'Conv']} /><tbody>{ga4pages.map((p, i) => <tr key={i}><td style={{ padding: '10px 16px', color: C.ac, fontWeight: 500, fontSize: 12 }}>{p.page}</td><td style={{ padding: '10px 16px', textAlign: 'right', color: C.tx2 }}>{fmt(p.views)}</td><td style={{ padding: '10px 16px', textAlign: 'right', color: p.bounceRate > 0.6 ? C.rd : C.gn }}>{fmtp(p.bounceRate)}</td><td style={{ padding: '10px 16px', textAlign: 'right', color: C.tx2 }}>{p.conversions}</td></tr>)}</tbody></table>}</Card>
        </div>}

        {tab === 'sm' && <Card title="Submitted sitemaps">
          {sitemaps.length === 0 ? <Empty msg={loading ? 'Loading...' : 'No sitemaps found'} /> :
            <table style={{ width: '100%', borderCollapse: 'collapse' }}><TH cols={['Sitemap', 'Last read', 'Errors', 'Warnings', 'Submitted', 'Indexed']} /><tbody>{sitemaps.map((s, i) => <tr key={i}>
              <td style={{ padding: '10px 16px', color: C.ac, fontWeight: 500, fontSize: 12 }}>{s.path}</td>
              <td style={{ padding: '10px 16px', textAlign: 'right', color: C.mu, fontSize: 11 }}>{s.lastDownloaded ? new Date(s.lastDownloaded).toLocaleDateString('en-GB') : '—'}</td>
              <td style={{ padding: '10px 16px', textAlign: 'right' }}><span style={{ color: s.errors > 0 ? C.rd : C.gn, fontWeight: 600 }}>{s.errors}</span></td>
              <td style={{ padding: '10px 16px', textAlign: 'right', color: C.mu }}>{s.warnings}</td>
              <td style={{ padding: '10px 16px', textAlign: 'right', color: C.tx2 }}>{fmt(s.contents?.[0]?.submitted)}</td>
              <td style={{ padding: '10px 16px', textAlign: 'right', color: C.tx2 }}>{fmt(s.contents?.[0]?.indexed)}</td>
            </tr>)}</tbody></table>}
        </Card>}
      </div>

      {/* DRILLDOWN PANEL */}
      <div onClick={() => setDrill(null)} style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,.3)', zIndex: 49, opacity: drill ? 1 : 0, pointerEvents: drill ? 'all' : 'none', transition: 'opacity .2s' }} />
      <div style={{ position: 'fixed', right: 0, top: 0, bottom: 0, width: 480, background: C.sf, borderLeft: `1px solid ${C.bd}`, zIndex: 50, display: 'flex', flexDirection: 'column', overflow: 'hidden', transform: drill ? 'translateX(0)' : 'translateX(100%)', transition: 'transform .22s cubic-bezier(.4,0,.2,1)', boxShadow: '-4px 0 24px rgba(0,0,0,0.08)' }}>

        {/* KEYWORD DRILLDOWN */}
        {drill?.type === 'kw' && drill.data && <>
          <div style={{ padding: '18px 22px 14px', borderBottom: `1px solid ${C.bd}`, display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <div>
              <div style={{ fontSize: 11, color: C.mu, fontWeight: 500, marginBottom: 4, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Keyword</div>
              <div style={{ fontSize: 16, fontWeight: 700, color: C.tx }}>{drill.data.query}</div>
            </div>
            <button onClick={() => setDrill(null)} style={{ background: 'none', border: 'none', color: C.mu, cursor: 'pointer', fontSize: 18, lineHeight: 1 }}>✕</button>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 1, borderBottom: `1px solid ${C.bd}`, background: C.bd }}>
            {[['Clicks', fmt(drill.data.clicks)], ['Impressions', fmt(drill.data.impressions)], ['CTR', drill.data.ctr + '%'], ['Position', String(drill.data.position)]].map(([l, v]) => (
              <div key={l} style={{ padding: '14px 16px', background: C.sf }}>
                <div style={{ fontSize: 11, color: C.mu, fontWeight: 500, marginBottom: 4 }}>{l}</div>
                <div style={{ fontSize: 20, fontWeight: 700, color: C.tx }}>{v}</div>
              </div>
            ))}
          </div>
          <div style={{ padding: '14px 22px 8px', fontSize: 12, fontWeight: 600, color: C.tx, borderBottom: `1px solid ${C.bd}`, background: '#FAFAF9', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <span>Pages ranking for this keyword</span>
            {drillLoading && <span style={{ fontSize: 11, color: C.mu, fontWeight: 400 }}>Loading...</span>}
          </div>
          <div style={{ flex: 1, overflowY: 'auto' }}>
            {drillLoading
              ? <div style={{ padding: '32px 22px', textAlign: 'center', color: C.mu, fontSize: 13 }}>Fetching page data...</div>
              : drillPages.length > 0
              ? drillPages.map((p, i) => (
                <div key={i} style={{ padding: '14px 22px', borderBottom: `1px solid ${C.bd}` }}>
                  <div style={{ fontSize: 12, color: C.ac, fontWeight: 500, marginBottom: 10, wordBreak: 'break-all', lineHeight: 1.4 }}>{p.url}</div>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 8 }}>
                    {[['Clicks', fmt(p.clicks)], ['Impressions', fmt(p.impressions)], ['CTR', p.ctr + '%'], ['Position', String(p.position)]].map(([l, v]) => (
                      <div key={l}><div style={{ fontSize: 11, color: C.mu }}>{l}</div><div style={{ fontSize: 14, fontWeight: 600, color: C.tx, marginTop: 2 }}>{v}</div></div>
                    ))}
                  </div>
                  {p.position >= 4 && p.position <= 15 && <div style={{ marginTop: 8, fontSize: 11, color: C.yl }}>Striking distance — a content update could reach top 3</div>}
                </div>
              ))
              : <div style={{ padding: '28px 22px', color: C.mu, fontSize: 13 }}>
                  {session ? 'No page data found for this keyword in the selected date range.' : 'Connect Google in Settings to see page-level data.'}
                </div>
            }
          </div>
          {drill.data.position >= 4 && drill.data.position <= 15 && (
            <div style={{ padding: '14px 22px', borderTop: `1px solid ${C.bd}`, background: '#FFFBEB' }}>
              <div style={{ fontSize: 12, color: '#92400E', fontWeight: 500 }}>This keyword is in striking distance (position {drill.data.position})</div>
              <div style={{ fontSize: 12, color: '#B45309', marginTop: 3 }}>A content refresh or stronger title tag on the ranking page could push it into the top 3.</div>
            </div>
          )}
        </>}

        {/* PAGE DRILLDOWN */}
        {drill?.type === 'page' && drill.data && <>
          <div style={{ padding: '18px 22px 14px', borderBottom: `1px solid ${C.bd}`, display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontSize: 11, color: C.mu, fontWeight: 500, marginBottom: 4, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Page</div>
              <div style={{ fontSize: 14, fontWeight: 700, color: C.ac, wordBreak: 'break-all' }}>{drill.data.url}</div>
            </div>
            <button onClick={() => setDrill(null)} style={{ background: 'none', border: 'none', color: C.mu, cursor: 'pointer', fontSize: 18, lineHeight: 1, flexShrink: 0, marginLeft: 12 }}>✕</button>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 1, borderBottom: `1px solid ${C.bd}`, background: C.bd }}>
            {[['Clicks', fmt(drill.data.clicks)], ['Impressions', fmt(drill.data.impressions)], ['CTR', drill.data.ctr + '%'], ['Position', String(drill.data.position)]].map(([l, v]) => (
              <div key={l} style={{ padding: '14px 16px', background: C.sf }}>
                <div style={{ fontSize: 11, color: C.mu, fontWeight: 500, marginBottom: 4 }}>{l}</div>
                <div style={{ fontSize: 20, fontWeight: 700, color: C.tx }}>{v}</div>
              </div>
            ))}
          </div>
          <div style={{ padding: '14px 22px 8px', fontSize: 12, fontWeight: 600, color: C.tx, background: '#FAFAF9' }}>Keywords driving traffic to this page</div>
          <div style={{ flex: 1, overflowY: 'auto' }}>
            {queries.filter(r => r.pages?.some(p => p.url?.includes(drill.data.url?.replace(/https?:\/\/[^/]+/, '')))).map((r, i) => (
              <div key={i} style={{ padding: '11px 22px', borderBottom: `1px solid ${C.bd}` }}>
                <div style={{ fontSize: 13, fontWeight: 500, marginBottom: 6 }}>{r.query}</div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 8 }}>
                  {[['Clicks', fmt(r.clicks)], ['Impressions', fmt(r.impressions)], ['CTR', r.ctr + '%'], ['Position', String(r.position)]].map(([l, v]) => (
                    <div key={l}><div style={{ fontSize: 11, color: C.mu }}>{l}</div><div style={{ fontSize: 13, fontWeight: 600, color: C.tx, marginTop: 2 }}>{v}</div></div>
                  ))}
                </div>
              </div>
            ))}
            {queries.filter(r => r.pages?.some(p => p.url?.includes(drill.data.url?.replace(/https?:\/\/[^/]+/, '')))).length === 0 && (
              <div style={{ padding: '20px 22px', color: C.mu, fontSize: 13 }}>Load keyword data first in the GSC Performance tab, then page-to-keyword mapping will appear here.</div>
            )}
          </div>
        </>}
      </div>

      {/* AI CHATBOT */}
      <AIChatbot data={data} queries={queries} channels={channels} ga4ov={ga4ov} sitemaps={sitemaps} striking={striking} />
    </div>
  )
}
