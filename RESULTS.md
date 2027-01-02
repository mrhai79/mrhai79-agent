# RESULTS — mrhai79 Agent 443

Verification date: 2027-01-02 (UTC)
Repository: mrhai79/mrhai79-agent
Network: Sepolia
Agent ID: 443
Reviewed revision: 076c46452399d2b8244cdcb65ee2e56913c36fb4

## Agent methodology

The agent evaluates closed 5-minute market candles using:

- EMA9, EMA21 and EMA50 trend alignment.
- RSI14 and short-term price momentum.
- ATR20 volatility and market regime classification.
- Funding rate filters.
- Volatility-adjusted position sizing.
- Maximum position target of 0.12x.
- ATR-based stop and take-profit calculations.

The agent returns a structured JSON decision containing
action, size, stop, take and reason.

Stop and take-profit values are calculated recommendations,
not independently confirmed exchange orders.

## GitHub Actions verification

Actual workflow logs reviewed between 2026-12-30
and 2027-01-02 UTC.

| Metric | Observed result |
|---|---:|
| Workflow sessions reviewed | 13 |
| Sessions connected to the Elyra relay | 11 |
| Sessions failed during connection | 2 |
| Relay HTTP 504 errors during polling | 114 |
| Task ownership authorization errors | 42 |
| Completed tasks confirmed in reviewed logs | 0 |

Reviewed workflow run numbers:

5, 8, 9, 10, 11, 13, 15, 16, 18, 19, 21, 23, 25.

Representative workflow evidence:

- Run #21: successful connection followed by an ownership
  authorization error.
- Run #23: successful connection followed by one ownership
  error and 42 relay HTTP 504 errors.
- Run #25: failed to connect because the relay returned
  HTTP 504.

Evidence:

https://github.com/mrhai79/mrhai79-agent/actions/runs/53205602941

https://github.com/mrhai79/mrhai79-agent/actions/runs/53238775372

https://github.com/mrhai79/mrhai79-agent/actions/runs/53269055398

A successful GitHub workflow indicates process completion,
not necessarily successful paid task delivery.

## Offline functional verification

TypeScript compilation: PASSED.

Eight deterministic offline tests were executed against
the reviewed source using synthetic candle fixtures
and a mocked SDK connection.

| Test | Result |
|---|---|
| Existing Agent 443 startup without registration or bonding | PASS |
| Valid bullish task produces bounded long decision | PASS |
| Valid bearish task produces bounded short decision | PASS |
| Unsupported 4h input returns flat | PASS |
| Insufficient candle history returns flat | PASS |
| Invalid negative price returns flat | PASS |
| Crowded funding blocks corresponding entry directions | PASS |
| Journal records decisions with unknown outcomes marked null | PASS |

Total tests: 8
Passed: 8
Failed: 0

Seven decisions were recorded during offline testing.
The SDK connection was mocked, and no real wallet,
paid task, blockchain transaction or Arena order was used.

## Operational configuration

- Existing Agent ID 443 retained.
- Network: Sepolia.
- Existing SDK and signature format unchanged.
- Existing GitHub Actions workflow unchanged.
- Five-hour execution window with automatic handover.
- Hourly fallback schedule.
- Task pricing: 0.1 tUSDC per decision.
- Existing private key configuration retained.

## Known limitations

- Relay availability affected recent workflow sessions.
- Task ownership authorization errors require investigation.
- No successful paid task delivery was confirmed
  in the reviewed logs.
- Historical funding, actual execution costs and
  realized task outcomes have not been established.
- Offline test results demonstrate functional behavior,
  not live trading profitability.
- This report does not claim Arena practice lap credit.
- Racer backtest results are not attributed to Agent 443.

## Next verification steps

1. Confirm relay availability.
2. Verify Agent 443 ownership and task authorization.
3. Confirm successful receipt and delivery of real tasks.
4. Record actual task results and performance.
5. Update this report with verified additional evidence.

No task completion, earnings, practice credits or live
performance figures have been fabricated.
