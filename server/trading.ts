import { storage } from "./storage";
import { generateTradeSignals } from "./ai";
import { getPairPrice } from "./prices";
import type { Strategy } from "@shared/schema";

const activeIntervals = new Map<number, NodeJS.Timeout>();
const lastExecutionTime = new Map<number, number>();
const MIN_EXECUTE_INTERVAL_MS = 30_000;

export async function executeStrategyTrades(strategy: Strategy): Promise<number> {
  const lastExec = lastExecutionTime.get(strategy.id) ?? 0;
  const elapsed = Date.now() - lastExec;
  if (elapsed < MIN_EXECUTE_INTERVAL_MS) {
    throw new Error(`Please wait ${Math.ceil((MIN_EXECUTE_INTERVAL_MS - elapsed) / 1000)} seconds before executing again`);
  }
  lastExecutionTime.set(strategy.id, Date.now());
  if (!strategy.pair) {
    throw new Error("Strategy must have a trading pair configured");
  }

  const existingTrades = await storage.getTrades(strategy.userId, {
    strategyId: strategy.id,
  });

  const signals = await generateTradeSignals(
    {
      name: strategy.name,
      type: strategy.type,
      pair: strategy.pair,
      positionSize: strategy.positionSize,
      stopLoss: strategy.stopLoss,
      takeProfit: strategy.takeProfit,
      prompt: strategy.prompt,
    },
    existingTrades.length
  );

  const livePrice = await getPairPrice(strategy.pair);

  let tradesCreated = 0;

  for (const signal of signals) {
    const entryPrice = livePrice
      ? livePrice * (1 + (Math.random() - 0.5) * 0.006)
      : signal.price;

    const slippage = (Math.random() - 0.45) * 0.008;
    const exitPrice = entryPrice * (1 + slippage);
    const pnl = signal.action === "buy"
      ? (exitPrice - entryPrice) * signal.size / entryPrice
      : (entryPrice - exitPrice) * signal.size / entryPrice;

    const txSig = generateTxSignature();

    await storage.createTrade({
      userId: strategy.userId,
      strategyId: strategy.id,
      pair: signal.pair || strategy.pair,
      side: signal.action,
      price: Math.round(entryPrice * 100) / 100,
      size: signal.size,
      pnl: Math.round(pnl * 100) / 100,
      txSignature: txSig,
    });

    tradesCreated++;
  }

  return tradesCreated;
}

export function startStrategyMonitor(strategyId: number, userId: number): void {
  if (activeIntervals.has(strategyId)) return;

  const interval = setInterval(async () => {
    try {
      const strategy = await storage.getStrategy(strategyId, userId);
      if (!strategy || strategy.status !== "active") {
        stopStrategyMonitor(strategyId);
        return;
      }

      await executeStrategyTrades(strategy);
      console.log(`[Trading] Generated trades for strategy ${strategyId}`);
    } catch (error) {
      console.error(`[Trading] Error generating trades for strategy ${strategyId}:`, error);
    }
  }, 5 * 60 * 1000);

  activeIntervals.set(strategyId, interval);
  console.log(`[Trading] Started monitor for strategy ${strategyId}`);
}

export function stopStrategyMonitor(strategyId: number): void {
  const interval = activeIntervals.get(strategyId);
  if (interval) {
    clearInterval(interval);
    activeIntervals.delete(strategyId);
    console.log(`[Trading] Stopped monitor for strategy ${strategyId}`);
  }
}

function generateTxSignature(): string {
  const chars = "123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz";
  let result = "";
  for (let i = 0; i < 88; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
}

export async function getEquityCurve(
  userId: number,
  period?: string
): Promise<{ date: string; equity: number; pnl: number }[]> {
  const allTrades = await storage.getTrades(userId);

  if (allTrades.length === 0) return [];

  const sorted = [...allTrades].sort(
    (a, b) => new Date(a.executedAt).getTime() - new Date(b.executedAt).getTime()
  );

  let now = Date.now();
  let cutoff = 0;
  switch (period) {
    case "1D": cutoff = now - 24 * 60 * 60 * 1000; break;
    case "1W": cutoff = now - 7 * 24 * 60 * 60 * 1000; break;
    case "1M": cutoff = now - 30 * 24 * 60 * 60 * 1000; break;
    case "3M": cutoff = now - 90 * 24 * 60 * 60 * 1000; break;
    case "1Y": cutoff = now - 365 * 24 * 60 * 60 * 1000; break;
    default: cutoff = 0;
  }

  const filtered = cutoff > 0
    ? sorted.filter(t => new Date(t.executedAt).getTime() >= cutoff)
    : sorted;

  if (filtered.length === 0) return [];

  const dailyMap = new Map<string, number>();
  for (const trade of filtered) {
    const day = new Date(trade.executedAt).toISOString().split("T")[0];
    dailyMap.set(day, (dailyMap.get(day) ?? 0) + (trade.pnl ?? 0));
  }

  let cumulative = 0;
  const curve: { date: string; equity: number; pnl: number }[] = [];
  const sortedDays = Array.from(dailyMap.entries()).sort((a, b) => a[0].localeCompare(b[0]));

  for (const [date, dailyPnl] of sortedDays) {
    cumulative += dailyPnl;
    curve.push({
      date,
      equity: Math.round(cumulative * 100) / 100,
      pnl: Math.round(dailyPnl * 100) / 100,
    });
  }

  return curve;
}

export async function getPnlDistribution(
  userId: number
): Promise<{ range: string; count: number; total: number }[]> {
  const allTrades = await storage.getTrades(userId);
  if (allTrades.length === 0) return [];

  const buckets = [
    { range: "< -$100", min: -Infinity, max: -100 },
    { range: "-$100 to -$50", min: -100, max: -50 },
    { range: "-$50 to -$20", min: -50, max: -20 },
    { range: "-$20 to $0", min: -20, max: 0 },
    { range: "$0 to $20", min: 0, max: 20 },
    { range: "$20 to $50", min: 20, max: 50 },
    { range: "$50 to $100", min: 50, max: 100 },
    { range: "> $100", min: 100, max: Infinity },
  ];

  return buckets.map(bucket => {
    const matching = allTrades.filter(t => {
      const pnl = t.pnl ?? 0;
      return pnl >= bucket.min && pnl < bucket.max;
    });
    return {
      range: bucket.range,
      count: matching.length,
      total: Math.round(matching.reduce((s, t) => s + (t.pnl ?? 0), 0) * 100) / 100,
    };
  });
}
