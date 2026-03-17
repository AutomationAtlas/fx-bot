"use client";

import type { PriceData } from "@/lib/types";
import { fmtFxPrice } from "@/lib/utils";

const INSTRUMENTS = [
  { symbol: "EUR_USD", name: "Euro / US Dollar" },
  { symbol: "GBP_USD", name: "British Pound / US Dollar" },
  { symbol: "USD_JPY", name: "US Dollar / Japanese Yen" },
  { symbol: "AUD_USD", name: "Australian Dollar / US Dollar" },
  { symbol: "USD_CAD", name: "US Dollar / Canadian Dollar" },
];

interface Props {
  pricesData: Record<string, PriceData>;
}

export function InstrumentsPanel({ pricesData }: Props) {
  return (
    <div className="term-panel term-panel-accent p-5">
      <div className="term-head">
        <span className="term-section-label">Live Prices</span>
        <span className="font-term" style={{ fontSize: "0.6rem", color: "var(--text-4)" }}>
          OANDA PRACTICE · M15 BREAKOUT
        </span>
      </div>

      <div
        className="grid gap-2"
        style={{ gridTemplateColumns: "repeat(auto-fill, minmax(240px, 1fr))" }}
      >
        {INSTRUMENTS.map(({ symbol, name }) => {
          const data = pricesData[symbol];
          const maxSpreadPips = 3;
          const spreadPct     = data ? Math.min(data.spread / maxSpreadPips, 1) : 0;

          return (
            <div key={symbol} className="instr-row" style={{ gridTemplateColumns: "1fr auto" }}>
              <div>
                <div className="flex items-center gap-2 mb-0.5">
                  <span className="font-term" style={{ fontSize: "0.8rem", fontWeight: 700, color: "var(--text-1)" }}>
                    {symbol.replace("_", "/")}
                  </span>
                  {data?.tradeable === false && (
                    <span style={{ fontSize: "0.55rem", color: "var(--yellow)", fontFamily: "monospace" }}>
                      CLOSED
                    </span>
                  )}
                </div>
                <div className="font-ui" style={{ fontSize: "0.6rem", color: "var(--text-4)", marginBottom: "0.25rem" }}>
                  {name}
                </div>
                {data ? (
                  <>
                    <div className="flex gap-3">
                      <div>
                        <span className="term-section-label" style={{ fontSize: "0.5rem" }}>BID </span>
                        <span className="font-term" style={{ fontSize: "0.65rem", color: "var(--red)" }}>
                          {fmtFxPrice(data.bid, symbol)}
                        </span>
                      </div>
                      <div>
                        <span className="term-section-label" style={{ fontSize: "0.5rem" }}>ASK </span>
                        <span className="font-term" style={{ fontSize: "0.65rem", color: "var(--green)" }}>
                          {fmtFxPrice(data.ask, symbol)}
                        </span>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 mt-1">
                      <div className="spread-track" style={{ width: 60 }}>
                        <div className="spread-fill" style={{ width: `${spreadPct * 100}%` }} />
                      </div>
                      <span className="font-term" style={{ fontSize: "0.6rem", color: "var(--text-3)" }}>
                        {data.spread.toFixed(1)} pips
                      </span>
                    </div>
                  </>
                ) : (
                  <div className="font-term" style={{ fontSize: "0.65rem", color: "var(--text-4)" }}>
                    Waiting for prices…
                  </div>
                )}
              </div>

              {data && (
                <div style={{ textAlign: "right" }}>
                  <div className="font-term" style={{ fontSize: "0.9rem", fontWeight: 600, color: "var(--text-1)" }}>
                    {fmtFxPrice(data.mid, symbol)}
                  </div>
                  <div className="font-term" style={{ fontSize: "0.55rem", color: "var(--text-3)" }}>
                    MID
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
