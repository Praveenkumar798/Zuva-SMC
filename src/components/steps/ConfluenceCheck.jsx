import { CONFLUENCE, SESSION_LQD_ITEMS } from "../../constants";
import { StepTitle } from "../ui";

export default function ConfluenceCheck({ conf, setConf, sessLqd, setSessLqd, confPct, confScore, maxScore }) {
  return (
    <div className="fade">
      <StepTitle n={4} title="Confluence Check" sub="Stack confirmations — includes SMT divergence & session liquidity" />

      {/* Score bar */}
      <div style={{ background:"var(--bg-card)", border:"1px solid var(--border)", borderRadius:8, padding:"14px 16px", marginBottom:20 }}>
        <div style={{ display:"flex", justifyContent:"space-between", marginBottom:8 }}>
          <span style={{ fontSize:10, color:"var(--text-secondary)", letterSpacing:"2px" }}>CONFLUENCE SCORE</span>
          <span style={{ fontSize:13, fontWeight:600, color: confPct >= 70 ? "#34d399" : confPct >= 45 ? "#f59e0b" : "#ef4444" }}>{confPct}%</span>
        </div>
        <div style={{ height:5, background:"var(--border)", borderRadius:99, overflow:"hidden" }}>
          <div style={{ height:"100%", width:`${confPct}%`, background: confPct >= 70 ? "#34d399" : confPct >= 45 ? "#f59e0b" : "#ef4444", borderRadius:99, transition:"width .3s" }} />
        </div>
        <div style={{ display:"flex", justifyContent:"space-between", marginTop:6 }}>
          <span style={{ fontSize:10, color:"#ef4444" }}>0–44% NO GO</span>
          <span style={{ fontSize:10, color:"#f59e0b" }}>45–69% CAUTION</span>
          <span style={{ fontSize:10, color:"#34d399" }}>70%+ GO</span>
        </div>
      </div>

      {/* Confluence checklist */}
      <div style={{ display:"flex", flexDirection:"column", gap:8, marginBottom:20 }}>
        {CONFLUENCE.map(item => (
          <div key={item.id} onClick={() => setConf(c => ({ ...c, [item.id]: !c[item.id] }))} style={{ cursor:"pointer", display:"flex", alignItems:"center", gap:12, padding:"12px 14px", background:"var(--bg-card)", border:`1px solid ${conf[item.id] ? "#34d39944" : "var(--border)"}`, borderRadius:8, transition:"all .15s" }}>
            <div style={{ width:18, height:18, borderRadius:4, border:`2px solid ${conf[item.id] ? "#34d399" : "var(--border-active)"}`, background: conf[item.id] ? "#34d399" : "transparent", display:"flex", alignItems:"center", justifyContent:"center", flexShrink:0, transition:"all .15s" }}>
              {conf[item.id] && <span style={{ fontSize:11, color:"var(--bg-primary)", fontWeight:700 }}>✓</span>}
            </div>
            <div style={{ flex:1 }}>
              <div style={{ fontSize:13, color: conf[item.id] ? "var(--text-primary)" : "var(--text-secondary)", transition:"color .15s" }}>{item.label}</div>
              <div style={{ fontSize:11, color:"var(--text-muted)" }}>{item.desc}</div>
            </div>
            {item.w === 2 && <span style={{ fontSize:9, letterSpacing:"1px", padding:"2px 7px", borderRadius:99, background:"#f59e0b22", color:"#f59e0b" }}>2×</span>}
          </div>
        ))}
      </div>

      {/* Session Liquidity Tracker (#9) */}
      <div style={{ fontSize:10, color:"var(--text-secondary)", letterSpacing:"2px", textTransform:"uppercase", marginBottom:10, fontFamily:"'DM Mono',monospace" }}>
        SESSION LIQUIDITY DETAIL
      </div>
      <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:8 }} className="grid-1-mobile">
        {SESSION_LQD_ITEMS.map(item => (
          <div key={item.id} onClick={() => setSessLqd(s => ({ ...s, [item.id]: !s[item.id] }))} style={{ cursor:"pointer", display:"flex", alignItems:"center", gap:10, padding:"10px 12px", background:"var(--bg-card)", border:`1px solid ${sessLqd[item.id] ? "#22d3ee44" : "var(--border)"}`, borderRadius:8, transition:"all .15s" }}>
            <div style={{ width:16, height:16, borderRadius:3, border:`2px solid ${sessLqd[item.id] ? "#22d3ee" : "var(--border-active)"}`, background: sessLqd[item.id] ? "#22d3ee" : "transparent", display:"flex", alignItems:"center", justifyContent:"center", flexShrink:0, transition:"all .15s" }}>
              {sessLqd[item.id] && <span style={{ fontSize:9, color:"var(--bg-primary)", fontWeight:700 }}>✓</span>}
            </div>
            <span style={{ fontSize:11, color: sessLqd[item.id] ? "var(--text-primary)" : "var(--text-secondary)" }}>{item.label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
