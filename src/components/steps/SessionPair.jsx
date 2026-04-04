import { PAIRS, KILL_ZONES } from "../../constants";
import { StepTitle, Label, pillBtn, card } from "../ui";

export default function SessionPair({ pair, setPair, kz, setKz }) {
  return (
    <div className="fade">
      <StepTitle n={1} title="Session & Pair" sub="Select your instrument and active institutional window" />

      <Label>Trading Pair</Label>
      <div style={{ display:"flex", flexWrap:"wrap", gap:7, marginBottom:24 }}>
        {PAIRS.map(p => (
          <button key={p} onClick={() => setPair(p)} style={{ ...pillBtn(pair === p), padding:"6px 13px" }}>{p}</button>
        ))}
      </div>

      <Label>Active Kill Zone (IST)</Label>
      <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:10 }} className="grid-1-mobile">
        {KILL_ZONES.map(k => (
          <div key={k.name} style={card(kz === k.name, k.color)} onClick={() => setKz(k.name)}>
            <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:4 }}>
              <span style={{ fontSize:13, fontWeight:500, color: kz === k.name ? k.color : "var(--text-primary)" }}>{k.name}</span>
              <span style={{ width:8, height:8, borderRadius:"50%", background:k.color, display:"inline-block" }} />
            </div>
            <div style={{ fontSize:11, color:"var(--text-secondary)", marginBottom:3 }}>{k.time}</div>
            <div style={{ fontSize:11, color:k.color, opacity:.75 }}>{k.pairs}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
