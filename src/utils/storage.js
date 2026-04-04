const STORAGE_KEY = "smc_trade_journal";

function read() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
  } catch { return []; }
}

function write(trades) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(trades));
}

/** Save a new trade plan and return its id */
export function saveTrade(plan) {
  const trades = read();
  const entry = {
    ...plan,
    id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
    savedAt: new Date().toISOString(),
    outcome: null, // "win" | "loss" | "be" | null
    pnl: null,
  };
  trades.unshift(entry);
  write(trades);
  return entry;
}

/** Get all saved trades (newest first) */
export function getTrades() {
  return read();
}

/** Update outcome for a specific trade */
export function updateTradeOutcome(id, outcome, pnl = null) {
  const trades = read();
  const idx = trades.findIndex(t => t.id === id);
  if (idx !== -1) {
    trades[idx].outcome = outcome;
    if (pnl !== null) trades[idx].pnl = pnl;
    write(trades);
  }
  return trades;
}

/** Delete a trade by id */
export function deleteTrade(id) {
  const trades = read().filter(t => t.id !== id);
  write(trades);
  return trades;
}

/** Get aggregate stats from journal */
export function getStats() {
  const trades = read();
  const completed = trades.filter(t => t.outcome);
  const wins = completed.filter(t => t.outcome === "win").length;
  const losses = completed.filter(t => t.outcome === "loss").length;
  const be = completed.filter(t => t.outcome === "be").length;
  const total = completed.length;
  const winRate = total > 0 ? Math.round((wins / total) * 100) : 0;

  // Best pair
  const pairMap = {};
  completed.forEach(t => {
    if (!pairMap[t.pair]) pairMap[t.pair] = { wins: 0, total: 0 };
    pairMap[t.pair].total++;
    if (t.outcome === "win") pairMap[t.pair].wins++;
  });
  const bestPair = Object.entries(pairMap).sort((a, b) => (b[1].wins / b[1].total) - (a[1].wins / a[1].total))[0];

  // Best KZ
  const kzMap = {};
  completed.forEach(t => {
    if (!t.kz) return;
    if (!kzMap[t.kz]) kzMap[t.kz] = { wins: 0, total: 0 };
    kzMap[t.kz].total++;
    if (t.outcome === "win") kzMap[t.kz].wins++;
  });
  const bestKZ = Object.entries(kzMap).sort((a, b) => (b[1].wins / b[1].total) - (a[1].wins / a[1].total))[0];

  // Streak
  let streak = 0, streakType = null;
  for (const t of completed) {
    if (!streakType) { streakType = t.outcome; streak = 1; }
    else if (t.outcome === streakType) streak++;
    else break;
  }

  // P&L progression
  let cumPnl = 0;
  const pnlCurve = completed.slice().reverse().map(t => {
    cumPnl += (t.pnl || 0);
    return { date: t.savedAt, pnl: cumPnl };
  });

  // Best POI
  const poiMap = {};
  completed.forEach(t => {
    if (!t.poi) return;
    if (!poiMap[t.poi]) poiMap[t.poi] = { wins: 0, total: 0 };
    poiMap[t.poi].total++;
    if (t.outcome === "win") poiMap[t.poi].wins++;
  });
  const bestPOI = Object.entries(poiMap).sort((a, b) => (b[1].wins / b[1].total) - (a[1].wins / a[1].total))[0];

  return {
    total: trades.length,
    completed: total,
    wins, losses, be,
    winRate,
    bestPair: bestPair ? { pair: bestPair[0], ...bestPair[1] } : null,
    bestKZ: bestKZ ? { kz: bestKZ[0], ...bestKZ[1] } : null,
    bestPOI: bestPOI ? { poi: bestPOI[0], ...bestPOI[1] } : null,
    streak, streakType,
    pnlCurve,
    pairMap, kzMap, poiMap,
  };
}
