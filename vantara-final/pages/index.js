import { useSession, signIn, signOut } from 'next-auth/react'
import { useState, useEffect, useRef, useCallback } from 'react'

// ── AGENCY PASSWORD LOGIN ──────────────────────────────────────────────────
function AgencyLogin({ onSuccess }) {
  const [un, setUn] = useState('')
  const [pw, setPw] = useState('')
  const [err, setErr] = useState('')
  const C2 = { bg:'#0D1117',sf:'#161C26',bd:'#2A3344',ac:'#4F9CF9',mu:'#64748B',tx:'#F1F5F9',tx2:'#94A3B8',rd:'#F87171' }

  async function doLogin(e) {
    e.preventDefault()
    const r = await fetch('/api/agency-login', {
      method: 'POST', headers: {'Content-Type':'application/json'},
      body: JSON.stringify({ username: un, password: pw }),
    })
    if (r.ok) onSuccess()
    else setErr('Incorrect username or password')
  }

  return (
    <div style={{minHeight:'100vh',background:C2.bg,display:'flex',alignItems:'center',justifyContent:'center',fontFamily:'Inter,sans-serif'}}>
      <style>{`@import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=DM+Serif+Display&display=swap');*{box-sizing:border-box;margin:0;padding:0;}`}</style>
      <form onSubmit={doLogin} style={{width:360,background:C2.sf,border:`1px solid ${C2.bd}`,borderRadius:12,padding:'40px 36px',display:'flex',flexDirection:'column',gap:22}}>
        <div>
          <div style={{fontFamily:"'DM Serif Display',serif",fontSize:28,color:C2.tx,letterSpacing:'-.5px'}}>Van<span style={{color:C2.ac}}>tara</span></div>
          <div style={{color:C2.mu,fontSize:12,marginTop:5}}>Agency Search Intelligence</div>
        </div>
        <label style={{display:'flex',flexDirection:'column',gap:6}}>
          <span style={{fontSize:11,fontWeight:500,color:C2.tx2}}>Username</span>
          <input value={un} onChange={e=>setUn(e.target.value)} type="text" placeholder="Enter username"
            style={{background:C2.bg,border:`1px solid ${C2.bd}`,borderRadius:7,padding:'10px 14px',color:C2.tx,fontSize:14,fontFamily:'inherit',outline:'none'}}
            onFocus={e=>e.target.style.borderColor=C2.ac} onBlur={e=>e.target.style.borderColor=C2.bd}/>
        </label>
        <label style={{display:'flex',flexDirection:'column',gap:6}}>
          <span style={{fontSize:11,fontWeight:500,color:C2.tx2}}>Password</span>
          <input value={pw} onChange={e=>setPw(e.target.value)} type="password" placeholder="Enter password"
            style={{background:C2.bg,border:`1px solid ${C2.bd}`,borderRadius:7,padding:'10px 14px',color:C2.tx,fontSize:14,fontFamily:'inherit',outline:'none'}}
            onFocus={e=>e.target.style.borderColor=C2.ac} onBlur={e=>e.target.style.borderColor=C2.bd}/>
        </label>
        {err && <div style={{color:C2.rd,fontSize:12}}>{err}</div>}
        <button type="submit" style={{background:C2.ac,color:'#fff',border:'none',borderRadius:7,padding:11,fontSize:14,fontWeight:600,cursor:'pointer',fontFamily:'inherit'}}>Sign in</button>
        <div style={{textAlign:'center',color:C2.mu,fontSize:11}}>Vantara · Powered by 5RV Digital</div>
      </form>
    </div>
  )
}

const C = {
  bg:'#0D1117',sf:'#161C26',sf2:'#1E2634',bd:'#2A3344',
  ac:'#4F9CF9',adim:'rgba(79,156,249,0.12)',
  gn:'#34D399',rd:'#F87171',pu:'#A78BFA',yl:'#FBBF24',
  mu:'#64748B',tx:'#F1F5F9',tx2:'#94A3B8',
}
const fmt = n => n==null?'—':n>=1000000?(n/1000000).toFixed(1)+'M':n>=1000?(n/1000).toFixed(1)+'k':String(Math.round(n))
const fmtc = n => n==null?'—':'£'+Number(n).toFixed(0).replace(/\B(?=(\d{3})+(?!\d))/g,',')
const fmtp = n => n==null?'—':(n*100).toFixed(1)+'%'

function Tile({label,value,color,sub}) {
  return (
    <div style={{background:C.sf,border:`1px solid ${C.bd}`,borderRadius:10,padding:'17px 18px 15px',position:'relative',overflow:'hidden'}}>
      <div style={{position:'absolute',top:0,left:0,right:0,height:2,background:color}}/>
      <div style={{fontSize:11,fontWeight:500,color:C.mu,marginBottom:5}}>{label}</div>
      <div style={{fontSize:24,fontWeight:700,color,letterSpacing:-1,lineHeight:1}}>{value}</div>
      {sub&&<div style={{fontSize:11,color:C.mu,marginTop:5}}>{sub}</div>}
    </div>
  )
}

function posBadge(p) {
  const bg=p<=3?'rgba(52,211,153,.15)':p<=10?'rgba(251,191,36,.15)':'rgba(248,113,113,.12)'
  const col=p<=3?C.gn:p<=10?C.yl:C.rd
  return <span style={{display:'inline-flex',alignItems:'center',justifyContent:'center',minWidth:38,height:22,borderRadius:4,fontSize:11,fontWeight:600,background:bg,color:col,padding:'0 6px'}}>{p}</span>
}

function Bar({val,max,color}) {
  return (
    <div style={{display:'flex',alignItems:'center',gap:7,justifyContent:'flex-end'}}>
      {fmt(val)}
      <div style={{width:50,height:4,background:C.bd,borderRadius:2,position:'relative',flexShrink:0}}>
        <div style={{position:'absolute',left:0,top:0,height:'100%',width:max>0?Math.min((val/max)*100,100)+'%':'0%',background:color,borderRadius:2}}/>
      </div>
    </div>
  )
}

function Card({title,extra,children,style={}}) {
  return (
    <div style={{background:C.sf,border:`1px solid ${C.bd}`,borderRadius:10,overflow:'hidden',...style}}>
      <div style={{padding:'13px 18px',borderBottom:`1px solid ${C.bd}`,display:'flex',alignItems:'center',justifyContent:'space-between'}}>
        <div style={{fontSize:13,fontWeight:600}}>{title}</div>
        {extra}
      </div>
      {children}
    </div>
  )
}

function TH({cols}) {
  return (
    <thead><tr>{cols.map((c,i)=>(
      <th key={i} style={{padding:'9px 16px',textAlign:i===0?'left':'right',fontSize:11,fontWeight:500,color:C.mu,borderBottom:`1px solid ${C.bd}`,whiteSpace:'nowrap'}}>{c}</th>
    ))}</tr></thead>
  )
}

function Empty({msg}) {
  return <div style={{padding:'28px 18px',color:C.mu,fontSize:12,textAlign:'center'}}>{msg}</div>
}

const NAV = [
  {id:'ov',label:'Overview',icon:'◉'},
  {id:'gsc',label:'GSC Performance',icon:'◈'},
  {id:'ga4',label:'GA4 Analytics',icon:'◇'},
  {id:'geo',label:'Location',icon:'◎'},
  {id:'sources',label:'Traffic Sources',icon:'◆'},
  {id:'pages',label:'Pages',icon:'□'},
  {id:'sm',label:'Sitemaps',icon:'◫'},
]

export default function Dashboard() {
  const { data: session, status } = useSession()
  const [agencyAuthed, setAgencyAuthed] = useState(false)
  const [view, setView] = useState('dashboard') // 'dashboard' | 'settings'
  const [sites, setSites] = useState({ gsc: [], ga4: [] })
  const [gscSite, setGscSite] = useState('')
  const [ga4Prop, setGa4Prop] = useState('')
  const [tab, setTab] = useState('ov')
  const [days, setDays] = useState(28)
  const [gscTab, setGscTab] = useState('queries')
  const [data, setData] = useState({})
  const [loading, setLoading] = useState(false)
  const [drill, setDrill] = useState(null)
  const [countdown, setCountdown] = useState(180)
  const timer = useRef()

  useEffect(() => {
    if (session) {
      fetch('/api/sites').then(r=>r.json()).then(d => {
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
    const end = new Date().toISOString().split('T')[0]
    const start = new Date(Date.now()-days*86400000).toISOString().split('T')[0]

    if (gscSite) {
      const gscTypes = tab==='gsc' ? [gscTab] : tab==='pages' ? ['pages'] : tab==='sm' ? ['sitemaps'] : ['queries','pages']
      gscTypes.forEach(t => p.push(
        fetch(`/api/gsc?site=${encodeURIComponent(gscSite)}&days=${days}&type=${t}`)
          .then(r=>r.json()).then(d=>setData(prev=>({...prev,[`gsc_${t}`]:d})))
      ))
    }
    if (ga4Prop) {
      const ga4Types = tab==='ga4' ? ['overview','channels','pages'] : tab==='geo' ? ['overview','geo'] : tab==='sources' ? ['overview','sources'] : tab==='pages' ? ['pages'] : ['overview','channels']
      ga4Types.forEach(t => p.push(
        fetch(`/api/ga4?propertyId=${ga4Prop}&days=${days}&type=${t}`)
          .then(r=>r.json()).then(d=>setData(prev=>({...prev,[`ga4_${t}`]:d})))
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
      setCountdown(c => { if(c<=1){fetchAll();return 180} return c-1 })
    }, 1000)
    return () => clearInterval(timer.current)
  }, [session, fetchAll])

  // ── DERIVED DATA ──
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
  const striking = queries.filter(r=>r.position>=4&&r.position<=15)
  const totalClicks = queries.reduce((s,r)=>s+r.clicks,0)
  const totalImpr = queries.reduce((s,r)=>s+r.impressions,0)
  const avgCTR = totalImpr ? (totalClicks/totalImpr*100).toFixed(2)+'%' : '—'
  const avgPos = queries.length ? (queries.reduce((s,r)=>s+r.position,0)/queries.length).toFixed(1) : '—'
  const mins = Math.floor(countdown/60), secs = countdown%60

  // ── AGENCY PASSWORD GATE ──
  if (!agencyAuthed) return <AgencyLogin onSuccess={() => setAgencyAuthed(true)} />

  // ── SETTINGS VIEW ──
  if (view === 'settings') return (
    <div style={{minHeight:'100vh',background:C.bg,fontFamily:'Inter,sans-serif',fontSize:14,color:C.tx}}>
      <style>{`@import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=DM+Serif+Display&display=swap');*{box-sizing:border-box;margin:0;padding:0;}`}</style>
      <div style={{maxWidth:680,margin:'0 auto',padding:'40px 24px'}}>
        <div style={{display:'flex',alignItems:'center',justifyContent:'space-between',marginBottom:32}}>
          <div>
            <div style={{fontFamily:"'DM Serif Display',serif",fontSize:22}}>Van<span style={{color:C.ac}}>tara</span> <span style={{fontFamily:'Inter',fontSize:16,fontWeight:600,color:C.tx}}>Settings</span></div>
            <div style={{fontSize:12,color:C.mu,marginTop:3}}>Manage your data connections</div>
          </div>
          <button onClick={()=>setView('dashboard')} style={{background:C.sf,border:`1px solid ${C.bd}`,borderRadius:7,padding:'7px 16px',fontSize:12,color:C.tx2,cursor:'pointer',fontFamily:'inherit'}}>← Back to Dashboard</button>
        </div>

        {/* GSC Connection */}
        <div style={{background:C.sf,border:`1px solid ${C.bd}`,borderRadius:10,marginBottom:16,overflow:'hidden'}}>
          <div style={{padding:'16px 20px',borderBottom:`1px solid ${C.bd}`,display:'flex',alignItems:'center',justifyContent:'space-between'}}>
            <div>
              <div style={{fontSize:14,fontWeight:600}}>Google Search Console</div>
              <div style={{fontSize:12,color:C.mu,marginTop:2}}>Connect to load real keyword, page, and sitemap data</div>
            </div>
            {session
              ? <span style={{background:'rgba(52,211,153,.15)',color:C.gn,padding:'4px 12px',borderRadius:20,fontSize:12,fontWeight:600}}>✓ Connected as {session.user?.email}</span>
              : <button onClick={()=>signIn('google',{callbackUrl:'/'})} style={{display:'flex',alignItems:'center',gap:8,background:'#fff',color:'#1a1a1a',border:'none',borderRadius:7,padding:'8px 16px',fontSize:13,fontWeight:600,cursor:'pointer',fontFamily:'inherit'}}>
                  <svg width="16" height="16" viewBox="0 0 24 24"><path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/><path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/><path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/><path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/></svg>
                  Connect with Google
                </button>
            }
          </div>
          {!session && <div style={{padding:'16px 20px'}}>
            <div style={{fontSize:12,color:C.tx2,lineHeight:1.7,marginBottom:12}}>Clicking "Connect with Google" will ask you to allow Vantara to read your Search Console data. Your login stays private — only data is accessed, never stored.</div>
            <div style={{display:'flex',flexDirection:'column',gap:6}}>
              {['Sign in with the Google account that owns your GSC properties','Click Allow on the permissions screen','Your properties appear automatically in the dashboard dropdown'].map((s,i)=>(
                <div key={i} style={{display:'flex',gap:10,fontSize:12,color:C.mu}}><span style={{color:C.ac,fontWeight:700,flexShrink:0}}>{i+1}.</span>{s}</div>
              ))}
            </div>
          </div>}
          {session && <div style={{padding:'14px 20px',display:'flex',justifyContent:'flex-end'}}>
            <button onClick={()=>signOut()} style={{background:'rgba(248,113,113,.1)',border:'1px solid rgba(248,113,113,.3)',borderRadius:7,padding:'6px 14px',fontSize:12,color:C.rd,cursor:'pointer',fontFamily:'inherit'}}>Disconnect</button>
          </div>}
        </div>

        {/* GA4 Connection */}
        <div style={{background:C.sf,border:`1px solid ${C.bd}`,borderRadius:10,marginBottom:16,overflow:'hidden'}}>
          <div style={{padding:'16px 20px',borderBottom:`1px solid ${C.bd}`,display:'flex',alignItems:'center',justifyContent:'space-between'}}>
            <div>
              <div style={{fontSize:14,fontWeight:600}}>Google Analytics 4</div>
              <div style={{fontSize:12,color:C.mu,marginTop:2}}>Same Google connection — GA4 loads automatically with GSC</div>
            </div>
            {session
              ? <span style={{background:'rgba(52,211,153,.15)',color:C.gn,padding:'4px 12px',borderRadius:20,fontSize:12,fontWeight:600}}>✓ Connected</span>
              : <span style={{background:'rgba(100,116,139,.12)',color:C.mu,padding:'4px 12px',borderRadius:20,fontSize:12,fontWeight:500}}>Connect GSC first</span>
            }
          </div>
          <div style={{padding:'14px 20px',fontSize:12,color:C.mu}}>GA4 uses the same Google connection as GSC. Once you connect above, all your GA4 properties load automatically in the dropdown.</div>
        </div>

        {/* Agency login settings */}
        <div style={{background:C.sf,border:`1px solid ${C.bd}`,borderRadius:10,overflow:'hidden'}}>
          <div style={{padding:'16px 20px',borderBottom:`1px solid ${C.bd}`}}>
            <div style={{fontSize:14,fontWeight:600}}>Agency Login</div>
            <div style={{fontSize:12,color:C.mu,marginTop:2}}>Username and password for the dashboard login screen</div>
          </div>
          <div style={{padding:'16px 20px',fontSize:12,color:C.tx2,lineHeight:1.7}}>
            To change the username or password, update these in your Vercel project settings:<br/><br/>
            <code style={{background:C.sf2,padding:'2px 7px',borderRadius:4,color:C.ac}}>AGENCY_USERNAME</code> and <code style={{background:C.sf2,padding:'2px 7px',borderRadius:4,color:C.ac}}>AGENCY_PASSWORD</code>
          </div>
        </div>
      </div>
    </div>
  )

  // ── LOADING STATE ──
  if (status === 'loading') return (
    <div style={{minHeight:'100vh',background:C.bg,display:'flex',alignItems:'center',justifyContent:'center',fontFamily:'Inter,sans-serif',color:C.mu}}>Loading…</div>
  )

  // ── DASHBOARD ──
  return (
    <div style={{display:'flex',minHeight:'100vh',background:C.bg,fontFamily:'Inter,sans-serif',fontSize:14,color:C.tx}}>
      <style>{`@import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=DM+Serif+Display&display=swap');*{box-sizing:border-box;margin:0;padding:0;}::-webkit-scrollbar{width:5px;height:5px}::-webkit-scrollbar-track{background:${C.sf}}::-webkit-scrollbar-thumb{background:${C.bd};border-radius:3px}select{appearance:none;-webkit-appearance:none;background:${C.sf2};}@keyframes pulse{0%,100%{opacity:1}50%{opacity:.3}}tbody tr:hover{background:${C.sf2};}tbody tr{border-bottom:1px solid ${C.bd};transition:background .1s;}`}</style>

      {/* SIDEBAR */}
      <div style={{width:224,minHeight:'100vh',background:C.sf,borderRight:`1px solid ${C.bd}`,display:'flex',flexDirection:'column',position:'fixed',top:0,left:0,bottom:0,overflowY:'auto',zIndex:10}}>
        <div style={{fontFamily:"'DM Serif Display',serif",fontSize:22,padding:'20px 20px 16px',borderBottom:`1px solid ${C.bd}`}}>Van<span style={{color:C.ac}}>tara</span></div>

        {/* GSC Property Dropdown */}
        <div style={{padding:'14px 14px 6px'}}>
          <div style={{fontSize:10,fontWeight:600,color:C.mu,letterSpacing:'.08em',marginBottom:7,textTransform:'uppercase'}}>GSC Property</div>
          <div style={{position:'relative'}}>
            <select value={gscSite} onChange={e=>setGscSite(e.target.value)} style={{width:'100%',border:`1px solid ${C.bd}`,borderRadius:7,padding:'8px 28px 8px 10px',fontSize:12,color:C.tx,fontFamily:'inherit',outline:'none',cursor:'pointer'}}>
              {sites.gsc.length===0&&<option>No properties found</option>}
              {sites.gsc.map(s=><option key={s.url} value={s.url}>{s.url.replace(/https?:\/\/(www\.)?/,'').replace(/\/$/,'')}</option>)}
            </select>
            <div style={{position:'absolute',right:9,top:'50%',transform:'translateY(-50%)',pointerEvents:'none',color:C.mu,fontSize:10}}>▼</div>
          </div>
        </div>

        {/* GA4 Property Dropdown */}
        <div style={{padding:'6px 14px 12px'}}>
          <div style={{fontSize:10,fontWeight:600,color:C.mu,letterSpacing:'.08em',marginBottom:7,textTransform:'uppercase'}}>GA4 Property</div>
          <div style={{position:'relative'}}>
            <select value={ga4Prop} onChange={e=>setGa4Prop(e.target.value)} style={{width:'100%',border:`1px solid ${C.bd}`,borderRadius:7,padding:'8px 28px 8px 10px',fontSize:12,color:C.tx,fontFamily:'inherit',outline:'none',cursor:'pointer'}}>
              {sites.ga4.length===0&&<option>No properties found</option>}
              {sites.ga4.map(p=><option key={p.id} value={p.id}>{p.displayName}</option>)}
            </select>
            <div style={{position:'absolute',right:9,top:'50%',transform:'translateY(-50%)',pointerEvents:'none',color:C.mu,fontSize:10}}>▼</div>
          </div>
        </div>

        {/* Nav */}
        <div style={{padding:'4px 10px',borderTop:`1px solid ${C.bd}`}}>
          {NAV.map(n=>(
            <div key={n.id} onClick={()=>setTab(n.id)} style={{display:'flex',alignItems:'center',gap:9,padding:'9px 10px',borderRadius:7,cursor:'pointer',fontSize:13,fontWeight:500,marginBottom:2,background:tab===n.id?C.adim:'none',color:tab===n.id?C.ac:C.tx2,transition:'background .12s,color .12s'}}>
              <span style={{fontSize:11}}>{n.icon}</span>{n.label}
            </div>
          ))}
        </div>

        {/* Bottom */}
        <div style={{marginTop:'auto',padding:'12px 14px 16px',borderTop:`1px solid ${C.bd}`}}>
          <button onClick={()=>setView('settings')} style={{width:'100%',background:C.adim,border:`1px solid ${C.ac}`,borderRadius:7,padding:'8px',fontSize:12,color:C.ac,cursor:'pointer',fontFamily:'inherit',marginBottom:8,fontWeight:500}}>⚙ Settings & Connections</button>
          {session
            ? <div style={{fontSize:11,color:C.mu,textAlign:'center',overflow:'hidden',textOverflow:'ellipsis',whiteSpace:'nowrap'}}>{session.user?.email}</div>
            : <div style={{fontSize:11,color:C.mu,textAlign:'center'}}>No data connected</div>
          }
        </div>
      </div>

      {/* MAIN */}
      <div style={{marginLeft:224,padding:'24px 28px',flex:1,minWidth:0}}>

        {/* TOPBAR */}
        <div style={{display:'flex',alignItems:'center',justifyContent:'space-between',marginBottom:20}}>
          <div>
            <div style={{fontSize:19,fontWeight:700,letterSpacing:'-.4px'}}>{NAV.find(n=>n.id===tab)?.label}</div>
            <div style={{fontSize:12,color:C.mu,marginTop:2}}>{gscSite?.replace(/https?:\/\/(www\.)?/,'').replace(/\/$/,'') || 'No property selected'}</div>
          </div>
          <div style={{display:'flex',alignItems:'center',gap:8}}>
            {[28,90,180,365].map(d=>(
              <button key={d} onClick={()=>setDays(d)} style={{background:days===d?C.adim:C.sf,border:`1px solid ${days===d?C.ac:C.bd}`,borderRadius:6,padding:'5px 12px',fontSize:11,color:days===d?C.ac:C.tx2,cursor:'pointer',fontFamily:'inherit'}}>{d===365?'12m':d===180?'6m':d+'d'}</button>
            ))}
            <div style={{display:'flex',alignItems:'center',gap:6,fontSize:11,color:C.mu,background:C.sf,border:`1px solid ${C.bd}`,borderRadius:20,padding:'5px 12px'}}>
              <div style={{width:6,height:6,borderRadius:'50%',background:loading?C.yl:C.gn,animation:'pulse 2s infinite'}}/>
              {loading?'Loading…':`${mins}:${secs.toString().padStart(2,'0')}`}
            </div>
          </div>
        </div>

        {/* TILES */}
        <div style={{display:'grid',gridTemplateColumns:'repeat(4,1fr)',gap:12,marginBottom:20}}>
          {(tab==='ov'||tab==='gsc')&&<><Tile label="Total Clicks" value={fmt(totalClicks)} color={C.ac} sub="GSC"/><Tile label="Impressions" value={fmt(totalImpr)} color={C.pu} sub="GSC"/><Tile label="Avg CTR" value={avgCTR} color={C.gn} sub="target >3%"/><Tile label="Avg Position" value={avgPos} color={C.yl} sub="lower = better"/></>}
          {tab==='ga4'&&<><Tile label="Sessions" value={fmt(ga4ov.sessions)} color={C.ac} sub="GA4"/><Tile label="Users" value={fmt(ga4ov.totalUsers)} color={C.pu} sub="GA4"/><Tile label="Bounce Rate" value={fmtp(ga4ov.bounceRate)} color={C.yl} sub="lower = better"/><Tile label="Conversions" value={fmt(ga4ov.conversions)} color={C.gn} sub="GA4"/></>}
          {(tab==='geo'||tab==='sources')&&<><Tile label="Sessions" value={fmt(ga4ov.sessions)} color={C.ac}/><Tile label="Users" value={fmt(ga4ov.totalUsers)} color={C.pu}/><Tile label="Conversions" value={fmt(ga4ov.conversions)} color={C.gn}/><Tile label="Revenue" value={fmtc(ga4ov.purchaseRevenue)} color={C.yl}/></>}
          {tab==='pages'&&<><Tile label="GSC Pages" value={String(gscPages.length)} color={C.ac}/><Tile label="Total Clicks" value={fmt(totalClicks)} color={C.pu}/><Tile label="Avg CTR" value={avgCTR} color={C.gn}/><Tile label="Avg Position" value={avgPos} color={C.yl}/></>}
          {tab==='sm'&&<><Tile label="Submitted" value={String(sitemaps.length)} color={C.ac}/><Tile label="Healthy" value={String(sitemaps.filter(s=>!s.errors).length)} color={C.gn}/><Tile label="Errors" value={String(sitemaps.filter(s=>s.errors>0).length)} color={sitemaps.some(s=>s.errors>0)?C.rd:C.gn}/><Tile label="Total URLs" value={fmt(sitemaps.reduce((a,s)=>a+(s.contents?.[0]?.submitted||0),0))} color={C.pu}/></>}
        </div>

        {/* OVERVIEW */}
        {tab==='ov'&&(
          <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:16}}>
            <Card title="Top Keywords">
              {queries.length===0?<Empty msg={loading?'Loading…':'Sign in to see your GSC data'}/>:queries.slice(0,8).map((r,i)=>(
                <div key={i} onClick={()=>setDrill({type:'kw',data:r})} style={{padding:'9px 16px',borderBottom:`1px solid ${C.bd}`,display:'flex',alignItems:'center',gap:10,cursor:'pointer'}}>
                  <span style={{fontSize:11,color:C.mu,width:16}}>{i+1}</span>
                  <div style={{flex:1,minWidth:0}}><div style={{fontSize:12,fontWeight:500,overflow:'hidden',textOverflow:'ellipsis',whiteSpace:'nowrap'}}>{r.query}</div><div style={{fontSize:10,color:C.mu,marginTop:1}}>{r.clicks} clicks · pos {r.position}</div></div>
                  {posBadge(r.position)}
                </div>
              ))}
            </Card>
            <Card title="Striking Distance" extra={<span style={{fontSize:10,background:'rgba(251,191,36,.12)',color:C.yl,padding:'2px 8px',borderRadius:4,fontWeight:600}}>Pos 4–15</span>}>
              {striking.length===0?<Empty msg={loading?'Loading…':'No keywords in positions 4–15'}/>:striking.slice(0,8).map((r,i)=>(
                <div key={i} style={{padding:'9px 16px',borderBottom:`1px solid ${C.bd}`}}>
                  <div style={{display:'flex',alignItems:'center',justifyContent:'space-between',marginBottom:2}}><div style={{fontSize:12,fontWeight:500,overflow:'hidden',textOverflow:'ellipsis',whiteSpace:'nowrap',flex:1,marginRight:8}}>{r.query}</div>{posBadge(r.position)}</div>
                  <div style={{fontSize:10,color:C.mu}}>{fmt(r.impressions)} impr · {r.ctr}% CTR</div>
                </div>
              ))}
            </Card>
            <Card title="GA4 Channels">
              {channels.length===0?<Empty msg={loading?'Loading…':'No GA4 data'}/>:
              <table style={{width:'100%',borderCollapse:'collapse'}}><TH cols={['Channel','Sessions','Conv','Revenue']}/><tbody>{channels.map((c,i)=><tr key={i}><td style={{padding:'9px 16px',fontWeight:500}}>{c.channel}</td><td style={{padding:'9px 16px',textAlign:'right',color:C.tx2}}>{fmt(c.sessions)}</td><td style={{padding:'9px 16px',textAlign:'right',color:C.tx2}}>{c.conversions}</td><td style={{padding:'9px 16px',textAlign:'right',color:C.gn}}>{fmtc(c.revenue)}</td></tr>)}</tbody></table>}
            </Card>
            <Card title="Insights">
              {[
                striking.length>0&&{col:C.ac,msg:`${striking.length} keywords in positions 4–15 — quick win opportunities`},
                totalClicks>0&&parseFloat(avgCTR)<2&&{col:C.yl,msg:`CTR ${avgCTR} — below 2% target. Review title tags`},
                ga4ov.bounceRate>0.6&&{col:C.yl,msg:`Bounce rate ${fmtp(ga4ov.bounceRate)} — above 60%`},
                sitemaps.some(s=>s.errors>0)&&{col:C.rd,msg:`Sitemap errors — check Sitemaps tab`},
                queries.length===0&&!loading&&{col:C.mu,msg:'Connect your GSC property to see keyword insights'},
              ].filter(Boolean).map((ins,i)=>(
                <div key={i} style={{display:'flex',alignItems:'flex-start',gap:10,padding:'11px 16px',borderBottom:`1px solid ${C.bd}`}}>
                  <div style={{width:8,height:8,borderRadius:'50%',marginTop:5,flexShrink:0,background:ins.col}}/>
                  <div style={{fontSize:12,color:C.tx2,lineHeight:1.5}}>{ins.msg}</div>
                </div>
              ))}
            </Card>
          </div>
        )}

        {/* GSC */}
        {tab==='gsc'&&(
          <div>
            <div style={{display:'flex',gap:3,marginBottom:14}}>
              {['queries','pages','countries','devices'].map(t=>(
                <button key={t} onClick={()=>setGscTab(t)} style={{padding:'6px 14px',borderRadius:6,border:'none',background:gscTab===t?C.adim:'none',color:gscTab===t?C.ac:C.mu,fontSize:12,fontWeight:500,cursor:'pointer',fontFamily:'inherit',textTransform:'capitalize'}}>{t}</button>
              ))}
            </div>
            <Card title={gscTab.charAt(0).toUpperCase()+gscTab.slice(1)}>
              <table style={{width:'100%',borderCollapse:'collapse'}}>
                {gscTab==='queries'&&<><TH cols={['Query','Clicks','Impressions','CTR','Position']}/><tbody>{queries.map((r,i)=><tr key={i} onClick={()=>setDrill({type:'kw',data:r})} style={{cursor:'pointer'}}><td style={{padding:'10px 16px'}}><div style={{fontWeight:500}}>{r.query}</div></td><td style={{padding:'10px 16px',textAlign:'right'}}><Bar val={r.clicks} max={Math.max(...queries.map(x=>x.clicks),1)} color={C.ac}/></td><td style={{padding:'10px 16px',textAlign:'right'}}><Bar val={r.impressions} max={Math.max(...queries.map(x=>x.impressions),1)} color={C.pu}/></td><td style={{padding:'10px 16px',textAlign:'right',color:C.tx2}}>{r.ctr}%</td><td style={{padding:'10px 16px',textAlign:'right'}}>{posBadge(r.position)}</td></tr>)}</tbody></>}
                {gscTab==='pages'&&<><TH cols={['Page','Clicks','Impressions','CTR','Position']}/><tbody>{gscPages.map((r,i)=><tr key={i}><td style={{padding:'10px 16px',color:C.ac,fontWeight:500,fontSize:12}}>{r.url}</td><td style={{padding:'10px 16px',textAlign:'right',color:C.tx2}}>{fmt(r.clicks)}</td><td style={{padding:'10px 16px',textAlign:'right',color:C.tx2}}>{fmt(r.impressions)}</td><td style={{padding:'10px 16px',textAlign:'right',color:C.tx2}}>{r.ctr}%</td><td style={{padding:'10px 16px',textAlign:'right'}}>{posBadge(r.position)}</td></tr>)}</tbody></>}
                {gscTab==='countries'&&<><TH cols={['Country','Clicks','Impressions','CTR','Position']}/><tbody>{countries.map((r,i)=><tr key={i}><td style={{padding:'10px 16px',fontWeight:500}}>{r.country}</td><td style={{padding:'10px 16px',textAlign:'right',color:C.tx2}}>{fmt(r.clicks)}</td><td style={{padding:'10px 16px',textAlign:'right',color:C.tx2}}>{fmt(r.impressions)}</td><td style={{padding:'10px 16px',textAlign:'right',color:C.tx2}}>{r.ctr}%</td><td style={{padding:'10px 16px',textAlign:'right'}}>{posBadge(r.position)}</td></tr>)}</tbody></>}
                {gscTab==='devices'&&<><TH cols={['Device','Clicks','Impressions','CTR','Position']}/><tbody>{devices.map((r,i)=><tr key={i}><td style={{padding:'10px 16px',fontWeight:500,textTransform:'capitalize'}}>{r.device}</td><td style={{padding:'10px 16px',textAlign:'right',color:C.tx2}}>{fmt(r.clicks)}</td><td style={{padding:'10px 16px',textAlign:'right',color:C.tx2}}>{fmt(r.impressions)}</td><td style={{padding:'10px 16px',textAlign:'right',color:C.tx2}}>{r.ctr}%</td><td style={{padding:'10px 16px',textAlign:'right'}}>{posBadge(r.position)}</td></tr>)}</tbody></>}
              </table>
              {!loading&&(data[`gsc_${gscTab}`]?.[gscTab]||[]).length===0&&<Empty msg="No data — select a GSC property above"/>}
            </Card>
          </div>
        )}

        {/* GA4 */}
        {tab==='ga4'&&(
          <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:16}}>
            <Card title="Channels">
              {channels.length===0?<Empty msg={loading?'Loading…':'No GA4 data'}/>:
              <table style={{width:'100%',borderCollapse:'collapse'}}><TH cols={['Channel','Sessions','Conv','Revenue']}/><tbody>{channels.map((c,i)=><tr key={i}><td style={{padding:'10px 16px',fontWeight:500}}>{c.channel}</td><td style={{padding:'10px 16px',textAlign:'right',color:C.tx2}}>{fmt(c.sessions)}</td><td style={{padding:'10px 16px',textAlign:'right',color:C.tx2}}>{c.conversions}</td><td style={{padding:'10px 16px',textAlign:'right',color:C.gn}}>{fmtc(c.revenue)}</td></tr>)}</tbody></table>}
            </Card>
            <Card title="Landing Pages">
              {ga4pages.length===0?<Empty msg={loading?'Loading…':'No GA4 data'}/>:
              <table style={{width:'100%',borderCollapse:'collapse'}}><TH cols={['Page','Views','Bounce%','Conv']}/><tbody>{ga4pages.map((p,i)=><tr key={i}><td style={{padding:'10px 16px',color:C.ac,fontWeight:500,fontSize:12}}>{p.page}</td><td style={{padding:'10px 16px',textAlign:'right',color:C.tx2}}>{fmt(p.views)}</td><td style={{padding:'10px 16px',textAlign:'right',color:p.bounceRate>0.6?C.rd:C.gn}}>{fmtp(p.bounceRate)}</td><td style={{padding:'10px 16px',textAlign:'right',color:C.tx2}}>{p.conversions}</td></tr>)}</tbody></table>}
            </Card>
          </div>
        )}

        {/* LOCATION */}
        {tab==='geo'&&<Card title={`Traffic by Country (${geo.length})`}>{geo.length===0?<Empty msg={loading?'Loading…':'No data'}/>:<table style={{width:'100%',borderCollapse:'collapse'}}><TH cols={['Country','Sessions','Users','Conversions']}/><tbody>{geo.map((g,i)=><tr key={i}><td style={{padding:'10px 16px',fontWeight:500}}>{g.country}</td><td style={{padding:'10px 16px',textAlign:'right',color:C.tx2}}>{fmt(g.sessions)}</td><td style={{padding:'10px 16px',textAlign:'right',color:C.tx2}}>{fmt(g.users)}</td><td style={{padding:'10px 16px',textAlign:'right',color:C.tx2}}>{g.conversions}</td></tr>)}</tbody></table>}</Card>}

        {/* SOURCES */}
        {tab==='sources'&&<Card title="Traffic Sources">{sources.length===0?<Empty msg={loading?'Loading…':'No data'}/>:<table style={{width:'100%',borderCollapse:'collapse'}}><TH cols={['Source','Medium','Sessions','Users','Conv']}/><tbody>{sources.map((s,i)=><tr key={i}><td style={{padding:'10px 16px',fontWeight:500}}>{s.source}</td><td style={{padding:'10px 16px',color:C.mu,fontSize:12}}>{s.medium}</td><td style={{padding:'10px 16px',textAlign:'right',color:C.tx2}}>{fmt(s.sessions)}</td><td style={{padding:'10px 16px',textAlign:'right',color:C.tx2}}>{fmt(s.users)}</td><td style={{padding:'10px 16px',textAlign:'right',color:C.tx2}}>{s.conversions}</td></tr>)}</tbody></table>}</Card>}

        {/* PAGES */}
        {tab==='pages'&&<div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:16}}>
          <Card title="GSC Pages">{gscPages.length===0?<Empty msg={loading?'Loading…':'No data'}/>:<table style={{width:'100%',borderCollapse:'collapse'}}><TH cols={['Page','Clicks','CTR','Pos']}/><tbody>{gscPages.map((r,i)=><tr key={i}><td style={{padding:'10px 16px',color:C.ac,fontWeight:500,fontSize:12}}>{r.url}</td><td style={{padding:'10px 16px',textAlign:'right',color:C.tx2}}>{fmt(r.clicks)}</td><td style={{padding:'10px 16px',textAlign:'right',color:C.tx2}}>{r.ctr}%</td><td style={{padding:'10px 16px',textAlign:'right'}}>{posBadge(r.position)}</td></tr>)}</tbody></table>}</Card>
          <Card title="GA4 Pages">{ga4pages.length===0?<Empty msg={loading?'Loading…':'No data'}/>:<table style={{width:'100%',borderCollapse:'collapse'}}><TH cols={['Page','Views','Bounce%','Conv']}/><tbody>{ga4pages.map((p,i)=><tr key={i}><td style={{padding:'10px 16px',color:C.ac,fontWeight:500,fontSize:12}}>{p.page}</td><td style={{padding:'10px 16px',textAlign:'right',color:C.tx2}}>{fmt(p.views)}</td><td style={{padding:'10px 16px',textAlign:'right',color:p.bounceRate>0.6?C.rd:C.gn}}>{fmtp(p.bounceRate)}</td><td style={{padding:'10px 16px',textAlign:'right',color:C.tx2}}>{p.conversions}</td></tr>)}</tbody></table>}</Card>
        </div>}

        {/* SITEMAPS */}
        {tab==='sm'&&<div>
          <Card title="Submitted Sitemaps">
            {sitemaps.length===0?<Empty msg={loading?'Loading…':'No sitemaps found'}/>:
            <table style={{width:'100%',borderCollapse:'collapse'}}><TH cols={['Sitemap','Last Read','Errors','Warn','Submitted','Indexed']}/><tbody>{sitemaps.map((s,i)=><tr key={i}><td style={{padding:'10px 16px',color:C.ac,fontWeight:500,fontSize:12}}>{s.path}</td><td style={{padding:'10px 16px',textAlign:'right',color:C.mu,fontSize:11}}>{s.lastDownloaded?new Date(s.lastDownloaded).toLocaleDateString('en-GB'):'—'}</td><td style={{padding:'10px 16px',textAlign:'right'}}><span style={{color:s.errors>0?C.rd:C.gn,fontWeight:600}}>{s.errors}</span></td><td style={{padding:'10px 16px',textAlign:'right',color:C.mu}}>{s.warnings}</td><td style={{padding:'10px 16px',textAlign:'right',color:C.tx2}}>{fmt(s.contents?.[0]?.submitted)}</td><td style={{padding:'10px 16px',textAlign:'right',color:C.tx2}}>{fmt(s.contents?.[0]?.indexed)}</td></tr>)}</tbody></table>}
          </Card>
        </div>}
      </div>

      {/* DRILLDOWN */}
      <div onClick={()=>setDrill(null)} style={{position:'fixed',inset:0,background:'rgba(0,0,0,.45)',zIndex:49,opacity:drill?1:0,pointerEvents:drill?'all':'none',transition:'opacity .2s'}}/>
      <div style={{position:'fixed',right:0,top:0,bottom:0,width:460,background:C.sf,borderLeft:`1px solid ${C.bd}`,zIndex:50,display:'flex',flexDirection:'column',overflow:'hidden',transform:drill?'translateX(0)':'translateX(100%)',transition:'transform .22s cubic-bezier(.4,0,.2,1)'}}>
        {drill?.type==='kw'&&drill.data&&<>
          <div style={{padding:'16px 20px 13px',borderBottom:`1px solid ${C.bd}`,display:'flex',justifyContent:'space-between',alignItems:'flex-start'}}>
            <div><div style={{fontSize:10,color:C.mu,fontWeight:500,letterSpacing:'.05em',textTransform:'uppercase',marginBottom:3}}>KEYWORD → PAGES</div><div style={{fontSize:15,fontWeight:700}}>{drill.data.query}</div></div>
            <button onClick={()=>setDrill(null)} style={{background:'none',border:'none',color:C.mu,cursor:'pointer',fontSize:18}}>✕</button>
          </div>
          <div style={{display:'grid',gridTemplateColumns:'repeat(4,1fr)',gap:10,padding:'13px 20px',borderBottom:`1px solid ${C.bd}`}}>
            {[['Clicks',fmt(drill.data.clicks),C.ac],['Impressions',fmt(drill.data.impressions),C.pu],['CTR',drill.data.ctr+'%',C.gn],['Position',String(drill.data.position),C.yl]].map(([l,v,c])=>(
              <div key={l}><div style={{fontSize:10,color:C.mu,fontWeight:500}}>{l}</div><div style={{fontSize:17,fontWeight:700,color:c,marginTop:2}}>{v}</div></div>
            ))}
          </div>
          <div style={{padding:'11px 20px 7px',fontSize:10,fontWeight:600,color:C.mu,letterSpacing:'.05em',textTransform:'uppercase'}}>Pages ranking for this keyword</div>
          <div style={{flex:1,overflowY:'auto'}}>
            <div style={{padding:'16px 20px',color:C.mu,fontSize:12}}>Click any query in the GSC Performance tab to see full page breakdown. The keyword → page mapping requires the query dimension to be fetched with page data.</div>
          </div>
        </>}
      </div>
    </div>
  )
}
