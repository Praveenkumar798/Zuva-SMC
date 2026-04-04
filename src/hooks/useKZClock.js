import { useState, useEffect, useRef } from "react";
import { KILL_ZONES } from "../constants";

function getIST() {
  // IST = UTC+5:30
  const now = new Date();
  const utc = now.getTime() + now.getTimezoneOffset() * 60000;
  return new Date(utc + 5.5 * 3600000);
}

function toMinutes(hhmm) {
  const [h, m] = hhmm.split(":").map(Number);
  return h * 60 + m;
}

function fmtCountdown(seconds) {
  if (seconds <= 0) return "00:00";
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = seconds % 60;
  if (h > 0) return `${h}h ${String(m).padStart(2, "0")}m`;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

export function useKZClock() {
  const [state, setState] = useState({ time: "", activeKZ: null, nextKZ: null, countdown: "", ist: null });
  const prevActiveRef = useRef(null);

  useEffect(() => {
    function tick() {
      const ist = getIST();
      const nowMin = ist.getHours() * 60 + ist.getMinutes();
      const nowSec = ist.getSeconds();
      const totalSec = nowMin * 60 + nowSec;

      const time = ist.toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: true });

      let activeKZ = null;
      let nextKZ = null;
      let countdown = "";

      for (const kz of KILL_ZONES) {
        const startMin = toMinutes(kz.start);
        const endMin = toMinutes(kz.end);
        if (nowMin >= startMin && nowMin < endMin) {
          activeKZ = kz;
          const endSec = endMin * 60;
          countdown = fmtCountdown(endSec - totalSec);
          break;
        }
      }

      if (!activeKZ) {
        // Find next KZ
        let minDiff = Infinity;
        for (const kz of KILL_ZONES) {
          const startSec = toMinutes(kz.start) * 60;
          let diff = startSec - totalSec;
          if (diff < 0) diff += 24 * 3600; // wrap to next day
          if (diff < minDiff) {
            minDiff = diff;
            nextKZ = kz;
          }
        }
        countdown = fmtCountdown(minDiff);
      }

      // Detect KZ transition
      const prevActive = prevActiveRef.current;
      let transition = null;
      if (activeKZ && !prevActive) transition = "start";
      else if (!activeKZ && prevActive) transition = "end";
      prevActiveRef.current = activeKZ;

      setState({ time, activeKZ, nextKZ, countdown, ist, transition });
    }

    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, []);

  return state;
}
