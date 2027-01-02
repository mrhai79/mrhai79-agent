import { decide, parseSnapshot, type Decision, type Snapshot } from "./racer.js";
import { renderDecision } from "./report.js";
import { record } from "./journal.js";

function invalid(reason: string): string {
  const d: Decision = {
    action: "flat",
    size: 0,
    stop: null,
    take: null,
    reason
  };

  return renderDecision(null, d);
}

export async function run(text: string): Promise<string> {
  let s: Snapshot;

  try {
    s = parseSnapshot(text);

    if (!Array.isArray(s.candles)) {
      throw new Error("Invalid candles");
    }
  } catch {
    return invalid("Expected a JSON market snapshot with candles or closes.");
  }

  if (s.candles.some((c, i) =>
    !c ||
    ![c.t, c.o, c.h, c.l, c.c, c.v].every(Number.isFinite) ||
    Math.min(c.o, c.h, c.l, c.c) <= 0 ||
    c.h < Math.max(c.o, c.c) ||
    c.l > Math.min(c.o, c.c) ||
    c.v < 0 ||
    (i > 0 && c.t <= s.candles[i - 1].t)
  )) {
    return invalid("Invalid OHLCV or non-increasing candle timestamps.");
  }

  if (s.funding !== undefined && !Number.isFinite(s.funding)) {
    return invalid("Funding must be a finite number when supplied.");
  }

  const d = await decide(s);
  await record(s, d);

  return renderDecision(s, d);
}
