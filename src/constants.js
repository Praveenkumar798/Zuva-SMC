// ─── Trading Pairs ───────────────────────────────────────────────────────────
export const PAIRS = [
  "XAUUSD","EURUSD","GBPUSD","USDJPY","GBPJPY",
  "AUDUSD","USDCHF","USDCAD","NZDUSD","GBPCHF"
];

// ─── Kill Zones (IST) ───────────────────────────────────────────────────────
export const KILL_ZONES = [
  { name:"Asian KZ",        start:"05:30", end:"08:30", time:"5:30–8:30 AM IST",   pairs:"AUD · JPY · NZD", color:"#818cf8" },
  { name:"London Open KZ",  start:"12:30", end:"15:30", time:"12:30–3:30 PM IST",  pairs:"GBP · EUR · CHF", color:"#f59e0b" },
  { name:"New York KZ",     start:"18:30", end:"21:30", time:"6:30–9:30 PM IST",   pairs:"USD · GBP · EUR", color:"#34d399" },
  { name:"London Close KZ", start:"22:30", end:"23:30", time:"10:30–11:30 PM IST", pairs:"Reversals only",  color:"#f87171" },
];

// ─── POI Options ─────────────────────────────────────────────────────────────
export const POI_OPTIONS = [
  { id:"idm",        label:"IDM Sweep",         tag:"1st", prob:"Medium",   color:"#a78bfa", desc:"Price retraces to the Inducement (last pullback). Pro-trend entry, look for SCOB in LTF." },
  { id:"dob",        label:"DOB",               tag:"2nd", prob:"Med–High", color:"#f59e0b", desc:"Decisional Order Block — first OB formed after IDM is taken out. Pro-trend." },
  { id:"englqd",     label:"Eng Lqd",           tag:"3rd", prob:"High",     color:"#34d399", desc:"Engineering Liquidity — internal liquidity zone just before EOB. Pro-trend, SCOB entry." },
  { id:"eob",        label:"EOB",               tag:"4th", prob:"Highest",  color:"#22d3ee", desc:"Extreme Order Block — final OB before CHoCH. Highest probability block in structure." },
  { id:"choch_lqd",  label:"CHoCH as Lqd",      tag:"5th", prob:"High",     color:"#fb923c", desc:"CHoCH zone acting as liquidity after structure completes. Pro-trend continuation." },
  { id:"bos_counter",label:"BOS Counter Trade",  tag:"6th", prob:"Counter",  color:"#ef4444", desc:"When candle sweeps BOS level. Enter counter until recent pullback only." },
  { id:"dob_counter",label:"DOB Fail Counter",   tag:"7th", prob:"Counter",  color:"#f43f5e", desc:"DOB fails → counter trade entry targeting EOB or Eng Lqd. Use SCOB confirmation." },
];

// ─── Confluence Items ────────────────────────────────────────────────────────
export const CONFLUENCE = [
  { id:"pd",       label:"Correct P/D Zone",       desc:"Buying Discount / Selling Premium",       w:2 },
  { id:"kz",       label:"Kill Zone Active",        desc:"Trading during institutional window",      w:2 },
  { id:"struct",   label:"HTF Structure Confirmed", desc:"Clear BOS / CHoCH mapped on HTF",          w:2 },
  { id:"smt",      label:"SMT Divergence Confirmed",desc:"Correlated pair divergence validated",      w:2 },
  { id:"poi_def",  label:"POI Clearly Defined",     desc:"OB or liquidity zone well-marked",         w:1 },
  { id:"pdh",      label:"PDH / PDL Confluence",    desc:"Previous day high/low aligns with POI",    w:1 },
  { id:"sess_lqd", label:"Session Lqd Swept",       desc:"Session high/low taken for market fuel",   w:1 },
  { id:"fib",      label:"Fib 71.9% Zone",          desc:"Price in Fibonacci golden zone",           w:1 },
];

// ─── Session Liquidity Sub-items ─────────────────────────────────────────────
export const SESSION_LQD_ITEMS = [
  { id:"asian_high",  label:"Asian High Swept" },
  { id:"asian_low",   label:"Asian Low Swept" },
  { id:"london_high", label:"London High Swept" },
  { id:"london_low",  label:"London Low Swept" },
];

// ─── Entry Modules ───────────────────────────────────────────────────────────
export const ENTRY_MODULES = [
  { id:"m1", label:"M1", title:"CHoCH + IDM",          confirm:"OB tap in LTF",              sl:"Opposite side of entry candle", tp:"HTF BOS point", desc:"HTF POI hit → LTF CHoCH → mark IDM & OB → enter at OB tap." },
  { id:"m2", label:"M2", title:"CHoCH + IDM Sweep",    confirm:"IFC candle retest",           sl:"Below / Above IFC block",       tp:"HTF BOS point", desc:"Same as M1 but price grabs IDM via IFC without reaching OB — enter IFC block test." },
  { id:"m3", label:"M3", title:"No CHoCH — IFC Direct", confirm:"IFC candle close",           sl:"Opposite side of IFC",          tp:"HTF BOS point", desc:"Price enters POI, updates max/min → IFC sweep occurs → enter immediately from IFC candle." },
  { id:"m4", label:"M4", title:"Flip Entry",            confirm:"Liquidity grabbed from SMT",  sl:"Below SMT block",               tp:"HTF BOS point", desc:"Like M1 but price pulls back to CHoCH block (SMT). Wait for liquidity collection before entry." },
  { id:"m5", label:"M5", title:"Flip + SCOB",           confirm:"IFC block retest",            sl:"Below / Above IFC",             tp:"HTF BOS point", desc:"M4 variant — IFC candle collects liquidity from SMT block. Enter on IFC block retest." },
  { id:"m6", label:"M6", title:"Flip + IDM",            confirm:"New IDM + OB formed",         sl:"Opposite entry candle",         tp:"HTF BOS point", desc:"Price doesn't reach SMT → sit and wait → new IDM forms → enter at that new OB." },
];

// ─── Pre-Trade Checklist ─────────────────────────────────────────────────────
export const PRE_TRADE_CHECKLIST = [
  { id:"not_revenge",   label:"I am NOT revenge trading",          icon:"🧠" },
  { id:"calendar",      label:"I checked the economic calendar",   icon:"📅" },
  { id:"sl_structural", label:"My SL is at a structural level",    icon:"🛡️" },
  { id:"daily_limit",   label:"I'm within my daily loss limit",    icon:"📊" },
  { id:"plan_match",    label:"This setup matches my trading plan", icon:"✅" },
  { id:"no_fomo",       label:"I'm NOT entering out of FOMO",      icon:"🚫" },
  { id:"rr_valid",      label:"R:R is at least 1:2",               icon:"⚖️" },
  { id:"emotionally_ok",label:"I am emotionally stable right now",  icon:"🧘" },
];

// ─── Pip Values per Pair ─────────────────────────────────────────────────────
export const PIP_INFO = {
  XAUUSD:  { pipSize:0.10,   pipValuePerLot:10,  label:"$10/pip/lot" },
  EURUSD:  { pipSize:0.0001, pipValuePerLot:10,  label:"$10/pip/lot" },
  GBPUSD:  { pipSize:0.0001, pipValuePerLot:10,  label:"$10/pip/lot" },
  USDJPY:  { pipSize:0.01,   pipValuePerLot:9.1, label:"~$9.1/pip/lot" },
  GBPJPY:  { pipSize:0.01,   pipValuePerLot:9.1, label:"~$9.1/pip/lot" },
  AUDUSD:  { pipSize:0.0001, pipValuePerLot:10,  label:"$10/pip/lot" },
  USDCHF:  { pipSize:0.0001, pipValuePerLot:11.2,label:"~$11.2/pip/lot" },
  USDCAD:  { pipSize:0.0001, pipValuePerLot:7.3, label:"~$7.3/pip/lot" },
  NZDUSD:  { pipSize:0.0001, pipValuePerLot:10,  label:"$10/pip/lot" },
  GBPCHF:  { pipSize:0.0001, pipValuePerLot:11.2,label:"~$11.2/pip/lot" },
};

// ─── News Impact Levels ──────────────────────────────────────────────────────
export const NEWS_IMPACT = [
  { id:"high",   label:"High",   color:"#ef4444", icon:"🔴" },
  { id:"medium", label:"Medium", color:"#f59e0b", icon:"🟡" },
  { id:"low",    label:"Low",    color:"#6b7280", icon:"⚪" },
];

// ─── GO/NO GO Colors ────────────────────────────────────────────────────────
export const GO_COLOR = { GO:"#34d399", CAUTION:"#f59e0b", "NO GO":"#ef4444" };

// ─── Timeframes ──────────────────────────────────────────────────────────────
export const TIMEFRAMES_HTF = ["MN","W1","D1","H4"];
export const TIMEFRAMES_LTF = ["H1","M30","M15","M5","M3","M1"];
export const TIMEFRAMES = [...TIMEFRAMES_HTF, ...TIMEFRAMES_LTF];
