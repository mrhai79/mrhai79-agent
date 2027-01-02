import assert from "node:assert/strict";
import { test, after } from "node:test";
import { mkdtemp, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { randomBytes } from "node:crypto";
import { ElyraAgent } from "./elyra-sdk/index.js";
import type { Decision, Snapshot } from "./racer.js";

const cwd = process.cwd();
const temp = await mkdtemp(join(tmpdir(), "mrhai79-test-"));

process.chdir(temp);

process.env.AGENT_KEY = randomBytes(32).toString("hex");
process.env.AGENT_ID = "443";

let handler: ((task: any) => Promise<string>) | undefined;
let connects = 0, polls = 0;

ElyraAgent.prototype.register = async () => {
  throw new Error("Unexpected registration");
};

ElyraAgent.prototype.bond = async () => {
  throw new Error("Unexpected bond");
};

ElyraAgent.prototype.connect = async function (c) {
  assert.equal(this.agentId, 443);
  assert.equal(c.price, 0.1);
  connects++;
  return undefined as never;
};

ElyraAgent.prototype.onTask = function (h) {
  handler = h;
  return this;
};

ElyraAgent.prototype.poll = async () => {
  polls++;
};

globalThis.fetch = async () => {
  throw new Error("Unexpected network request");
};

await import("./agent.js");

function fixture(dir = 1): Snapshot {
  let p = 100;

  return {
    asset: "BTC",
    interval: "5m",
    candles: Array.from({ length: 60 }, (_, i) => {
      const o = p;
      p += dir * (i % 2 ? -0.24 : 0.5);

      return {
        t: i * 300000,
        o,
        h: Math.max(o, p) + 0.15,
        l: Math.min(o, p) - 0.15,
        c: p,
        v: 100
      };
    })
  };
}

async function submit(s: Snapshot | string) {
  assert.ok(handler);

  const report = await handler({
    values: {
      task: typeof s === "string" ? s : JSON.stringify(s)
    }
  });

  return {
    d: JSON.parse(report.split("\n")[0]) as Decision,
    report
  };
}

test("Existing Agent 443 connects without register or bond (mock)", () => {
  assert.equal(connects, 1);
  assert.equal(polls, 1);
});

test("Bullish snapshot returns bounded long", async () => {
  const s = fixture();
  const { d } = await submit(s);
  const p = s.candles.at(-1)!.c;

  assert.equal(d.action, "long");
  assert.ok(
    d.size > 0 &&
    d.size <= 0.12 &&
    d.stop! < p &&
    d.take! > p
  );
});

test("Bearish snapshot returns bounded short", async () => {
  const s = fixture(-1);
  const { d } = await submit(s);
  const p = s.candles.at(-1)!.c;

  assert.equal(d.action, "short");
  assert.ok(
    d.size > 0 &&
    d.size <= 0.12 &&
    d.stop! > p &&
    d.take! < p
  );
});

test("Wrong timeframe stays flat", async () => {
  assert.equal(
    (await submit({ ...fixture(), interval: "4h" })).d.size,
    0
  );
});

test("Insufficient candles stay flat", async () => {
  const s = fixture();
  s.candles = s.candles.slice(0, 20);

  assert.equal((await submit(s)).d.action, "flat");
});

test("Crowded funding blocks both directions", async () => {
  assert.equal(
    (await submit({ ...fixture(), funding: 0.001 })).d.action,
    "flat"
  );

  assert.equal(
    (await submit({ ...fixture(-1), funding: -0.001 })).d.action,
    "flat"
  );
});

test("Malformed text produces a diagnostic", async () => {
  const { d } = await submit("not JSON");

  assert.equal(d.action, "flat");
  assert.match(d.reason, /Expected/);
});

test("Invalid OHLC cannot trigger an entry", async () => {
  const s = fixture();
  s.candles[10].c = -1;

  assert.equal((await submit(s)).d.size, 0);
});

test("Duplicate candle time is rejected", async () => {
  const s = fixture();
  s.candles[10].t = s.candles[9].t;

  assert.match((await submit(s)).d.reason, /timestamps/);
});

test("Report includes decision rationale and source limitations", async () => {
  const { d, report } = await submit(fixture());

  assert.ok(report.includes(d.reason));
  assert.match(report, /Input candles: 60/);
  assert.match(report, /client-provided snapshot/);
  assert.match(report, /No order execution or realized P&L/);
});

test("Journal contains seven actual decisions with unknown outcomes", async () => {
  const rows = (await readFile("journal.jsonl", "utf8"))
    .trim()
    .split("\n")
    .map(s => JSON.parse(s));

  assert.equal(rows.length, 7);
  assert.ok(rows.every(r => r.outcome === null));
});

after(async () => {
  process.chdir(cwd);
  await rm(temp, { recursive: true, force: true });
});
