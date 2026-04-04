import KZClock from "./KZClock";

export default function Header({ tab, setTab, step, totalInputSteps, onReset, theme, onToggleTheme, soundOn, onToggleSound }) {
  return (
    <div style={{ borderBottom:"1px solid var(--border)", padding:"12px 20px", background:"var(--bg-secondary)", position:"sticky", top:0, zIndex:10 }}>
      {/* Top row: logo + controls */}
      <div className="header-content" style={{ display:"flex", alignItems:"center", justifyContent:"space-between", marginBottom:10 }}>
        <div>
          <div style={{ fontFamily:"Syne,sans-serif", fontSize:17, fontWeight:800, color:"var(--accent)", letterSpacing:"-0.5px" }}>
            ◈&nbsp; SMC TRADE PLANNER
          </div>
          <div style={{ fontSize:10, color:"var(--text-muted)", letterSpacing:"2px", marginTop:2 }}>TELUGU FOREX BLUEPRINT v2.0</div>
        </div>
        <div style={{ display:"flex", alignItems:"center", gap:8 }}>
          {/* Theme toggle */}
          <button onClick={onToggleTheme} title={`Switch to ${theme==="dark"?"amber":"dark"} theme`} style={{ background:"var(--bg-card)", border:"1px solid var(--border)", color:"var(--text-secondary)", padding:"5px 10px", borderRadius:6, fontSize:13, cursor:"pointer", fontFamily:"inherit" }}>
            {theme === "dark" ? "🌙" : "☀️"}
          </button>
          {/* Sound toggle */}
          <button onClick={onToggleSound} title={soundOn?"Mute sounds":"Enable sounds"} style={{ background:"var(--bg-card)", border:"1px solid var(--border)", color:"var(--text-secondary)", padding:"5px 10px", borderRadius:6, fontSize:13, cursor:"pointer", fontFamily:"inherit" }}>
            {soundOn ? "🔊" : "🔇"}
          </button>
          {/* New Trade (only on summary) */}
          {tab === "planner" && step === totalInputSteps && (
            <button onClick={onReset} style={{ background:"var(--bg-card)", border:"1px solid var(--border)", color:"var(--text-secondary)", padding:"5px 12px", borderRadius:6, fontSize:11, cursor:"pointer", fontFamily:"inherit", letterSpacing:"1px" }}>
              ↺ NEW
            </button>
          )}
        </div>
      </div>

      {/* KZ Clock */}
      <div style={{ marginBottom:10 }}>
        <KZClock />
      </div>

      {/* Tabs + Step dots */}
      <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", flexWrap:"wrap", gap:8 }}>
        <div style={{ display:"flex", gap:6 }}>
          {[
            { id:"planner", label:"PLANNER" },
            { id:"journal", label:"JOURNAL" },
            { id:"stats",   label:"STATS" },
          ].map(t => (
            <button key={t.id} className={`tab-btn ${tab===t.id?"active":""}`} onClick={() => setTab(t.id)}>
              {t.label}
            </button>
          ))}
        </div>
        {tab === "planner" && (
          <div style={{ display:"flex", gap:5 }}>
            {Array.from({ length: totalInputSteps }).map((_, i) => (
              <div key={i} style={{ width:7, height:7, borderRadius:"50%", background: i < step ? "var(--accent)" : i === step ? "var(--accent)" : "var(--border)", opacity: i === step ? 0.5 : 1, transition:"all .2s" }} />
            ))}
          </div>
        )}
      </div>

      {/* Keyboard hint */}
      {tab === "planner" && (
        <div className="shortcut-hint hide-mobile" style={{ marginTop:6, textAlign:"right" }}>
          ← → navigate &nbsp;·&nbsp; Enter next &nbsp;·&nbsp; Esc back
        </div>
      )}
    </div>
  );
}
