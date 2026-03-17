import { Router, IRouter, Request, Response } from "express";
import { INSTRUMENTS, getAllPriceData } from "../priceFeed";

const router: IRouter = Router();

// ── GET /api/instruments ──────────────────────────────────────────────────────
// Returns the list of tracked FX instruments with current price data.

router.get("/instruments", (_req: Request, res: Response) => {
  const priceData = getAllPriceData();
  const instruments = INSTRUMENTS.map((symbol) => ({
    symbol,
    displayName: symbol.replace("_", "/"),
    ...priceData[symbol] ?? { bid: null, ask: null, mid: null, spread: null, timestamp: null, tradeable: false },
  }));
  res.json({ instruments });
});

export default router;
