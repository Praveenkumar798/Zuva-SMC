import { TIMEFRAMES, TIMEFRAMES_HTF, TIMEFRAMES_LTF } from "../../constants";
import { StepTitle, Label, pillBtn, card } from "../ui";

const DIRECTIONS = [
  { id:"bullish",  icon:"↑", label:"BULLISH", hint:"HH + HL",    color:"#34d399" },
  { id:"bearish",  icon:"↓", label:"BEARISH", hint:"LH + LL",    color:"#ef4444" },
  { id:"sideways", icon:"↔", label:"RANGE",   hint:"EQH / EQL",  color:"#6b7280" },
];

const BIAS_RULES = {
  bullish: [
    { text:"Find POI in", hl:"Discount Zone", hlColor:"#34d399", rest:" (below 50% equilibrium)" },
    { text:"Target", hl:"BSL", hlColor:"#f59e0b", rest:" — Buy Side Liquidity above" },
    { text:"Watch", hl:"PDL / Session Lows", hlColor:"#a78bfa", rest:" for entry confluence" },
  ],
  bearish: [
    { text:"Find POI in", hl:"Premium Zone", hlColor:"#ef4444", rest:" (above 50% equilibrium)" },
    { text:"Target", hl:"SSL", hlColor:"#f59e0b", rest:" — Sell Side Liquidity below" },
    { text:"Watch", hl:"PDH / Session Highs", hlColor:"#a78bfa", rest:" for entry confluence" },
  ],
  sideways: [
    { text:"", hl:"Wait for CHoCH", hlColor:"#f59e0b", rest:" before committing to a direction" },
    { text:"EQH/EQL are liquidity pools — not entries", hl:"", hlColor:"", rest:"" },
    { text:"Skip trade until a clear BOS forms", hl:"", hlColor:"", rest:"" },
  ],
};

const tfGroupLabel = {
  padding:"3px 10px", borderRadius:4, fontSize:9, fontWeight:700,
  letterSpacing:"2px", textTransform:"uppercase", marginBottom:8, display:"inline-block",
};

export default function HTFStructure({ direction, setDirection, htfTF, setHtfTF, tfBias, setTfBias }) {
  return (
    <div className="fade">
      <StepTitle n={2} title="HTF Structure" sub="Identify market direction and map multi-timeframe bias" />

      <Label>Higher Timeframe</Label>

      {/* HTF Group */}
      <div style={{ marginBottom:12 }}>
        <div style={{ ...tfGroupLabel, background:"rgba(168,139,250,0.15)", color:"#a78bfa" }}>
          HTF — Structure
        </div>
        <div style={{ display:"grid", gridTemplateColumns:"repeat(4,1fr)", gap:8 }}>
          {TIMEFRAMES_HTF.map(tf => (
            <button key={tf} onClick={() => setHtfTF(tf)} style={{ ...pillBtn(htfTF === tf), padding:"11px 0", textAlign:"center" }}>{tf}</button>
          ))}
        </div>
      </div>

      {/* LTF Group */}
      <div style={{ marginBottom:24 }}>
        <div style={{ ...tfGroupLabel, background:"rgba(52,211,153,0.15)", color:"#34d399" }}>
          LTF — Entry
        </div>
        <div style={{ display:"grid", gridTemplateColumns:"repeat(3,1fr)", gap:8 }}>
          {TIMEFRAMES_LTF.map(tf => (
            <button key={tf} onClick={() => setHtfTF(tf)} style={{ ...pillBtn(htfTF === tf), padding:"11px 0", textAlign:"center" }}>{tf}</button>
          ))}
        </div>
      </div>

      <Label>Market Direction</Label>
      <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr 1fr", gap:10, marginBottom:24 }} className="grid-1-mobile">
        {DIRECTIONS.map(d => (
          <div key={d.id} style={{ ...card(direction === d.id, d.color), textAlign:"center", padding:"18px 8px" }} onClick={() => setDirection(d.id)}>
            <div style={{ fontSize:22, marginBottom:5 }}>{d.icon}</div>
            <div style={{ fontSize:11, fontWeight:600, letterSpacing:"1px", color: direction === d.id ? d.color : "var(--text-secondary)" }}>{d.label}</div>
            <div style={{ fontSize:10, color:"var(--text-muted)", marginTop:3 }}>{d.hint}</div>
          </div>
        ))}
      </div>

      {/* Multi-TF Structure Map */}
      <Label>Multi-Timeframe Bias Map</Label>
      <div style={{ background:"var(--bg-card)", border:"1px solid var(--border)", borderRadius:8, padding:"16px", marginBottom:20 }}>
        <div style={{ display:"flex", alignItems:"center", justifyContent:"center", gap:0, flexWrap:"wrap", rowGap:10 }}>
          {TIMEFRAMES.map((tf, i) => {
            const bias = tfBias[tf] || "neutral";
            const biasColor = bias === "bullish" ? "#34d399" : bias === "bearish" ? "#ef4444" : "#6b7280";
            return (
              <div key={tf} style={{ display:"flex", alignItems:"center" }}>
                <div
                  onClick={() => {
                    const next = bias === "neutral" ? "bullish" : bias === "bullish" ? "bearish" : "neutral";
                    setTfBias(prev => ({ ...prev, [tf]: next }));
                  }}
                  style={{
                    cursor:"pointer", padding:"8px 12px", borderRadius:8,
                    border:`1px solid ${biasColor}`,
                    background:`${biasColor}10`,
                    textAlign:"center", minWidth:48, transition:"all .15s",
                  }}
                >
                  <div style={{ fontSize:11, fontWeight:600, color:biasColor }}>{tf}</div>
                  <div style={{ fontSize:8, color:biasColor, marginTop:2, letterSpacing:"1px", textTransform:"uppercase" }}>
                    {bias === "neutral" ? "—" : bias === "bullish" ? "↑ BULL" : "↓ BEAR"}
                  </div>
                </div>
                {i < TIMEFRAMES.length - 1 && (
                  <div style={{ color:"var(--text-muted)", margin:"0 4px", fontSize:14 }}>→</div>
                )}
              </div>
            );
          })}
        </div>
        <div style={{ textAlign:"center", marginTop:10, fontSize:10, color:"var(--text-secondary)" }}>
          Click each timeframe to cycle: Neutral → Bullish → Bearish
        </div>
      </div>

      {/* Bias Rules */}
      {direction && BIAS_RULES[direction] && (
        <div style={{ background:"var(--bg-card)", border:"1px solid var(--border)", borderRadius:8, padding:"14px 16px" }}>
          <div style={{ fontSize:10, color:"var(--text-secondary)", letterSpacing:"2px", marginBottom:8 }}>BIAS RULES</div>
          <div style={{ fontSize:12, color:"#94a3b8", lineHeight:1.85 }}>
            {BIAS_RULES[direction].map((r, i) => (
              <div key={i}>
                {r.text && <>• {r.text} </>}
                {r.hl && <span style={{ color: r.hlColor }}>{r.hl}</span>}
                {r.rest}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
