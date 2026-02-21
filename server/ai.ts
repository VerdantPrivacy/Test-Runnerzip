import Anthropic from "@anthropic-ai/sdk";
import { getAllSupportedPrices, getPairPrice } from "./prices";

const anthropic = new Anthropic({
  apiKey: process.env.AI_INTEGRATIONS_ANTHROPIC_API_KEY,
  baseURL: process.env.AI_INTEGRATIONS_ANTHROPIC_BASE_URL,
});

function safeParseJSON<T>(text: string): T | null {
  const cleaned = text
    .replace(/```json\s*/gi, "")
    .replace(/```\s*/g, "")
    .trim();

  try {
    return JSON.parse(cleaned) as T;
  } catch {
    const jsonMatch = cleaned.match(/[\[{][\s\S]*[\]}]/);
    if (jsonMatch) {
      try {
        return JSON.parse(jsonMatch[0]) as T;
      } catch {
        return null;
      }
    }
    return null;
  }
}

export interface StrategyAnalysis {
  summary: string;
  signals: TradeSignal[];
  riskAssessment: string;
  suggestedParams: {
    pair?: string;
    positionSize?: number;
    stopLoss?: number;
    takeProfit?: number;
    maxDrawdown?: number;
    executionVenue?: string;
  };
  confidence: number;
}

export interface TradeSignal {
  action: "buy" | "sell";
  pair: string;
  price: number;
  size: number;
  reason: string;
  confidence: number;
}

export async function analyzeStrategy(
  prompt: string,
  strategyType: string,
  params: {
    pair?: string;
    positionSize?: number;
    stopLoss?: number;
    takeProfit?: number;
  }
): Promise<StrategyAnalysis> {
  const livePrices = await getAllSupportedPrices();
  const priceLines = Object.entries(livePrices)
    .map(([token, data]) => `- ${token}: $${data.usd} (24h change: ${data.usd_24h_change?.toFixed(2) ?? "N/A"}%)`)
    .join("\n");

  const systemPrompt = `You are a quantitative trading strategy analyst for Solana DeFi. Analyze trading strategies described in natural language and provide structured analysis.

You must respond with valid JSON only, no markdown, no code blocks. The JSON must match this schema:
{
  "summary": "Brief analysis of the strategy's logic and viability",
  "signals": [
    {
      "action": "buy" or "sell",
      "pair": "TOKEN/USDC",
      "price": number (MUST use the exact live market prices provided below),
      "size": number (position size in USD),
      "reason": "Why this trade signal was generated",
      "confidence": number between 0 and 1
    }
  ],
  "riskAssessment": "Assessment of strategy risks",
  "suggestedParams": {
    "pair": "string or null",
    "positionSize": number or null,
    "stopLoss": number or null,
    "takeProfit": number or null,
    "maxDrawdown": number or null,
    "executionVenue": "string or null"
  },
  "confidence": number between 0 and 1
}

Generate 3-8 realistic trade signals based on the strategy description.

CRITICAL: Use these LIVE market prices from CoinGecko (fetched just now). Do NOT make up prices:
${priceLines}

Vary prices slightly around the live price (within ±0.5% for realistic order book simulation). Include a mix of buy and sell signals.`;

  const userMessage = `Analyze this ${strategyType} trading strategy:

Strategy Description: ${prompt}

Current Parameters:
- Trading Pair: ${params.pair || "Not specified"}
- Position Size: ${params.positionSize ? `$${params.positionSize}` : "Not specified"}
- Stop Loss: ${params.stopLoss ? `${params.stopLoss}%` : "Not specified"}
- Take Profit: ${params.takeProfit ? `${params.takeProfit}%` : "Not specified"}

Provide a thorough analysis with trade signals.`;

  const message = await anthropic.messages.create({
    model: "claude-sonnet-4-5",
    max_tokens: 8192,
    messages: [{ role: "user", content: userMessage }],
    system: systemPrompt,
  });

  const content = message.content[0];
  if (content.type !== "text") {
    throw new Error("Unexpected response type from AI");
  }

  const analysis = safeParseJSON<StrategyAnalysis>(content.text);
  if (!analysis) {
    throw new Error("Failed to parse strategy analysis. Please try again.");
  }

  return {
    summary: typeof analysis.summary === "string" ? analysis.summary : "Strategy analysis completed",
    signals: Array.isArray(analysis.signals) ? analysis.signals.filter(s =>
      s && typeof s.action === "string" && typeof s.pair === "string" &&
      typeof s.price === "number" && typeof s.size === "number"
    ).map(s => ({
      action: s.action === "sell" ? "sell" as const : "buy" as const,
      pair: s.pair,
      price: Number(s.price) || 0,
      size: Number(s.size) || 0,
      reason: typeof s.reason === "string" ? s.reason : "",
      confidence: Math.min(1, Math.max(0, Number(s.confidence) || 0.5)),
    })) : [],
    riskAssessment: typeof analysis.riskAssessment === "string" ? analysis.riskAssessment : "Risk assessment unavailable",
    suggestedParams: analysis.suggestedParams && typeof analysis.suggestedParams === "object" ? {
      pair: typeof analysis.suggestedParams.pair === "string" ? analysis.suggestedParams.pair : undefined,
      positionSize: typeof analysis.suggestedParams.positionSize === "number" ? analysis.suggestedParams.positionSize : undefined,
      stopLoss: typeof analysis.suggestedParams.stopLoss === "number" ? analysis.suggestedParams.stopLoss : undefined,
      takeProfit: typeof analysis.suggestedParams.takeProfit === "number" ? analysis.suggestedParams.takeProfit : undefined,
      maxDrawdown: typeof analysis.suggestedParams.maxDrawdown === "number" ? analysis.suggestedParams.maxDrawdown : undefined,
      executionVenue: typeof analysis.suggestedParams.executionVenue === "string" ? analysis.suggestedParams.executionVenue : undefined,
    } : {},
    confidence: Math.min(1, Math.max(0, Number(analysis.confidence) || 0.5)),
  };
}

export async function generateTradeSignals(
  strategy: {
    name: string;
    type: string;
    pair: string;
    positionSize?: number | null;
    stopLoss?: number | null;
    takeProfit?: number | null;
    prompt?: string | null;
  },
  existingTradeCount: number
): Promise<TradeSignal[]> {
  const livePrice = await getPairPrice(strategy.pair);
  const livePrices = await getAllSupportedPrices();
  const priceLines = Object.entries(livePrices)
    .map(([token, data]) => `- ${token}: $${data.usd}`)
    .join("\n");

  const systemPrompt = `You are a trade signal generator for a Solana DeFi trading bot. Generate realistic trade signals based on strategy parameters.

Respond with a JSON array of trade signals only, no markdown. Each signal:
{
  "action": "buy" or "sell",
  "pair": "${strategy.pair}",
  "price": number,
  "size": number,
  "reason": "string",
  "confidence": number 0-1
}

Generate 2-5 new trade signals. Make them realistic:
- Use the LIVE market price as the base price and vary within ±0.3%
- Include some winning and some losing trades
- Use realistic position sizes based on the strategy config
- Maintain logical consistency (buys before sells, etc.)

LIVE market prices from CoinGecko (use these, do NOT make up prices):
${priceLines}
${livePrice ? `\nCurrent price for ${strategy.pair}: $${livePrice}` : ""}`;

  const userMessage = `Generate trade signals for:
Strategy: ${strategy.name} (${strategy.type})
Pair: ${strategy.pair}
Position Size: $${strategy.positionSize || 1000}
Stop Loss: ${strategy.stopLoss || 5}%
Take Profit: ${strategy.takeProfit || 10}%
${strategy.prompt ? `Logic: ${strategy.prompt}` : ""}
Existing trades: ${existingTradeCount}`;

  const message = await anthropic.messages.create({
    model: "claude-haiku-4-5",
    max_tokens: 8192,
    messages: [{ role: "user", content: userMessage }],
    system: systemPrompt,
  });

  const content = message.content[0];
  if (content.type !== "text") {
    throw new Error("Unexpected response type");
  }

  const parsed = safeParseJSON<TradeSignal[] | { signals: TradeSignal[] }>(content.text);
  if (!parsed) {
    console.error("Failed to parse trade signals:", content.text.substring(0, 200));
    return [];
  }

  const signals = Array.isArray(parsed) ? parsed : (Array.isArray((parsed as any).signals) ? (parsed as any).signals : []);
  return signals.filter((s: any) =>
    s && typeof s.action === "string" && typeof s.price === "number" && typeof s.size === "number"
  ).map((s: any) => ({
    action: s.action === "sell" ? "sell" as const : "buy" as const,
    pair: typeof s.pair === "string" ? s.pair : strategy.pair,
    price: Number(s.price) || 0,
    size: Number(s.size) || 0,
    reason: typeof s.reason === "string" ? s.reason : "",
    confidence: Math.min(1, Math.max(0, Number(s.confidence) || 0.5)),
  }));
}
