import { useKZClock } from "../hooks/useKZClock";

export default function KZClock() {
  const { time, activeKZ, nextKZ, countdown } = useKZClock();

  return (
    <div className="kz-clock-text" style={{ display:"flex", alignItems:"center", gap:10, fontSize:12, flexWrap:"wrap" }}>
      {/* Current Time */}
      <span style={{ color:"var(--text-primary)", fontWeight:500, fontVariantNumeric:"tabular-nums" }}>{time}</span>

      <span style={{ color:"var(--border)", fontSize:14 }}>│</span>

      {activeKZ ? (
        <>
          <span style={{ width:8, height:8, borderRadius:"50%", background:activeKZ.color, display:"inline-block", animation:"pulse 2s ease-in-out infinite" }} />
          <span style={{ color:activeKZ.color, fontWeight:600 }}>{activeKZ.name}</span>
          <span style={{ color:"var(--text-secondary)", fontSize:11 }}>ends in</span>
          <span style={{ color:activeKZ.color, fontWeight:500, fontVariantNumeric:"tabular-nums" }}>{countdown}</span>
        </>
      ) : (
        <>
          <span style={{ width:8, height:8, borderRadius:"50%", background:"var(--text-muted)", display:"inline-block" }} />
          <span style={{ color:"var(--text-secondary)" }}>No active KZ</span>
          {nextKZ && (
            <>
              <span style={{ color:"var(--text-muted)", fontSize:11 }}>→ {nextKZ.name} in</span>
              <span style={{ color:nextKZ.color, fontWeight:500, fontVariantNumeric:"tabular-nums" }}>{countdown}</span>
            </>
          )}
        </>
      )}
    </div>
  );
}
