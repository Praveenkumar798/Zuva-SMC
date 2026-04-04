/** Shared UI atoms used across the app */

export function Label({ children }) {
  return (
    <div style={{ fontSize:10, color:"var(--text-secondary)", letterSpacing:"2px", textTransform:"uppercase", marginBottom:8, fontFamily:"'DM Mono',monospace" }}>
      {children}
    </div>
  );
}

export function SummaryRow({ label, value, sub, color="var(--text-primary)" }) {
  return (
    <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start", padding:"10px 14px", background:"var(--bg-card)", border:"1px solid var(--border)", borderRadius:8 }}>
      <div style={{ fontSize:10, color:"var(--text-secondary)", letterSpacing:"1.5px", textTransform:"uppercase", paddingTop:1, minWidth:110, fontFamily:"'DM Mono',monospace" }}>{label}</div>
      <div style={{ textAlign:"right" }}>
        <div style={{ fontSize:13, color, fontWeight:500 }}>{value || "—"}</div>
        {sub && <div style={{ fontSize:11, color:"var(--text-secondary)", marginTop:2 }}>{sub}</div>}
      </div>
    </div>
  );
}

export function StepTitle({ n, title, sub, total = 8 }) {
  return (
    <div style={{ marginBottom:26 }}>
      {n > 0 && total > 0 && (
        <div style={{ fontSize:10, color:"var(--text-muted)", letterSpacing:"2.5px", marginBottom:5, fontFamily:"'DM Mono',monospace" }}>STEP {n} OF {total}</div>
      )}
      <div className="step-title" style={{ fontFamily:"Syne,sans-serif", fontSize:24, fontWeight:800, color:"#e2e8f0", letterSpacing:"-0.5px" }}>{title}</div>
      <div style={{ fontSize:11, color:"var(--text-secondary)", marginTop:4, lineHeight:1.5 }}>{sub}</div>
    </div>
  );
}

export function pillBtn(active, color = "var(--accent)") {
  return {
    padding:"8px 0", borderRadius:6, cursor:"pointer", fontFamily:"inherit",
    border:`1px solid ${active ? color : "var(--border)"}`,
    background: active ? `${color}18` : "var(--bg-card)",
    color: active ? color : "var(--text-secondary)",
    fontSize:12, fontWeight: active ? 600 : 400,
    transition:"all 0.15s",
  };
}

export function card(selected, accentColor = "var(--accent)") {
  return {
    cursor:"pointer", padding:"12px 14px",
    background: selected ? `${accentColor}0a` : "var(--bg-card)",
    border:`1px solid ${selected ? accentColor : "var(--border)"}`,
    borderRadius:8, transition:"all 0.15s",
  };
}
