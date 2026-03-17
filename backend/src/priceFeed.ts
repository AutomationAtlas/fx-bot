/**
 * OANDA price feed.
 *
 * Polls /v3/accounts/{accountId}/pricing?instruments=... every POLL_INTERVAL_MS.
 * Stores bid/ask/mid for each instrument. strategy.ts fetches candles directly
 * from OANDA on its own schedule.
 */

import { config } from "./config/env.js";
import { liveConfig } from "./config/configStore.js";
import { logger } from "./logger.js";

// ─── Instrument list ──────────────────────────────────────────────────────────

export const INSTRUMENTS = [
  "EUR_USD",
  "GBP_USD",
  "USD_JPY",
  "AUD_USD",
  "USD_CAD",
] as const;

export type Instrument = typeof INSTRUMENTS[number];

export interface PriceData {
  bid: number;
  ask: number;
  mid: number;
  spread: number;    // ask - bid in pips
  timestamp: string;
  tradeable: boolean;
}

// ─── In-memory price store ────────────────────────────────────────────────────

const priceCache = new Map<string, PriceData>();

// ─── OANDA API helpers ────────────────────────────────────────────────────────

function oandaHeaders(): Record<string, string> {
  return {
    Authorization: `Bearer ${config.oandaApiKey}`,
    "Content-Type": "application/json",
  };
}

interface OandaPrice {
  instrument: string;
  bids: { price: string }[];
  asks: { price: string }[];
  status: string;
  tradeable: boolean;
  time: string;
}

interface OandaPricingResponse {
  prices: OandaPrice[];
}

// ─── Poll cycle ───────────────────────────────────────────────────────────────

async function pollPrices(): Promise<void> {
  if (!config.oandaApiKey) return; // no key yet — skip silently

  const instruments = INSTRUMENTS.join(",");
  const url = `${config.oandaApiBase}/accounts/${config.oandaAccountId}/pricing?instruments=${instruments}`;

  try {
    const res = await fetch(url, { headers: oandaHeaders() });
    if (!res.ok) {
      logger.warn("price_feed", { msg: `OANDA pricing HTTP ${res.status}`, url });
      return;
    }

    const body = (await res.json()) as OandaPricingResponse;
    for (const p of body.prices) {
      const bid = parseFloat(p.bids[0]?.price ?? "0");
      const ask = parseFloat(p.asks[0]?.price ?? "0");
      const mid = (bid + ask) / 2;

      // Spread in pips: for JPY pairs, 1 pip = 0.01; for others, 1 pip = 0.0001
      const pipSize = p.instrument.includes("JPY") ? 0.01 : 0.0001;
      const spread  = (ask - bid) / pipSize;

      priceCache.set(p.instrument, {
        bid,
        ask,
        mid,
        spread: Math.round(spread * 10) / 10,
        timestamp: p.time,
        tradeable: p.tradeable,
      });
    }
  } catch (err) {
    logger.error("price_feed", { msg: "Failed to poll OANDA prices", err: String(err) });
  }
}

// ─── Candle fetching (used by strategy.ts) ────────────────────────────────────

export interface Candle {
  time: string;
  open: number;
  high: number;
  low: number;
  close: number;
  complete: boolean;
}

interface OandaCandleResponse {
  instrument: string;
  granularity: string;
  candles: {
    time: string;
    mid: { o: string; h: string; l: string; c: string };
    complete: boolean;
  }[];
}

/**
 * Fetch the last `count` M15 candles for an instrument from OANDA.
 * Returns only complete candles (discards the still-forming candle).
 */
export async function fetchCandles(instrument: string, count: number): Promise<Candle[]> {
  if (!config.oandaApiKey) return [];

  const url =
    `${config.oandaApiBase}/instruments/${instrument}/candles` +
    `?granularity=${liveConfig.strategyTimeframe}&count=${count + 1}&price=M`;

  try {
    const res = await fetch(url, { headers: oandaHeaders() });
    if (!res.ok) {
      logger.warn("price_feed", { msg: `OANDA candles HTTP ${res.status}`, instrument });
      return [];
    }

    const body = (await res.json()) as OandaCandleResponse;
    return body.candles
      .filter((c) => c.complete)  // discard the forming candle
      .map((c) => ({
        time:     c.time,
        open:     parseFloat(c.mid.o),
        high:     parseFloat(c.mid.h),
        low:      parseFloat(c.mid.l),
        close:    parseFloat(c.mid.c),
        complete: c.complete,
      }));
  } catch (err) {
    logger.error("price_feed", { msg: "Failed to fetch candles", instrument, err: String(err) });
    return [];
  }
}

// ─── Public API ───────────────────────────────────────────────────────────────

export function getPrice(instrument: string): number | undefined {
  return priceCache.get(instrument)?.mid;
}

export function getPriceData(instrument: string): PriceData | undefined {
  return priceCache.get(instrument);
}

export function getAllPrices(): Record<string, number> {
  const out: Record<string, number> = {};
  for (const [sym, data] of priceCache) {
    out[sym] = data.mid;
  }
  return out;
}

export function getAllPriceData(): Record<string, PriceData> {
  const out: Record<string, PriceData> = {};
  for (const [sym, data] of priceCache) {
    out[sym] = data;
  }
  return out;
}

export function getRegisteredSymbols(): string[] {
  return [...INSTRUMENTS];
}

// ─── Init ─────────────────────────────────────────────────────────────────────

export function initPriceFeed(): void {
  pollPrices(); // fire immediately
  setInterval(pollPrices, liveConfig.pricePollIntervalMs);
  logger.info("price_feed", {
    msg: `Price feed initialised — polling every ${liveConfig.pricePollIntervalMs}ms`,
    instruments: INSTRUMENTS.join(", "),
  });
}

/** No-op tick kept for broadcaster.ts compatibility */
export function tick(): void {}
