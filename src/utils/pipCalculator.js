import { PIP_INFO } from "../constants";

/**
 * Calculate lot size based on account, risk, and SL distance.
 * @param {string} pair - Trading pair (e.g. "EURUSD")
 * @param {number} acctSize - Account balance in USD
 * @param {number} riskPct - Risk percentage (e.g. 0.5 for 0.5%)
 * @param {number} slPips - Stop loss distance in pips
 * @returns {{ lotSize: number, riskAmt: number, pipValue: number, pipLabel: string }}
 */
export function calcLotSize(pair, acctSize, riskPct, slPips) {
  const info = PIP_INFO[pair] || { pipValuePerLot: 10, label: "$10/pip/lot" };
  const riskAmt = (acctSize * riskPct) / 100;
  const pipValue = info.pipValuePerLot;

  if (!slPips || slPips <= 0) {
    return { lotSize: 0, riskAmt, pipValue, pipLabel: info.label };
  }

  const lotSize = +(riskAmt / (slPips * pipValue)).toFixed(2);
  return { lotSize, riskAmt, pipValue, pipLabel: info.label };
}
