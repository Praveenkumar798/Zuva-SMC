import { useState } from "react";

const PAIRS = ["XAUUSD","EURUSD","GBPUSD","USDJPY","GBPJPY","AUDUSD","USDCHF","USDCAD","NZDUSD","GBPCHF"];

const KILL_ZONES = [
  { name: "Asian KZ",       time: "5:30–8:30 AM IST",   pairs: "AUD · JPY · NZD", color: "#818cf8" },
  { name: "London Open KZ", time: "12:30–3:30 PM IST",  pairs: "GBP · EUR · CHF", color: "#f59e0b" },
  { name: "New York KZ",    time: "6:30–9:30 PM IST",   pairs: "USD · GBP · EUR", color: "#34d399" },
  { name: "London Close KZ",time: "10:30–11:30 PM IST", pairs: "Reversals only",  color: "#f87171" },
];

const POI_OPTIONS = [
  { id:"idm",        label:"IDM Sweep",         tag:"1st",  prob:"Medium",       color:"#a78bfa", desc:"Price retraces to the Inducement (last pullback). Pro-trend entry, look for SCOB in LTF." },
  { id:"dob",        label:"DOB",               tag:"2nd",  prob:"Med–High",     color:"#f59e0b", desc:"Decisional Order Block — first OB formed after IDM is taken out. Pro-trend." },
  { id:"englqd",     label:"Eng Lqd",           tag:"3rd",  prob:"High",         color:"#34d399", desc:"Engineering Liquidity — internal liquidity zone just before EOB. Pro-trend, SCOB entry." },
  { id:"eob",        label:"EOB",               tag:"4th",  prob:"Highest",      color:"#22d3ee", desc:"Extreme Order Block — final OB before CHoCH. Highest probability block in structure." },
  { id:"choch_lqd",  label:"CHoCH as Lqd",      tag:"5th",  prob:"High",         color:"#fb923c", desc:"CHoCH zone acting as liquidity after structure completes. Pro-trend continuation." },
  { id:"bos_counter",label:"BOS Counter Trade",  tag:"6th",  prob:"Counter",      color:"#ef4444", desc:"When candle sweeps BOS level. Enter counter until recent pullback only." },
  { id:"dob_counter",label:"DOB Fail Counter",   tag:"7th",  prob:"Counter",      color:"#f43f5e", desc:"DOB fails → counter trade entry targeting EOB or Eng Lqd. Use SCOB confirmation." },
];

const CONFLUENCE = [
  { id:"pd",      label:"Correct P/D Zone",       desc:"Buying Discount / Selling Premium",       w:2 },
  { id:"kz",      label:"Kill Zone Active",        desc:"Trading during institutional window",      w:2 },
  { id:"struct",  label:"HTF Structure Confirmed", desc:"Clear BOS / CHoCH mapped on HTF",          w:2 },
  { id:"poi_def", label:"POI Clearly Defined",     desc:"OB or liquidity zone well-marked",         w:1 },
  { id:"pdh",     label:"PDH / PDL Confluence",    desc:"Previous day high/low aligns with POI",    w:1 },
  { id:"sess_lqd",label:"Session Lqd Swept",       desc:"Session high/low taken for market fuel",   w:1 },
  { id:"fib",     label:"Fib 71.9% Zone",          desc:"Price in Fibonacci golden zone",           w:1 },
];

const ENTRY_MODULES = [
  { id:"m1", label:"M1", title:"CHoCH + IDM",         confirm:"OB tap in LTF",             sl:"Opposite side of entry candle", tp:"HTF BOS point", desc:"HTF POI hit → LTF CHoCH → mark IDM & OB → enter at OB tap." },
  { id:"m2", label:"M2", title:"CHoCH + IDM Sweep",   confirm:"IFC candle retest",          sl:"Below / Above IFC block",       tp:"HTF BOS point", desc:"Same as M1 but price grabs IDM via IFC without reaching OB — enter IFC block test." },
  { id:"m3", label:"M3", title:"No CHoCH — IFC Direct",confirm:"IFC candle close",          sl:"Opposite side of IFC",          tp:"HTF BOS point", desc:"Price enters POI, updates max/min → IFC sweep occurs → enter immediately from IFC candle." },
  { id:"m4", label:"M4", title:"Flip Entry",           confirm:"Liquidity grabbed from SMT", sl:"Below SMT block",               tp:"HTF BOS point", desc:"Like M1 but price pulls back to CHoCH block (SMT). Wait for liquidity collection before entry." },
  { id:"m5", label:"M5", title:"Flip + SCOB",          confirm:"IFC block retest",           sl:"Below / Above IFC",             tp:"HTF BOS point", desc:"M4 variant — IFC candle collects liquidity from SMT block. Enter on IFC block retest." },
  { id:"m6", label:"M6", title:"Flip + IDM",           confirm:"New IDM + OB formed",        sl:"Opposite entry candle",         tp:"HTF BOS point", desc:"Price doesn't reach SMT → sit and wait → new IDM forms → enter at that new OB." },
];

const GO_COLOR = { GO:"#34d399", CAUTION:"#f59e0b", "NO GO":"#ef4444" };

// ─── helpers ────────────────────────────────────────────────────────────────
function Label({ children }) {
  return (
    <div style={{ fontSize:10, color:"#4b5563", letterSpacing:"2px", textTransform:"uppercase", marginBottom:8, fontFamily:"'DM Mono',monospace" }}>
      {children}
    </div>
  );
}

function SummaryRow({ label, value, sub, color="#c9d1e0" }) {
  return (
    <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start", padding:"10px 14px", background:"#0d1117", border:"1px solid #1c2438", borderRadius:8 }}>
      <div style={{ fontSize:10, color:"#4b5563", letterSpacing:"1.5px", textTransform:"uppercase", paddingTop:1, minWidth:110, fontFamily:"'DM Mono',monospace" }}>{label}</div>
      <div style={{ textAlign:"right" }}>
        <div style={{ fontSize:13, color, fontWeight:500 }}>{value || "—"}</div>
        {sub && <div style={{ fontSize:11, color:"#4b5563", marginTop:2 }}>{sub}</div>}
      </div>
    </div>
  );
}

// ─── main component ─────────────────────────────────────────────────────────
export default function SMCTradePlanner() {
  const [step,         setStep]         = useState(0);
  const [pair,         setPair]         = useState("XAUUSD");
  const [kz,           setKz]           = useState(null);
  const [direction,    setDirection]    = useState(null);
  const [htfTF,        setHtfTF]        = useState("H4");
  const [poi,          setPoi]          = useState(null);
  const [conf,         setConf]         = useState({});
  const [module,       setModule]       = useState(null);
  const [acct,         setAcct]         = useState(10000);
  const [riskPct,      setRiskPct]      = useState(0.5);
  const [rrRatio,      setRrRatio]      = useState(2);
  const [notes,        setNotes]        = useState("");

  const totalInputSteps = 6; // steps 0-5

  const confScore  = Object.entries(conf).filter(([,v])=>v).reduce((s,[id])=>{
    const item = CONFLUENCE.find(c=>c.id===id); return s+(item?.w||1);
  },0);
  const maxScore   = CONFLUENCE.reduce((s,c)=>s+c.w,0);
  const confPct    = Math.round((confScore/maxScore)*100);

  const riskAmt    = +(acct*riskPct/100).toFixed(2);
  const rewardAmt  = +(riskAmt*rrRatio).toFixed(2);

  const selPOI     = POI_OPTIONS.find(p=>p.id===poi);
  const selModule  = ENTRY_MODULES.find(m=>m.id===module);
  const selKZ      = KILL_ZONES.find(k=>k.name===kz);

  const canNext = () => {
    if (step===0) return pair && kz;
    if (step===1) return direction && htfTF;
    if (step===2) return poi;
    if (step===3) return true;
    if (step===4) return module;
    return true;
  };

  const tradeGo = (() => {
    if (!poi||!module||!direction) return null;
    if (confPct>=70) return "GO";
    if (confPct>=45) return "CAUTION";
    return "NO GO";
  })();

  const reset = () => {
    setStep(0); setPair("XAUUSD"); setKz(null); setDirection(null);
    setHtfTF("H4"); setPoi(null); setConf({}); setModule(null);
    setRiskPct(0.5); setRrRatio(2); setNotes("");
  };

  // ── shared button styles ──
  const pillBtn = (active, color="#f59e0b") => ({
    padding:"8px 0", borderRadius:6, cursor:"pointer", fontFamily:"inherit",
    border:`1px solid ${active ? color : "#1c2438"}`,
    background: active ? `${color}18` : "#0d1117",
    color: active ? color : "#4b5563",
    fontSize:12, fontWeight: active ? 600 : 400,
    transition:"all 0.15s",
  });

  // ── choice card style ──
  const card = (selected, accentColor="#f59e0b") => ({
    cursor:"pointer", padding:"12px 14px",
    background: selected ? `${accentColor}0a` : "#0d1117",
    border:`1px solid ${selected ? accentColor : "#1c2438"}`,
    borderRadius:8, transition:"all 0.15s",
  });

  return (
    <div style={{ background:"#080b12", minHeight:"100vh", fontFamily:"'DM Mono','Fira Code',monospace", color:"#c9d1e0" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Mono:ital,wght@0,300;0,400;0,500;1,400&family=Syne:wght@600;700;800&display=swap');
        *{box-sizing:border-box;margin:0;padding:0}
        ::-webkit-scrollbar{width:4px}
        ::-webkit-scrollbar-track{background:#0a0d15}
        ::-webkit-scrollbar-thumb{background:#1c2438;border-radius:2px}
        .fade{animation:fadeUp .3s ease both}
        @keyframes fadeUp{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:translateY(0)}}
        textarea,input{outline:none!important}
        button{outline:none!important}
      `}</style>

      {/* ── Header ── */}
      <div style={{ borderBottom:"1px solid #1c2438", padding:"14px 24px", display:"flex", alignItems:"center", justifyContent:"space-between", background:"#0a0e19", position:"sticky", top:0, zIndex:10 }}>
        <div>
          <div style={{ fontFamily:"Syne,sans-serif", fontSize:17, fontWeight:800, color:"#f59e0b", letterSpacing:"-0.5px" }}>
            ◈&nbsp; SMC TRADE PLANNER
          </div>
          <div style={{ fontSize:10, color:"#374151", letterSpacing:"2px", marginTop:2 }}>TELUGU FOREX BLUEPRINT v2.0</div>
        </div>
        <div style={{ display:"flex", alignItems:"center", gap:10 }}>
          {step === totalInputSteps && (
            <button onClick={reset} style={{ background:"#0d1117", border:"1px solid #1c2438", color:"#6b7280", padding:"6px 14px", borderRadius:6, fontSize:11, cursor:"pointer", fontFamily:"inherit", letterSpacing:"1px" }}>
              ↺ NEW TRADE
            </button>
          )}
          <div style={{ display:"flex", gap:5 }}>
            {Array.from({length:totalInputSteps}).map((_,i)=>(
              <div key={i} style={{ width:7, height:7, borderRadius:"50%", background: i<step?"#f59e0b": i===step?"#f59e0b55":"#1c2438", transition:"all .2s" }} />
            ))}
          </div>
        </div>
      </div>

      <div style={{ maxWidth:660, margin:"0 auto", padding:"28px 16px 60px" }}>

        {/* ════ STEP 0: Pair & Kill Zone ════ */}
        {step===0 && (
          <div className="fade">
            <StepTitle n={1} title="Session & Pair" sub="Select your instrument and active institutional window" />

            <Label>Trading Pair</Label>
            <div style={{ display:"flex", flexWrap:"wrap", gap:7, marginBottom:24 }}>
              {PAIRS.map(p=>(
                <button key={p} onClick={()=>setPair(p)} style={{ ...pillBtn(pair===p), padding:"6px 13px" }}>{p}</button>
              ))}
            </div>

            <Label>Active Kill Zone (IST)</Label>
            <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:10 }}>
              {KILL_ZONES.map(k=>(
                <div key={k.name} style={card(kz===k.name, k.color)} onClick={()=>setKz(k.name)}>
                  <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:4 }}>
                    <span style={{ fontSize:13, fontWeight:500, color: kz===k.name ? k.color : "#c9d1e0" }}>{k.name}</span>
                    <span style={{ width:8, height:8, borderRadius:"50%", background:k.color, display:"inline-block" }} />
                  </div>
                  <div style={{ fontSize:11, color:"#4b5563", marginBottom:3 }}>{k.time}</div>
                  <div style={{ fontSize:11, color:k.color, opacity:.75 }}>{k.pairs}</div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ════ STEP 1: HTF Structure ════ */}
        {step===1 && (
          <div className="fade">
            <StepTitle n={2} title="HTF Structure" sub="Identify market direction before looking for POI" />

            <Label>Higher Timeframe</Label>

            {/* HTF Group */}
            <div style={{ marginBottom:12 }}>
              <div style={{ padding:"3px 10px", borderRadius:4, fontSize:9, fontWeight:700, letterSpacing:"2px", textTransform:"uppercase", marginBottom:8, display:"inline-block", background:"rgba(168,139,250,0.15)", color:"#a78bfa" }}>HTF — Structure</div>
              <div style={{ display:"grid", gridTemplateColumns:"repeat(4,1fr)", gap:8 }}>
                {["MN","W1","D1","H4"].map(tf=>(
                  <button key={tf} onClick={()=>setHtfTF(tf)} style={{ ...pillBtn(htfTF===tf), padding:"11px 0", textAlign:"center" }}>{tf}</button>
                ))}
              </div>
            </div>

            {/* LTF Group */}
            <div style={{ marginBottom:24 }}>
              <div style={{ padding:"3px 10px", borderRadius:4, fontSize:9, fontWeight:700, letterSpacing:"2px", textTransform:"uppercase", marginBottom:8, display:"inline-block", background:"rgba(52,211,153,0.15)", color:"#34d399" }}>LTF — Entry</div>
              <div style={{ display:"grid", gridTemplateColumns:"repeat(3,1fr)", gap:8 }}>
                {["H1","M30","M15","M5","M3","M1"].map(tf=>(
                  <button key={tf} onClick={()=>setHtfTF(tf)} style={{ ...pillBtn(htfTF===tf), padding:"11px 0", textAlign:"center" }}>{tf}</button>
                ))}
              </div>
            </div>

            <Label>Market Direction</Label>
            <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr 1fr", gap:10, marginBottom:24 }}>
              {[
                { id:"bullish", icon:"↑", label:"BULLISH", hint:"HH + HL", color:"#34d399" },
                { id:"bearish", icon:"↓", label:"BEARISH", hint:"LH + LL", color:"#ef4444" },
                { id:"sideways",icon:"↔", label:"RANGE",   hint:"EQH / EQL",color:"#6b7280" },
              ].map(d=>(
                <div key={d.id} style={{ ...card(direction===d.id, d.color), textAlign:"center", padding:"18px 8px" }} onClick={()=>setDirection(d.id)}>
                  <div style={{ fontSize:22, marginBottom:5 }}>{d.icon}</div>
                  <div style={{ fontSize:11, fontWeight:600, letterSpacing:"1px", color: direction===d.id ? d.color : "#6b7280" }}>{d.label}</div>
                  <div style={{ fontSize:10, color:"#374151", marginTop:3 }}>{d.hint}</div>
                </div>
              ))}
            </div>

            {direction && (
              <div style={{ background:"#0d1117", border:"1px solid #1c2438", borderRadius:8, padding:"14px 16px" }}>
                <div style={{ fontSize:10, color:"#4b5563", letterSpacing:"2px", marginBottom:8 }}>BIAS RULES</div>
                {direction==="bullish" && (
                  <div style={{ fontSize:12, color:"#94a3b8", lineHeight:1.85 }}>
                    <div>• Find POI in <span style={{color:"#34d399"}}>Discount Zone</span> (below 50% equilibrium)</div>
                    <div>• Target <span style={{color:"#f59e0b"}}>BSL</span> — Buy Side Liquidity above</div>
                    <div>• Watch <span style={{color:"#a78bfa"}}>PDL / Session Lows</span> for entry confluence</div>
                  </div>
                )}
                {direction==="bearish" && (
                  <div style={{ fontSize:12, color:"#94a3b8", lineHeight:1.85 }}>
                    <div>• Find POI in <span style={{color:"#ef4444"}}>Premium Zone</span> (above 50% equilibrium)</div>
                    <div>• Target <span style={{color:"#f59e0b"}}>SSL</span> — Sell Side Liquidity below</div>
                    <div>• Watch <span style={{color:"#a78bfa"}}>PDH / Session Highs</span> for entry confluence</div>
                  </div>
                )}
                {direction==="sideways" && (
                  <div style={{ fontSize:12, color:"#94a3b8", lineHeight:1.85 }}>
                    <div>• <span style={{color:"#f59e0b"}}>Wait for CHoCH</span> before committing to a direction</div>
                    <div>• EQH/EQL are liquidity pools — not entries</div>
                    <div>• Skip trade until a clear BOS forms</div>
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* ════ STEP 2: POI ════ */}
        {step===2 && (
          <div className="fade">
            <StepTitle n={3} title="POI Selection" sub="Identify your Point of Interest from structure mapping" />
            <Label>Select POI Type</Label>
            <div style={{ display:"flex", flexDirection:"column", gap:8 }}>
              {POI_OPTIONS.map(p=>(
                <div key={p.id} style={card(poi===p.id, p.color)} onClick={()=>setPoi(p.id)}>
                  <div style={{ display:"flex", alignItems:"center", gap:8, marginBottom:3 }}>
                    <span style={{ width:9, height:9, borderRadius:"50%", background:p.color, flexShrink:0, display:"inline-block" }} />
                    <span style={{ fontSize:13, fontWeight:500, color: poi===p.id ? p.color : "#c9d1e0" }}>{p.label}</span>
                    <span style={{ fontSize:9, letterSpacing:"1px", padding:"2px 7px", borderRadius:99, background:`${p.color}22`, color:p.color, textTransform:"uppercase" }}>{p.tag}</span>
                    <span style={{ marginLeft:"auto", fontSize:9, letterSpacing:"1px", padding:"2px 7px", borderRadius:99, background:"#1c2438", color:"#4b5563", textTransform:"uppercase" }}>{p.prob}</span>
                  </div>
                  <div style={{ fontSize:11, color:"#4b5563", paddingLeft:17 }}>{p.desc}</div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ════ STEP 3: Confluence ════ */}
        {step===3 && (
          <div className="fade">
            <StepTitle n={4} title="Confluence Check" sub="Stack confirmations to filter low-probability setups" />

            {/* Score bar */}
            <div style={{ background:"#0d1117", border:"1px solid #1c2438", borderRadius:8, padding:"14px 16px", marginBottom:20 }}>
              <div style={{ display:"flex", justifyContent:"space-between", marginBottom:8 }}>
                <span style={{ fontSize:10, color:"#4b5563", letterSpacing:"2px" }}>CONFLUENCE SCORE</span>
                <span style={{ fontSize:13, fontWeight:600, color: confPct>=70?"#34d399": confPct>=45?"#f59e0b":"#ef4444" }}>{confPct}%</span>
              </div>
              <div style={{ height:5, background:"#1c2438", borderRadius:99, overflow:"hidden" }}>
                <div style={{ height:"100%", width:`${confPct}%`, background: confPct>=70?"#34d399": confPct>=45?"#f59e0b":"#ef4444", borderRadius:99, transition:"width .3s" }} />
              </div>
              <div style={{ display:"flex", justifyContent:"space-between", marginTop:6 }}>
                <span style={{ fontSize:10, color:"#ef4444" }}>0–44% NO GO</span>
                <span style={{ fontSize:10, color:"#f59e0b" }}>45–69% CAUTION</span>
                <span style={{ fontSize:10, color:"#34d399" }}>70%+ GO</span>
              </div>
            </div>

            <div style={{ display:"flex", flexDirection:"column", gap:8 }}>
              {CONFLUENCE.map(item=>(
                <div key={item.id} onClick={()=>setConf(c=>({...c,[item.id]:!c[item.id]}))} style={{ cursor:"pointer", display:"flex", alignItems:"center", gap:12, padding:"12px 14px", background:"#0d1117", border:`1px solid ${conf[item.id]?"#34d39944":"#1c2438"}`, borderRadius:8, transition:"all .15s" }}>
                  <div style={{ width:18, height:18, borderRadius:4, border:`2px solid ${conf[item.id]?"#34d399":"#2a3550"}`, background: conf[item.id]?"#34d399":"transparent", display:"flex", alignItems:"center", justifyContent:"center", flexShrink:0, transition:"all .15s" }}>
                    {conf[item.id] && <span style={{ fontSize:11, color:"#080b12", fontWeight:700 }}>✓</span>}
                  </div>
                  <div style={{ flex:1 }}>
                    <div style={{ fontSize:13, color: conf[item.id]?"#c9d1e0":"#6b7280", transition:"color .15s" }}>{item.label}</div>
                    <div style={{ fontSize:11, color:"#374151" }}>{item.desc}</div>
                  </div>
                  {item.w===2 && <span style={{ fontSize:9, letterSpacing:"1px", padding:"2px 7px", borderRadius:99, background:"#f59e0b22", color:"#f59e0b" }}>2×</span>}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ════ STEP 4: Entry Module ════ */}
        {step===4 && (
          <div className="fade">
            <StepTitle n={5} title="LTF Entry Module" sub="After HTF POI is reached, apply one of these LTF entries" />
            <div style={{ fontSize:11, color:"#374151", marginBottom:14, lineHeight:1.7 }}>
              Price reaches HTF POI → shift to LTF → wait for your module trigger → execute.
            </div>
            <div style={{ display:"flex", flexDirection:"column", gap:8 }}>
              {ENTRY_MODULES.map(m=>(
                <div key={m.id} style={card(module===m.id)} onClick={()=>setModule(m.id)}>
                  <div style={{ display:"flex", alignItems:"center", gap:8, marginBottom:4 }}>
                    <span style={{ fontSize:9, letterSpacing:"1px", padding:"2px 8px", borderRadius:99, background:"#f59e0b22", color:"#f59e0b" }}>{m.label}</span>
                    <span style={{ fontSize:13, fontWeight:500, color: module===m.id?"#f59e0b":"#c9d1e0" }}>{m.title}</span>
                  </div>
                  <div style={{ fontSize:11, color:"#4b5563", paddingLeft:0, marginBottom: module===m.id ? 10 : 0 }}>{m.desc}</div>
                  {module===m.id && (
                    <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:8, paddingTop:10, borderTop:"1px solid #1c2438" }}>
                      <div>
                        <div style={{ fontSize:9, color:"#374151", letterSpacing:"1.5px", marginBottom:3 }}>CONFIRMATION</div>
                        <div style={{ fontSize:11, color:"#34d399" }}>{m.confirm}</div>
                      </div>
                      <div>
                        <div style={{ fontSize:9, color:"#374151", letterSpacing:"1.5px", marginBottom:3 }}>STOP LOSS</div>
                        <div style={{ fontSize:11, color:"#ef4444" }}>{m.sl}</div>
                      </div>
                      <div style={{ gridColumn:"1/-1" }}>
                        <div style={{ fontSize:9, color:"#374151", letterSpacing:"1.5px", marginBottom:3 }}>TAKE PROFIT</div>
                        <div style={{ fontSize:11, color:"#f59e0b" }}>{m.tp}</div>
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ════ STEP 5: Risk Management ════ */}
        {step===5 && (
          <div className="fade">
            <StepTitle n={6} title="Risk Management" sub="Define position size, RR, and capital at risk" />

            <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:16, marginBottom:22 }}>
              <div>
                <Label>Account Size ($)</Label>
                <input type="number" value={acct} onChange={e=>setAcct(+e.target.value)} style={{ width:"100%", background:"#0d1117", border:"1px solid #1c2438", borderRadius:6, padding:"10px 12px", color:"#c9d1e0", fontSize:14, fontFamily:"inherit" }} />
              </div>
              <div>
                <Label>Risk Per Trade</Label>
                <div style={{ display:"flex", gap:5 }}>
                  {[0.25,0.5,1,1.5,2].map(r=>(
                    <button key={r} onClick={()=>setRiskPct(r)} style={{ ...pillBtn(riskPct===r), flex:1, padding:"11px 0", fontSize:11 }}>{r}%</button>
                  ))}
                </div>
              </div>
            </div>

            <Label>Risk : Reward</Label>
            <div style={{ display:"flex", gap:8, marginBottom:24 }}>
              {[1,1.5,2,3,4].map(r=>(
                <button key={r} onClick={()=>setRrRatio(r)} style={{ ...pillBtn(rrRatio===r), flex:1, padding:"11px 0" }}>1:{r}</button>
              ))}
            </div>

            {/* P&L Cards */}
            <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr 1fr", gap:10, marginBottom:22 }}>
              {[
                { label:"RISK $",   value:`$${riskAmt}`,   color:"#ef4444" },
                { label:"REWARD $", value:`$${rewardAmt}`, color:"#34d399" },
                { label:"RATIO",    value:`1 : ${rrRatio}`,color:"#f59e0b" },
              ].map(s=>(
                <div key={s.label} style={{ background:"#0d1117", border:"1px solid #1c2438", borderRadius:8, padding:"14px 10px", textAlign:"center" }}>
                  <div style={{ fontSize:9, color:"#4b5563", letterSpacing:"2px", marginBottom:6 }}>{s.label}</div>
                  <div style={{ fontFamily:"Syne,sans-serif", fontSize:20, fontWeight:700, color:s.color }}>{s.value}</div>
                </div>
              ))}
            </div>

            {/* Prop Firm tip */}
            {acct >= 5000 && (
              <div style={{ background:"#0d1117", border:"1px solid #f59e0b33", borderRadius:8, padding:"12px 14px", marginBottom:20 }}>
                <div style={{ fontSize:10, color:"#f59e0b", letterSpacing:"1.5px", marginBottom:6 }}>⚡ PROP FIRM REMINDER</div>
                <div style={{ fontSize:11, color:"#6b7280", lineHeight:1.8 }}>
                  <div>Daily drawdown limit: <span style={{color:"#c9d1e0"}}>${(acct*0.05).toFixed(0)}</span> (5%)</div>
                  <div>Max 3 trades today → max daily risk: <span style={{color:"#c9d1e0"}}>{riskPct*3}%</span></div>
                  <div>Total DD limit: <span style={{color:"#c9d1e0"}}>${(acct*0.08).toFixed(0)}</span> (8%)</div>
                </div>
              </div>
            )}

            <Label>Trade Notes</Label>
            <textarea value={notes} onChange={e=>setNotes(e.target.value)} placeholder="S/R levels, news events, HTF context..." style={{ width:"100%", background:"#0d1117", border:"1px solid #1c2438", borderRadius:6, padding:"10px 12px", color:"#94a3b8", fontSize:12, fontFamily:"inherit", resize:"vertical", minHeight:72, lineHeight:1.7 }} />
          </div>
        )}

        {/* ════ STEP 6: Summary ════ */}
        {step===6 && (
          <div className="fade">
            <StepTitle n={7} title="Trade Plan" sub="Your complete SMC setup at a glance" />

            {/* GO Badge */}
            <div style={{ textAlign:"center", marginBottom:28 }}>
              <div style={{ display:"inline-block", padding:"16px 40px", borderRadius:999, border:`2px solid ${GO_COLOR[tradeGo]||"#4b5563"}`, background:`${GO_COLOR[tradeGo]||"#4b5563"}10` }}>
                <div style={{ fontSize:9, color:"#4b5563", letterSpacing:"2.5px", marginBottom:4 }}>SETUP QUALITY</div>
                <div style={{ fontFamily:"Syne,sans-serif", fontSize:34, fontWeight:800, color:GO_COLOR[tradeGo]||"#4b5563", letterSpacing:"-1px" }}>{tradeGo||"—"}</div>
                <div style={{ fontSize:11, color:"#4b5563", marginTop:3 }}>Confluence Score: {confPct}% ({confScore}/{maxScore} pts)</div>
              </div>
            </div>

            <div style={{ display:"flex", flexDirection:"column", gap:8 }}>
              <SummaryRow label="Pair"        value={pair} />
              <SummaryRow label="Kill Zone"   value={selKZ?.name}           sub={selKZ?.time}         color={selKZ?.color||"#c9d1e0"} />
              <SummaryRow label="Direction"   value={direction?.toUpperCase()} color={direction==="bullish"?"#34d399":direction==="bearish"?"#ef4444":"#6b7280"} />
              <SummaryRow label="HTF TF"      value={htfTF} />
              <SummaryRow label="POI"         value={selPOI?.label}         sub={selPOI?.tag}          color={selPOI?.color} />
              <SummaryRow label="Entry Module" value={`${selModule?.label} — ${selModule?.title}`} />
              <SummaryRow label="Confirmation" value={selModule?.confirm}                             color="#34d399" />
              <SummaryRow label="Stop Loss"   value={selModule?.sl}                                  color="#ef4444" />
              <SummaryRow label="Take Profit" value={selModule?.tp}                                  color="#f59e0b" />
              <SummaryRow label="Risk"        value={`${riskPct}%  →  $${riskAmt}`}                  color="#ef4444" />
              <SummaryRow label="Reward"      value={`1:${rrRatio}  →  $${rewardAmt}`}               color="#34d399" />
              {notes && <SummaryRow label="Notes" value={notes} />}
            </div>

            {tradeGo==="NO GO" && (
              <div style={{ marginTop:16, background:"#ef444410", border:"1px solid #ef444433", borderRadius:8, padding:"12px 14px", fontSize:12, color:"#ef4444", lineHeight:1.7 }}>
                ⚠️ Low confluence — consider waiting for more confirmations or a better POI.
              </div>
            )}
            {tradeGo==="CAUTION" && (
              <div style={{ marginTop:16, background:"#f59e0b10", border:"1px solid #f59e0b33", borderRadius:8, padding:"12px 14px", fontSize:12, color:"#f59e0b", lineHeight:1.7 }}>
                ⚡ Moderate setup — valid but missing some confluence. Use reduced risk (0.25–0.5%).
              </div>
            )}
            {tradeGo==="GO" && (
              <div style={{ marginTop:16, background:"#34d39910", border:"1px solid #34d39933", borderRadius:8, padding:"12px 14px", fontSize:12, color:"#34d399", lineHeight:1.7 }}>
                ✓ Strong confluence. Execute your plan. Stick to your SL and TP. No revenge trading.
              </div>
            )}
          </div>
        )}

        {/* ── Navigation ── */}
        <div style={{ display:"flex", justifyContent:"space-between", marginTop:36, paddingTop:20, borderTop:"1px solid #1c2438" }}>
          {step>0
            ? <button onClick={()=>setStep(s=>s-1)} style={{ padding:"10px 20px", background:"#0d1117", border:"1px solid #1c2438", color:"#6b7280", borderRadius:8, cursor:"pointer", fontFamily:"inherit", fontSize:12 }}>← Back</button>
            : <div />
          }
          {step < totalInputSteps
            ? <button onClick={()=>canNext() && setStep(s=>s+1)} disabled={!canNext()} style={{ padding:"10px 28px", background: canNext()?"#f59e0b":"#1c2438", border:"none", color: canNext()?"#080b12":"#374151", borderRadius:8, cursor: canNext()?"pointer":"not-allowed", fontFamily:"inherit", fontSize:13, fontWeight:700, transition:"all .15s" }}>
                {step===5 ? "View Plan →" : "Continue →"}
              </button>
            : <button onClick={reset} style={{ padding:"10px 28px", background:"#f59e0b", border:"none", color:"#080b12", borderRadius:8, cursor:"pointer", fontFamily:"inherit", fontSize:13, fontWeight:700 }}>
                ↺ New Trade
              </button>
          }
        </div>
      </div>
    </div>
  );
}

function StepTitle({ n, title, sub }) {
  return (
    <div style={{ marginBottom:26 }}>
      <div style={{ fontSize:10, color:"#374151", letterSpacing:"2.5px", marginBottom:5, fontFamily:"'DM Mono',monospace" }}>STEP {n} OF 6</div>
      <div style={{ fontFamily:"Syne,sans-serif", fontSize:24, fontWeight:800, color:"#e2e8f0", letterSpacing:"-0.5px" }}>{title}</div>
      <div style={{ fontSize:11, color:"#4b5563", marginTop:4, lineHeight:1.5 }}>{sub}</div>
    </div>
  );
}
