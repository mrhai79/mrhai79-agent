import type { Snapshot, Decision } from "./racer.js";

export function renderDecision(
  s: Snapshot | null,
  d: Decision
): string {
  const last = s?.candles.at(-1);

  const number = (n: unknown) =>
    typeof n === "number" && Number.isFinite(n)
      ? String(n)
      : "not available";

  return [
    JSON.stringify(d),
    "",
    "## Market decision report",
    `Market: ${s?.asset ?? "unknown"} | Interval: ${s?.interval ?? "unknown"}`,
    `Input candles: ${s?.candles.length ?? 0} | Last close: ${number(last?.c)}`,
    `Funding (decimal): ${number(s?.funding)}`,
    `Decision: ${d.action.toUpperCase()} | Target size: ${d.size}x`,
    `Indicative stop: ${number(d.stop)} | Take: ${number(d.take)}`,
    `Rationale: ${d.reason}`,
    "Source: client-provided snapshot; not independently verified.",
    "No order execution or realized P&L is inferred from this report."
  ].join("\n");
}
