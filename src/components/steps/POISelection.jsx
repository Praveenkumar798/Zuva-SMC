import { useState, useRef } from "react";
import { POI_OPTIONS } from "../../constants";
import { StepTitle, Label, card } from "../ui";

export default function POISelection({ poi, setPoi, poiOrder, setPoiOrder }) {
  const [dragIdx, setDragIdx] = useState(null);
  const [overIdx, setOverIdx] = useState(null);
  const dragRef = useRef(null);

  const items = poiOrder.map(id => POI_OPTIONS.find(p => p.id === id)).filter(Boolean);

  function handleDragStart(e, idx) {
    setDragIdx(idx);
    dragRef.current = idx;
    e.dataTransfer.effectAllowed = "move";
  }

  function handleDragOver(e, idx) {
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
    setOverIdx(idx);
  }

  function handleDrop(e, idx) {
    e.preventDefault();
    const from = dragRef.current;
    if (from === null || from === idx) { setDragIdx(null); setOverIdx(null); return; }
    const newOrder = [...poiOrder];
    const [moved] = newOrder.splice(from, 1);
    newOrder.splice(idx, 0, moved);
    setPoiOrder(newOrder);
    setDragIdx(null);
    setOverIdx(null);
  }

  function handleDragEnd() {
    setDragIdx(null);
    setOverIdx(null);
  }

  return (
    <div className="fade">
      <StepTitle n={3} title="POI Selection" sub="Identify your Point of Interest — drag to reorder priority" />
      <Label>Select POI Type (Drag to reorder)</Label>
      <div style={{ display:"flex", flexDirection:"column", gap:8 }}>
        {items.map((p, idx) => (
          <div
            key={p.id}
            draggable
            onDragStart={e => handleDragStart(e, idx)}
            onDragOver={e => handleDragOver(e, idx)}
            onDrop={e => handleDrop(e, idx)}
            onDragEnd={handleDragEnd}
            className={`${dragIdx === idx ? "dragging" : ""} ${overIdx === idx ? "drag-over" : ""}`}
            style={{ ...card(poi === p.id, p.color), transition:"all 0.15s" }}
            onClick={() => setPoi(p.id)}
          >
            <div style={{ display:"flex", alignItems:"center", gap:8, marginBottom:3 }}>
              {/* Drag handle */}
              <span style={{ cursor:"grab", color:"var(--text-muted)", fontSize:14, flexShrink:0, userSelect:"none" }}>⠿</span>
              <span style={{ width:9, height:9, borderRadius:"50%", background:p.color, flexShrink:0, display:"inline-block" }} />
              <span style={{ fontSize:13, fontWeight:500, color: poi === p.id ? p.color : "var(--text-primary)" }}>{p.label}</span>
              <span style={{ fontSize:9, letterSpacing:"1px", padding:"2px 7px", borderRadius:99, background:`${p.color}22`, color:p.color, textTransform:"uppercase" }}>{p.tag}</span>
              <span style={{ marginLeft:"auto", fontSize:9, letterSpacing:"1px", padding:"2px 7px", borderRadius:99, background:"var(--border)", color:"var(--text-secondary)", textTransform:"uppercase" }}>{p.prob}</span>
            </div>
            <div style={{ fontSize:11, color:"var(--text-secondary)", paddingLeft:32 }}>{p.desc}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
