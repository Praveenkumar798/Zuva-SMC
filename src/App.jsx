import { useState, useCallback } from "react";
import { useKZClock } from "./hooks/useKZClock";
import { useTheme } from "./hooks/useTheme";
import { useKeyboardShortcuts } from "./hooks/useKeyboardShortcuts";
import { saveTrade, getTrades, updateTradeOutcome, deleteTrade, getStats } from "./utils/storage";
import { calcLotSize } from "./utils/pipCalculator";
import { playClick, playSuccess } from "./utils/sounds";
import {
  PAIRS, KILL_ZONES, POI_OPTIONS, CONFLUENCE, SESSION_LQD_ITEMS,
  ENTRY_MODULES, PRE_TRADE_CHECKLIST, NEWS_IMPACT, GO_COLOR,
  TIMEFRAMES, TIMEFRAMES_HTF, TIMEFRAMES_LTF
} from "./constants";

/* ─── SVG Icons — Institutional Style ──────────────────────────────────── */
const SvgIcon = ({ d, size=20 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d={d} />
  </svg>
);

const ICON_PATHS = {
  planner: "M9 5H7a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2M9 5a2 2 0 0 0 2 2h2a2 2 0 0 0 2-2M9 5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2M12 12h4M12 16h4M8 12h.01M8 16h.01",
  journal: "M4 19.5A2.5 2.5 0 0 1 6.5 17H20M4 19.5A2.5 2.5 0 0 0 6.5 22H20V2H6.5A2.5 2.5 0 0 0 4 4.5v15z",
  stats:   "M18 20V10M12 20V4M6 20v-6",
  sun:     "M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42M12 6a6 6 0 1 0 0 12 6 6 0 0 0 0-12z",
  moon:    "M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z",
  volOn:   "M11 5L6 9H2v6h4l5 4V5zM19.07 4.93a10 10 0 0 1 0 14.14M15.54 8.46a5 5 0 0 1 0 7.07",
  volOff:  "M11 5L6 9H2v6h4l5 4V5zM23 9l-6 6M17 9l6 6",
};

const TABS = [
  { id:"planner", icon:"planner", label:"Planner" },
  { id:"journal", icon:"journal", label:"Journal" },
  { id:"stats",   icon:"stats",   label:"Stats" },
];

const DIR = [
  { id:"bullish",  icon:"↑", label:"BULLISH", hint:"HH + HL",   color:"var(--green)" },
  { id:"bearish",  icon:"↓", label:"BEARISH", hint:"LH + LL",   color:"var(--red)" },
  { id:"sideways", icon:"↔", label:"RANGE",   hint:"EQH / EQL", color:"var(--text-muted)" },
];

export default function App() {
  const { theme, toggle: toggleTheme } = useTheme();
  const kz = useKZClock();
  const [soundOn, setSoundOn] = useState(true);
  const [tab, setTab] = useState("planner");

  const [step, setStep] = useState(0);
  const [pair, setPair] = useState("XAUUSD");
  const [selKZ, setSelKZ] = useState(null);
  const [direction, setDirection] = useState(null);
  const [htfTF, setHtfTF] = useState("H4");
  const [tfBias, setTfBias] = useState({});
  const [poi, setPoi] = useState(null);
  const [conf, setConf] = useState({});
  const [sessLqd, setSessLqd] = useState({});
  const [module, setModule] = useState(null);
  const [acct, setAcct] = useState(10000);
  const [riskPct, setRiskPct] = useState(0.5);
  const [rrRatio, setRrRatio] = useState(2);
  const [slPips, setSlPips] = useState(0);
  const [notes, setNotes] = useState("");
  const [checklist, setChecklist] = useState({});
  const [newsImpact, setNewsImpact] = useState(null);
  const [journalTrades, setJournalTrades] = useState(() => getTrades());
  const [journalFilter, setJournalFilter] = useState("all");

  const totalSteps = 8;
  const confScore = Object.entries(conf).filter(([,v])=>v).reduce((s,[id])=>{
    const c = CONFLUENCE.find(x=>x.id===id); return s+(c?.w||1);
  },0);
  const maxScore = CONFLUENCE.reduce((s,c)=>s+c.w,0);
  const confPct = Math.round((confScore/maxScore)*100);
  const riskAmt = +(acct*riskPct/100).toFixed(2);
  const rewardAmt = +(riskAmt*rrRatio).toFixed(2);
  const lotInfo = calcLotSize(pair, acct, riskPct, slPips);
  const poiObj = POI_OPTIONS.find(p=>p.id===poi);
  const modObj = ENTRY_MODULES.find(m=>m.id===module);
  const kzObj = KILL_ZONES.find(k=>k.name===selKZ);
  const checkDone = PRE_TRADE_CHECKLIST.every(c=>checklist[c.id]);

  const canNext = () => {
    if(step===0) return pair && selKZ;
    if(step===1) return direction && htfTF;
    if(step===2) return poi;
    if(step===3) return true;
    if(step===4) return module;
    if(step===5) return true;
    if(step===6) return checkDone;
    return true;
  };

  const tradeGo = (()=>{
    if(!poi||!module||!direction) return null;
    if(confPct>=70) return "GO";
    if(confPct>=45) return "CAUTION";
    return "NO GO";
  })();

  const reset = ()=>{
    setStep(0);setPair("XAUUSD");setSelKZ(null);setDirection(null);
    setHtfTF("H4");setTfBias({});setPoi(null);setConf({});setSessLqd({});
    setModule(null);setRiskPct(0.5);setRrRatio(2);setSlPips(0);
    setNotes("");setChecklist({});setNewsImpact(null);
  };

  const save = ()=>{
    saveTrade({ pair, kz:selKZ, direction, htfTF, tfBias, poi, conf, module, acct, riskPct, rrRatio, slPips, notes, confPct, tradeGo, lotSize:lotInfo.lotSize, riskAmt, rewardAmt, newsImpact });
    setJournalTrades(getTrades());
    if(soundOn) playSuccess();
  };

  const click = ()=>{ if(soundOn) playClick(); };

  const goNext = useCallback(()=>{
    if(tab!=="planner"||step>=7||!canNext()) return;
    click(); setStep(s=>s+1);
  },[tab,step,pair,selKZ,direction,htfTF,poi,module,checkDone,soundOn]);

  const goPrev = useCallback(()=>{
    if(tab!=="planner"||step<=0) return;
    click(); setStep(s=>s-1);
  },[tab,step,soundOn]);

  useKeyboardShortcuts({ onNext:goNext, onPrev:goPrev, onNewTrade:reset, enabled:tab==="planner" });

  const progress = tab==="planner" ? ((step / 7)*100) : 100;

  return (
    <div className="app-layout">
      {/* ─── Floating Background Decorations ─── */}
      <div className="floating-decorations absolute inset-0 overflow-hidden pointer-events-none z-0">
        {tab === "planner" && <img src="/images/candlestick.png" className="float-chart" alt="" />}
        {tab === "planner" && <div className="planner-deco"><img src="/images/candlestick.png" className="w-full opacity-15" alt="" /></div>}
        <div className="float-symbol text-primary drop-shadow-[0_0_15px_rgba(245,158,11,0.3)]">XAU</div>
        <div className="float-symbol text-secondary drop-shadow-[0_0_15px_rgba(76,215,246,0.3)]">EUR</div>
        <div className="float-symbol text-primary drop-shadow-[0_0_15px_rgba(245,158,11,0.3)]">USD</div>
        <div className="float-symbol text-tertiary drop-shadow-[0_0_15px_rgba(167,139,250,0.3)]">GBP</div>
        <div className="float-symbol text-primary drop-shadow-[0_0_15px_rgba(245,158,11,0.3)]">JPY</div>
        <div className="float-symbol text-secondary drop-shadow-[0_0_15px_rgba(76,215,246,0.3)]">SMC</div>
        <div className="float-symbol text-tertiary drop-shadow-[0_0_15px_rgba(167,139,250,0.3)]">BOS</div>
        <div className="float-symbol text-primary drop-shadow-[0_0_15px_rgba(245,158,11,0.3)]">CHoCH</div>

        <div className="float-orb bg-opacity-5"></div>
        <div className="float-orb bg-opacity-5"></div>
        <div className="float-orb bg-opacity-5"></div>

        <div className="float-line"></div>
        <div className="float-line"></div>
        <div className="float-line"></div>
      </div>

      {/* ─── Sidebar ─── */}
      <aside className="sidebar">
        <div className="sidebar-logo">$</div>
        {TABS.map(t=>(
          <button key={t.id} className={`sidebar-btn ${tab===t.id?"active":""}`} onClick={()=>setTab(t.id)} title={t.label}>
            <SvgIcon d={ICON_PATHS[t.icon]} />
          </button>
        ))}
        <div className="sidebar-spacer" />
        <div className="sidebar-bottom">
          <button className="sidebar-btn" onClick={toggleTheme} title="Toggle theme">
            <SvgIcon d={theme==="dark"?ICON_PATHS.moon:ICON_PATHS.sun} size={18} />
          </button>
          <button className="sidebar-btn" onClick={()=>setSoundOn(s=>!s)} title="Toggle sound">
            <SvgIcon d={soundOn?ICON_PATHS.volOn:ICON_PATHS.volOff} size={18} />
          </button>
        </div>
      </aside>

      {/* ─── Mobile Bottom Nav ─── */}
      <div className="mobile-nav" style={{ display:"none" }}>
        {TABS.map(t=>(
          <button key={t.id} className={`sidebar-btn ${tab===t.id?"active":""}`} onClick={()=>setTab(t.id)}>
            <SvgIcon d={ICON_PATHS[t.icon]} size={18} />
          </button>
        ))}
        <button className="sidebar-btn" onClick={toggleTheme}><SvgIcon d={theme==="dark"?ICON_PATHS.moon:ICON_PATHS.sun} size={16} /></button>
        <button className="sidebar-btn" onClick={()=>setSoundOn(s=>!s)}><SvgIcon d={soundOn?ICON_PATHS.volOn:ICON_PATHS.volOff} size={16} /></button>
      </div>

      {/* ─── Main Area ─── */}
      <main className="main-area">
        {/* Top Bar */}
        <div className="topbar">
          <div className="topbar-left">
            <div>
              <div className="topbar-title">SMC TRADE PLANNER</div>
              <div className="topbar-sub">Premium Trading Hub · v3.0</div>
            </div>
          </div>
          <div className="topbar-right">
            {tab==="planner" && step===7 && (
              <button className="pill" onClick={reset} style={{padding:"6px 14px",fontSize:11}}>↺ NEW TRADE</button>
            )}
          </div>
        </div>

        {/* KZ Clock */}
        <div className="kz-bar">
          <span className="kz-time">{kz.time || "—"}</span>
          <span className="kz-divider">│</span>
          {kz.activeKZ ? (
            <>
              <span style={{ width:8, height:8, borderRadius:"50%", background:kz.activeKZ.color, display:"inline-block" }} className="pulse" />
              <span style={{ color:kz.activeKZ.color, fontWeight:600, fontSize:12 }}>{kz.activeKZ.name}</span>
              <span style={{ color:"var(--text-muted)", fontSize:11 }}>ends in</span>
              <span className="kz-countdown" style={{ color:kz.activeKZ.color }}>{kz.countdown}</span>
            </>
          ) : (
            <>
              <span style={{ width:8, height:8, borderRadius:"50%", background:"var(--text-muted)", display:"inline-block" }} />
              <span style={{ color:"var(--text-secondary)", fontSize:12 }}>No active KZ</span>
              {kz.nextKZ && <>
                <span style={{ color:"var(--text-muted)", fontSize:11 }}>→ {kz.nextKZ.name} in</span>
                <span className="kz-countdown" style={{ color:kz.nextKZ.color }}>{kz.countdown}</span>
              </>}
            </>
          )}
        </div>

        {/* Progress */}
        {tab==="planner" && (
          <div className="progress-track">
            <div className="progress-fill" style={{ width:`${progress}%` }} />
          </div>
        )}

        {/* Content */}
        <div className="content-scroll">
          <div className="content-inner">

            {/* ═══ PLANNER ═══ */}
            {tab==="planner" && <>

              {/* Step 0: Session & Pair */}
              {step===0 && (
                <div className="fade">
                  <div className="step-header">
                    <div className="step-counter">Step 1 of {totalSteps}</div>
                    <div className="step-title">Session & Pair</div>
                    <div className="step-sub">Select your instrument and active institutional window</div>
                  </div>
                  <div className="label stagger-1">Trading Pair</div>
                  <div style={{ display:"flex", flexWrap:"wrap", gap:8, marginBottom:28 }}>
                    {PAIRS.map((p, idx)=><button key={p} className={`pill ${pair===p?"active":""} hover-lift stagger-${(idx % 5) + 1}`} onClick={()=>{setPair(p);click()}}>{p}</button>)}
                  </div>
                  <div className="label stagger-2">Active Kill Zone (IST)</div>
                  <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:10 }} className="grid-1-mobile">
                    {KILL_ZONES.map((k, idx)=>(
                      <div key={k.name} className={`glass-card clickable ${selKZ===k.name?"selected":""} hover-lift stagger-${(idx % 5) + 2}`} onClick={()=>{setSelKZ(k.name);click()}}>
                        <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:6 }}>
                          <span style={{ fontSize:14, fontWeight:600, color:selKZ===k.name?k.color:"var(--text-primary)" }}>{k.name}</span>
                          <span style={{ width:8, height:8, borderRadius:"50%", background:k.color }} />
                        </div>
                        <div style={{ fontSize:12, color:"var(--text-secondary)", marginBottom:4 }}>{k.time}</div>
                        <div style={{ fontSize:12, color:k.color, opacity:.8 }}>{k.pairs}</div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Step 1: HTF Structure */}
              {step===1 && (
                <div className="fade">
                  <div className="step-header">
                    <div className="step-counter">Step 2 of {totalSteps}</div>
                    <div className="step-title">HTF Structure</div>
                    <div className="step-sub">Identify market direction and map multi-timeframe bias</div>
                  </div>
                  <div className="label">Timeframe</div>
                  <div style={{ marginBottom:14 }}>
                    <div className="section-tag" style={{ background:"rgba(167,139,250,0.12)", color:"var(--purple)" }}>HTF — Structure</div>
                    <div style={{ display:"grid", gridTemplateColumns:"repeat(4,1fr)", gap:8 }}>
                      {TIMEFRAMES_HTF.map(tf=><button key={tf} className={`pill ${htfTF===tf?"active":""}`} onClick={()=>{setHtfTF(tf);click()}}>{tf}</button>)}
                    </div>
                  </div>
                  <div style={{ marginBottom:24 }}>
                    <div className="section-tag" style={{ background:"rgba(16,185,129,0.12)", color:"var(--green)" }}>LTF — Entry</div>
                    <div style={{ display:"grid", gridTemplateColumns:"repeat(3,1fr)", gap:8 }}>
                      {TIMEFRAMES_LTF.map(tf=><button key={tf} className={`pill ${htfTF===tf?"active":""}`} onClick={()=>{setHtfTF(tf);click()}}>{tf}</button>)}
                    </div>
                  </div>
                  <div className="label">Market Direction</div>
                  <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr 1fr", gap:10, marginBottom:24 }} className="grid-1-mobile">
                    {DIR.map(d=>(
                      <div key={d.id} className={`glass-card clickable ${direction===d.id?"selected":""}`} style={{ textAlign:"center", padding:"20px 8px", borderColor:direction===d.id?d.color:undefined }} onClick={()=>{setDirection(d.id);click()}}>
                        <div style={{ fontSize:24, marginBottom:6 }}>{d.icon}</div>
                        <div style={{ fontSize:11, fontWeight:700, letterSpacing:"1.5px", color:direction===d.id?d.color:"var(--text-secondary)" }}>{d.label}</div>
                        <div style={{ fontSize:10, color:"var(--text-muted)", marginTop:4 }}>{d.hint}</div>
                      </div>
                    ))}
                  </div>
                  <div className="label">Multi-TF Bias Map</div>
                  <div className="glass-card" style={{ marginBottom:16 }}>
                    <div style={{ display:"flex", alignItems:"center", justifyContent:"center", gap:0, flexWrap:"wrap", rowGap:10 }}>
                      {TIMEFRAMES.map((tf,i)=>{
                        const b=tfBias[tf]||"neutral"; const c=b==="bullish"?"var(--green)":b==="bearish"?"var(--red)":"var(--text-muted)";
                        return (
                          <div key={tf} style={{ display:"flex", alignItems:"center" }}>
                            <div onClick={()=>{const n=b==="neutral"?"bullish":b==="bullish"?"bearish":"neutral";setTfBias(p=>({...p,[tf]:n}));click()}}
                              style={{ cursor:"pointer", padding:"8px 10px", borderRadius:8, border:`1px solid ${c}`, background:`${c}10`, textAlign:"center", minWidth:44, transition:"all .2s" }}>
                              <div style={{ fontSize:10, fontWeight:600, color:c }}>{tf}</div>
                              <div style={{ fontSize:7, color:c, marginTop:2, letterSpacing:"1px" }}>{b==="neutral"?"—":b==="bullish"?"↑ BULL":"↓ BEAR"}</div>
                            </div>
                            {i<TIMEFRAMES.length-1 && <div style={{ color:"var(--text-muted)", margin:"0 3px", fontSize:12 }}>→</div>}
                          </div>
                        );
                      })}
                    </div>
                    <div style={{ textAlign:"center", marginTop:10, fontSize:10, color:"var(--text-muted)" }}>Click to cycle: Neutral → Bullish → Bearish</div>
                  </div>
                </div>
              )}

              {/* Step 2: POI */}
              {step===2 && (
                <div className="fade">
                  <div className="step-header">
                    <div className="step-counter">Step 3 of {totalSteps}</div>
                    <div className="step-title">POI Selection</div>
                    <div className="step-sub">Identify your Point of Interest from structure mapping</div>
                  </div>
                  <div style={{ display:"flex", flexDirection:"column", gap:10 }}>
                    {POI_OPTIONS.map(p=>(
                      <div key={p.id} className={`glass-card clickable ${poi===p.id?"selected":""}`} onClick={()=>{setPoi(p.id);click()}}
                        style={{ borderColor:poi===p.id?p.color:undefined }}>
                        <div style={{ display:"flex", alignItems:"center", gap:10, marginBottom:4 }}>
                          <span style={{ width:10, height:10, borderRadius:"50%", background:p.color, flexShrink:0 }} />
                          <span style={{ fontSize:14, fontWeight:600, color:poi===p.id?p.color:"var(--text-primary)" }}>{p.label}</span>
                          <span className="badge" style={{ background:`${p.color}22`, color:p.color }}>{p.tag}</span>
                          <span className="badge" style={{ marginLeft:"auto", background:"rgba(255,255,255,0.05)", color:"var(--text-muted)" }}>{p.prob}</span>
                        </div>
                        <div style={{ fontSize:12, color:"var(--text-secondary)", paddingLeft:20 }}>{p.desc}</div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Step 3: Confluence */}
              {step===3 && (
                <div className="fade">
                  <div className="step-header">
                    <div className="step-counter">Step 4 of {totalSteps}</div>
                    <div className="step-title">Confluence Check</div>
                    <div className="step-sub">Stack confirmations to filter low-probability setups</div>
                  </div>
                  <div className="glass-card" style={{ marginBottom:20 }}>
                    <div style={{ display:"flex", justifyContent:"space-between", marginBottom:10 }}>
                      <span className="label" style={{margin:0}}>Confluence Score</span>
                      <span style={{ fontSize:14, fontWeight:700, color:confPct>=70?"var(--green)":confPct>=45?"var(--accent)":"var(--red)" }}>{confPct}%</span>
                    </div>
                    <div className="score-track">
                      <div className="score-fill" style={{ width:`${confPct}%`, background:confPct>=70?"var(--green)":confPct>=45?"var(--accent)":"var(--red)" }} />
                    </div>
                  </div>
                  <div style={{ display:"flex", flexDirection:"column", gap:8 }}>
                    {CONFLUENCE.map(item=>(
                      <div key={item.id} className={`glass-card clickable ${conf[item.id]?"selected":""}`} onClick={()=>{setConf(c=>({...c,[item.id]:!c[item.id]}));click()}}
                        style={{ display:"flex", alignItems:"center", gap:12, borderColor:conf[item.id]?"rgba(16,185,129,0.3)":undefined }}>
                        <div className={`check-box ${conf[item.id]?"checked":""}`}>
                          {conf[item.id] && <span>✓</span>}
                        </div>
                        <div style={{ flex:1 }}>
                          <div style={{ fontSize:13, fontWeight:500, color:conf[item.id]?"var(--text-primary)":"var(--text-secondary)" }}>{item.label}</div>
                          <div style={{ fontSize:11, color:"var(--text-muted)", marginTop:2 }}>{item.desc}</div>
                        </div>
                        {item.w===2 && <span className="badge" style={{ background:"var(--accent-soft)", color:"var(--accent)" }}>2×</span>}
                      </div>
                    ))}
                  </div>
                  {conf.sess_lqd && (
                    <div className="glass-card" style={{ marginTop:12 }}>
                      <div className="label">Session Liquidity Swept</div>
                      <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:8 }}>
                        {SESSION_LQD_ITEMS.map(s=>(
                          <button key={s.id} className={`pill ${sessLqd[s.id]?"active":""}`} onClick={()=>setSessLqd(p=>({...p,[s.id]:!p[s.id]}))} style={{fontSize:11}}>{sessLqd[s.id]?"✓ ":""}{s.label}</button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Step 4: Entry Module */}
              {step===4 && (
                <div className="fade">
                  <div className="step-header">
                    <div className="step-counter">Step 5 of {totalSteps}</div>
                    <div className="step-title">LTF Entry Module</div>
                    <div className="step-sub">After HTF POI is reached, apply one of these LTF entries</div>
                  </div>
                  <div style={{ display:"flex", flexDirection:"column", gap:10 }}>
                    {ENTRY_MODULES.map(m=>(
                      <div key={m.id} className={`glass-card clickable ${module===m.id?"selected":""}`} onClick={()=>{setModule(m.id);click()}}>
                        <div style={{ display:"flex", alignItems:"center", gap:8, marginBottom:6 }}>
                          <span className="badge" style={{ background:"var(--accent-soft)", color:"var(--accent)" }}>{m.label}</span>
                          <span style={{ fontSize:14, fontWeight:600, color:module===m.id?"var(--accent)":"var(--text-primary)" }}>{m.title}</span>
                        </div>
                        <div style={{ fontSize:12, color:"var(--text-secondary)", marginBottom:module===m.id?12:0 }}>{m.desc}</div>
                        {module===m.id && (
                          <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:10, paddingTop:12, borderTop:"1px solid var(--border)", marginTop:4 }}>
                            <div><div className="label" style={{fontSize:8}}>Confirmation</div><div style={{ fontSize:12, color:"var(--green)" }}>{m.confirm}</div></div>
                            <div><div className="label" style={{fontSize:8}}>Stop Loss</div><div style={{ fontSize:12, color:"var(--red)" }}>{m.sl}</div></div>
                            <div style={{ gridColumn:"1/-1" }}><div className="label" style={{fontSize:8}}>Take Profit</div><div style={{ fontSize:12, color:"var(--accent)" }}>{m.tp}</div></div>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Step 5: Risk Management */}
              {step===5 && (
                <div className="fade">
                  <div className="step-header">
                    <div className="step-counter">Step 6 of {totalSteps}</div>
                    <div className="step-title">Risk Management</div>
                    <div className="step-sub">Define position size, RR, and capital at risk</div>
                  </div>
                  <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:16, marginBottom:24 }} className="grid-1-mobile">
                    <div><div className="label">Account Size ($)</div><input type="number" className="input-field" value={acct} onChange={e=>setAcct(+e.target.value)} /></div>
                    <div><div className="label">SL Distance (Pips)</div><input type="number" className="input-field" value={slPips} onChange={e=>setSlPips(+e.target.value)} placeholder="e.g. 15" /></div>
                  </div>
                  <div className="label">Risk Per Trade</div>
                  <div style={{ display:"grid", gridTemplateColumns:"repeat(5,1fr)", gap:6, marginBottom:20 }}>
                    {[0.25,0.5,1,1.5,2].map(r=><button key={r} className={`pill ${riskPct===r?"active":""}`} onClick={()=>setRiskPct(r)}>{r}%</button>)}
                  </div>
                  <div className="label">Risk : Reward</div>
                  <div style={{ display:"grid", gridTemplateColumns:"repeat(6,1fr)", gap:6, marginBottom:24 }}>
                    {[1,1.5,2,3,4,5].map(r=><button key={r} className={`pill ${rrRatio===r?"active":""}`} onClick={()=>setRrRatio(r)}>1:{r}</button>)}
                  </div>
                  <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr 1fr 1fr", gap:10, marginBottom:24 }} className="grid-2-mobile">
                    {[{ l:"Risk $",v:`$${riskAmt}`,c:"var(--red)" },{ l:"Reward $",v:`$${rewardAmt}`,c:"var(--green)" },{ l:"Ratio",v:`1:${rrRatio}`,c:"var(--accent)" },{ l:"Lot Size",v:slPips>0?lotInfo.lotSize.toFixed(2):"—",c:"var(--cyan)" }].map(s=>(
                      <div key={s.l} className="stat-card"><div className="stat-label">{s.l}</div><div className="stat-value" style={{ color:s.c, fontSize:20 }}>{s.v}</div></div>
                    ))}
                  </div>
                  {slPips>0 && (
                    <div className="glass-card" style={{ borderColor:"rgba(6,182,212,0.2)", marginBottom:20 }}>
                      <div className="label" style={{ color:"var(--cyan)" }}>📐 Lot Calculator</div>
                      <div style={{ fontSize:12, color:"var(--text-secondary)", lineHeight:1.8 }}>
                        Pip Value: <span style={{color:"var(--text-primary)"}}>{lotInfo.pipLabel}</span><br/>
                        SL: <span style={{color:"var(--text-primary)"}}>{slPips} pips</span> → Lot: <span style={{color:"var(--cyan)",fontWeight:700}}>{lotInfo.lotSize}</span>
                      </div>
                    </div>
                  )}
                  <div className="label">News Impact</div>
                  <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr 1fr", gap:8, marginBottom:20 }}>
                    {NEWS_IMPACT.map(n=><button key={n.id} className={`pill ${newsImpact===n.id?"active":""}`} onClick={()=>setNewsImpact(n.id)} style={{borderColor:newsImpact===n.id?n.color:undefined}}>{n.icon} {n.label}</button>)}
                  </div>
                  <div className="label">Trade Notes</div>
                  <textarea className="input-field" value={notes} onChange={e=>setNotes(e.target.value)} placeholder="S/R levels, news events, HTF context..." />
                </div>
              )}

              {/* Step 6: Pre-Trade Checklist */}
              {step===6 && (
                <div className="fade">
                  <div className="step-header">
                    <div className="step-counter">Step 7 of {totalSteps}</div>
                    <div className="step-title">Pre-Trade Checklist</div>
                    <div className="step-sub">Final mental check before executing your trade</div>
                  </div>
                  <div style={{ display:"flex", flexDirection:"column", gap:8 }}>
                    {PRE_TRADE_CHECKLIST.map(item=>(
                      <div key={item.id} className={`glass-card clickable ${checklist[item.id]?"selected":""}`} onClick={()=>{setChecklist(c=>({...c,[item.id]:!c[item.id]}));click()}}
                        style={{ display:"flex", alignItems:"center", gap:14, borderColor:checklist[item.id]?"rgba(16,185,129,0.3)":undefined }}>
                        <div style={{ fontSize:22 }}>{item.icon}</div>
                        <div className={`check-box ${checklist[item.id]?"checked":""}`}>{checklist[item.id] && <span>✓</span>}</div>
                        <div style={{ fontSize:13, fontWeight:500, color:checklist[item.id]?"var(--text-primary)":"var(--text-secondary)" }}>{item.label}</div>
                      </div>
                    ))}
                  </div>
                  <div style={{ marginTop:20, textAlign:"center", fontSize:13, fontWeight:600, color:checkDone?"var(--green)":"var(--text-muted)" }}>
                    {checkDone ? "✅ All checks passed — you're ready!" : `${Object.values(checklist).filter(Boolean).length}/${PRE_TRADE_CHECKLIST.length} completed`}
                  </div>
                </div>
              )}

              {/* Step 7: Summary */}
              {step===7 && (
                <div className="fade">
                  <div className="step-header">
                    <div className="step-counter">Step 8 of {totalSteps}</div>
                    <div className="step-title">Trade Plan</div>
                    <div className="step-sub">Your complete SMC setup at a glance</div>
                  </div>
                  <div style={{ textAlign:"center", marginBottom:32 }}>
                    <div className="go-badge" style={{ borderColor:GO_COLOR[tradeGo]||"var(--text-muted)", background:`${GO_COLOR[tradeGo]||"var(--text-muted)"}10` }}>
                      <div className="go-badge-label">SETUP QUALITY</div>
                      <div className="go-badge-value" style={{ color:GO_COLOR[tradeGo]||"var(--text-muted)" }}>{tradeGo||"—"}</div>
                      <div className="go-badge-sub">Confluence: {confPct}%</div>
                    </div>
                  </div>
                  <div style={{ display:"flex", flexDirection:"column", gap:8, marginBottom:24 }}>
                    {[
                      { l:"Pair", v:pair },
                      { l:"Kill Zone", v:kzObj?.name, c:kzObj?.color },
                      { l:"Direction", v:direction?.toUpperCase(), c:direction==="bullish"?"var(--green)":direction==="bearish"?"var(--red)":"var(--text-muted)" },
                      { l:"Timeframe", v:htfTF },
                      { l:"POI", v:poiObj?.label, c:poiObj?.color },
                      { l:"Entry", v:modObj?`${modObj.label} — ${modObj.title}`:"—" },
                      { l:"SL (Pips)", v:slPips>0?slPips:"—", c:"var(--red)" },
                      { l:"Lot Size", v:slPips>0?lotInfo.lotSize:"—", c:"var(--cyan)" },
                      { l:"Risk", v:`${riskPct}% → $${riskAmt}`, c:"var(--red)" },
                      { l:"Reward", v:`1:${rrRatio} → $${rewardAmt}`, c:"var(--green)" },
                      ...(notes?[{ l:"Notes", v:notes }]:[]),
                    ].map((r,i)=>(
                      <div key={i} className="glass-card" style={{ display:"flex", justifyContent:"space-between", alignItems:"center", padding:"12px 16px" }}>
                        <span className="label" style={{ margin:0, minWidth:100 }}>{r.l}</span>
                        <span style={{ fontSize:13, fontWeight:500, color:r.c||"var(--text-primary)", textAlign:"right" }}>{r.v||"—"}</span>
                      </div>
                    ))}
                  </div>
                  <button onClick={save} className="nav-btn nav-btn-next" style={{ width:"100%", padding:"16px", fontSize:15, letterSpacing:"1px" }}>
                    💾 SAVE TO JOURNAL
                  </button>
                </div>
              )}

              {/* Navigation */}
              <div className="nav-bar">
                {step>0 ? <button className="nav-btn nav-btn-back" onClick={goPrev}>← Back</button> : <div/>}
                {step<7
                  ? <button className="nav-btn nav-btn-next btn-shine hover-lift" onClick={goNext} disabled={!canNext()}>{step===6?"View Plan →":"Continue →"}</button>
                  : <button className="nav-btn nav-btn-next hover-lift" onClick={reset}>↺ New Trade</button>
                }
              </div>
            </>}

            {/* ═══ JOURNAL ═══ */}
            {tab==="journal" && (
              <div className="fade">
                <div className="step-header">
                  <div className="step-title">Trade Journal</div>
                  <div className="step-sub">{journalTrades.length} trades saved</div>
                </div>
                <div style={{ display:"grid", gridTemplateColumns:"repeat(5,1fr)", gap:6, marginBottom:24 }}>
                  {["all","win","loss","be","pending"].map(f=>(
                    <button key={f} className={`pill ${journalFilter===f?"active":""}`} onClick={()=>setJournalFilter(f)}
                      style={{ fontSize:10, textTransform:"uppercase", borderColor:journalFilter===f?(f==="win"?"var(--green)":f==="loss"?"var(--red)":f==="be"?"var(--accent)":undefined):undefined }}>
                      {f}
                    </button>
                  ))}
                </div>
                {journalTrades.filter(t=>journalFilter==="all"?true:journalFilter==="pending"?!t.outcome:t.outcome===journalFilter).map((t, idx)=>(
                  <div key={t.id} className={`glass-card hover-lift stagger-${(idx % 5) + 1}`} style={{ marginBottom:10 }}>
                    <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:8 }}>
                      <div style={{ display:"flex", alignItems:"center", gap:8 }}>
                        <span style={{ fontSize:14, fontWeight:700, color:"var(--accent)" }}>{t.pair}</span>
                        <span style={{ fontSize:11, color:"var(--text-secondary)" }}>{t.direction?.toUpperCase()}</span>
                        <span style={{ fontSize:11, color:"var(--text-muted)" }}>{t.htfTF}</span>
                      </div>
                      <span className="badge" style={{ background:t.tradeGo==="GO"?"var(--green-soft)":t.tradeGo==="CAUTION"?"var(--accent-soft)":"var(--red-soft)", color:GO_COLOR[t.tradeGo]||"var(--text-muted)" }}>{t.tradeGo||"—"}</span>
                    </div>
                    <div style={{ fontSize:10, color:"var(--text-muted)", marginBottom:10 }}>{new Date(t.savedAt).toLocaleString()}</div>
                    <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr 1fr auto", gap:6 }}>
                      {["win","loss","be"].map(o=>(
                        <button key={o} className={`pill ${t.outcome===o?"active":""}`} onClick={()=>{updateTradeOutcome(t.id,o);setJournalTrades(getTrades())}}
                          style={{ padding:"8px 0", fontSize:10, textTransform:"uppercase", borderColor:t.outcome===o?(o==="win"?"var(--green)":o==="loss"?"var(--red)":"var(--accent)"):undefined }}>{o}</button>
                      ))}
                      <button className="pill" onClick={()=>{deleteTrade(t.id);setJournalTrades(getTrades())}} style={{ padding:"8px 12px", fontSize:10, color:"var(--red)" }}>✕</button>
                    </div>
                  </div>
                ))}
                {journalTrades.length===0 && (
                  <div className="empty-state">
                    <img src="/images/empty-journal.png" alt="Empty Journal" className="empty-state-img" />
                    <div className="empty-state-title">No trades logged yet</div>
                    <div className="empty-state-text">Your trade history will appear here. Start planning and saving trades to build your premium institutional journal.</div>
                  </div>
                )}
              </div>
            )}

            {/* ═══ STATS ═══ */}
            {tab==="stats" && (
              <div className="fade">
                <div className="step-header">
                  <div className="step-title">Performance Stats</div>
                  <div className="step-sub">Track your edge over time</div>
                </div>
                {(()=>{
                  const s=getStats();
                  return <>
                    <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr 1fr", gap:12, marginBottom:24 }} className="grid-1-mobile">
                      {[{l:"Win Rate",v:`${s.winRate}%`,c:s.winRate>=50?"var(--green)":"var(--red)"},{l:"Wins",v:s.wins,c:"var(--green)"},{l:"Losses",v:s.losses,c:"var(--red)"}].map((x, idx)=>(
                        <div key={x.l} className={`stat-card hover-lift stagger-${idx + 1}`}><div className="stat-label">{x.l}</div><div className="stat-value" style={{color:x.c}}>{x.v}</div></div>
                      ))}
                    </div>
                    <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:12, marginBottom:24 }} className="grid-1-mobile">
                      <div className="glass-card hover-lift stagger-4"><div className="label">Best Pair</div><div style={{ fontSize:18, fontWeight:700, color:"var(--accent)" }}>{s.bestPair?.pair||"—"}</div></div>
                      <div className="glass-card hover-lift stagger-5"><div className="label">Best Kill Zone</div><div style={{ fontSize:18, fontWeight:700, color:"var(--accent)" }}>{s.bestKZ?.kz||"—"}</div></div>
                    </div>
                    <div className="glass-card hover-lift stagger-1" style={{ marginBottom:24 }}>
                      <div className="label">Streak</div>
                      <div style={{ fontSize:18, fontWeight:700, color:s.streakType==="win"?"var(--green)":s.streakType==="loss"?"var(--red)":"var(--text-muted)" }}>
                        {s.streak>0?`${s.streak}× ${s.streakType?.toUpperCase()}`:"—"}
                      </div>
                    </div>
                    {s.total===0 && (
                      <div className="empty-state">
                        <img src="/images/empty-stats.png" alt="Empty Stats" className="empty-state-img" />
                        <div className="empty-state-title">Awaiting Performance Data</div>
                        <div className="empty-state-text">Log trades with outcomes (win/loss/be) in your Journal to generate actionable performance analytics and streak tracking.</div>
                      </div>
                    )}
                  </>;
                })()}
              </div>
            )}

          </div>
        </div>
      </main>
    </div>
  );
}
