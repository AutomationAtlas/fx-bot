import dotenv from "dotenv";

dotenv.config();

export const config = {
  port:         parseInt(process.env.PORT ?? "8081", 10),
  nodeEnv:      process.env.NODE_ENV ?? "development",
  paperTrading: process.env.PAPER_TRADING !== "false", // default true
  paperBalance: parseFloat(process.env.PAPER_BALANCE ?? "10000"), // USD

  // OANDA practice API
  oandaApiKey:   process.env.OANDA_API_KEY ?? "",
  oandaAccountId: process.env.OANDA_ACCOUNT_ID ?? "101-001-38822359-001",
  oandaApiBase:   process.env.OANDA_API_BASE ?? "https://api-fxpractice.oanda.com/v3",

  // Strategy
  strategyEnabled:          process.env.STRATEGY_ENABLED !== "false",   // default true
  strategySizeUsd:          parseFloat(process.env.STRATEGY_SIZE_USD    ?? "500"),
  strategyLookback:         parseInt(process.env.STRATEGY_LOOKBACK      ?? "20",  10), // candles
  strategyConsecutiveTicks: parseInt(process.env.STRATEGY_CONSECUTIVE_TICKS ?? "1", 10),

  // Tiered exits (FX-appropriate)
  riskSlPct:       parseFloat(process.env.RISK_SL_PCT        ?? "0.004"), // 0.4%
  riskTp1Pct:      parseFloat(process.env.RISK_TP1_PCT       ?? "0.005"), // 0.5%
  riskTp1Qty:      parseFloat(process.env.RISK_TP1_QTY       ?? "0.50"),  // sell 50%
  riskTp1SlOffset: parseFloat(process.env.RISK_TP1_SL_OFFSET ?? "0.002"), // move SL to -0.2% after TP1
  riskTp2Pct:      parseFloat(process.env.RISK_TP2_PCT       ?? "0.010"), // 1.0%
  riskTp2Qty:      parseFloat(process.env.RISK_TP2_QTY       ?? "0.50"),  // sell 50% of remaining
  riskTrailPct:    parseFloat(process.env.RISK_TRAIL_PCT      ?? "0.003"), // 0.3% trailing stop
  riskHardStopPct: parseFloat(process.env.RISK_HARD_STOP_PCT  ?? "0.008"), // 0.8% gap stop
} as const;
