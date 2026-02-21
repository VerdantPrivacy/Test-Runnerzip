import type { Express } from "express";
import { createServer, type Server } from "http";
import session from "express-session";
import pgSimple from "connect-pg-simple";
import { storage } from "./storage";
import { authMiddleware, getNonce, verifySignature } from "./auth";
import { insertStrategySchema, updateStrategySchema, updateUserSettingsSchema } from "@shared/schema";
import { analyzeStrategy } from "./ai";
import { executeStrategyTrades, startStrategyMonitor, stopStrategyMonitor, getEquityCurve, getPnlDistribution } from "./trading";
import { getAllSupportedPrices, getPairPrice, getSupportedTokens } from "./prices";
import { registerChatRoutes } from "./replit_integrations/chat";

const PgSession = pgSimple(session);

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  app.use(
    session({
      store: new PgSession({
        conString: process.env.DATABASE_URL,
        createTableIfMissing: true,
      }),
      secret: (() => {
        const secret = process.env.SESSION_SECRET;
        if (!secret && process.env.NODE_ENV === "production") {
          throw new Error("SESSION_SECRET must be set in production");
        }
        return secret || "stratify-dev-secret-change-me";
      })(),
      resave: false,
      saveUninitialized: false,
      cookie: {
        secure: process.env.NODE_ENV === "production",
        httpOnly: true,
        maxAge: 7 * 24 * 60 * 60 * 1000,
        sameSite: "lax",
      },
    })
  );

  app.post("/api/auth/nonce", async (req, res) => {
    try {
      const { walletAddress } = req.body;
      if (!walletAddress || typeof walletAddress !== "string") {
        return res.status(400).json({ message: "walletAddress is required" });
      }
      const result = await getNonce(walletAddress);
      return res.json(result);
    } catch (error: any) {
      return res.status(500).json({ message: error.message });
    }
  });

  app.post("/api/auth/verify", async (req, res) => {
    try {
      const { walletAddress, signature, nonce } = req.body;
      if (!walletAddress || !signature || !nonce) {
        return res.status(400).json({ message: "walletAddress, signature, and nonce are required" });
      }

      const result = await verifySignature(walletAddress, signature, nonce);
      if (!result.verified) {
        return res.status(401).json({ message: result.reason || "Invalid signature" });
      }

      const user = await storage.getUserByWallet(walletAddress);
      if (!user) {
        return res.status(401).json({ message: "User not found" });
      }

      req.session.userId = user.id;
      req.session.walletAddress = walletAddress;

      await new Promise<void>((resolve, reject) => {
        req.session.save((err) => {
          if (err) reject(err);
          else resolve();
        });
      });

      return res.json({
        user: {
          id: user.id,
          walletAddress: user.walletAddress,
          createdAt: user.createdAt,
        },
      });
    } catch (error: any) {
      return res.status(500).json({ message: error.message });
    }
  });

  app.post("/api/auth/disconnect", (req, res) => {
    req.session.destroy((err) => {
      if (err) {
        return res.status(500).json({ message: "Failed to disconnect" });
      }
      res.clearCookie("connect.sid");
      return res.json({ message: "Disconnected" });
    });
  });

  app.get("/api/auth/session", async (req, res) => {
    if (!req.session?.userId) {
      return res.json({ authenticated: false });
    }
    const user = await storage.getUserByWallet(req.session.walletAddress!);
    if (!user) {
      return res.json({ authenticated: false });
    }
    return res.json({
      authenticated: true,
      user: {
        id: user.id,
        walletAddress: user.walletAddress,
        createdAt: user.createdAt,
      },
    });
  });

  app.get("/api/strategies", authMiddleware, async (req, res) => {
    try {
      const user = (req as any).user;
      const { status, search } = req.query;
      const strats = await storage.getStrategies(user.id, {
        status: status as string,
        search: search as string,
      });
      return res.json(strats);
    } catch (error: any) {
      return res.status(500).json({ message: error.message });
    }
  });

  app.get("/api/strategies/:id", authMiddleware, async (req, res) => {
    try {
      const user = (req as any).user;
      const strategy = await storage.getStrategy(parseInt(req.params.id as string), user.id);
      if (!strategy) {
        return res.status(404).json({ message: "Strategy not found" });
      }
      return res.json(strategy);
    } catch (error: any) {
      return res.status(500).json({ message: error.message });
    }
  });

  app.post("/api/strategies", authMiddleware, async (req, res) => {
    try {
      const user = (req as any).user;
      const data = { ...req.body, userId: user.id };
      const strategy = await storage.createStrategy(data);
      return res.status(201).json(strategy);
    } catch (error: any) {
      return res.status(500).json({ message: error.message });
    }
  });

  app.patch("/api/strategies/:id", authMiddleware, async (req, res) => {
    try {
      const user = (req as any).user;
      const strategy = await storage.updateStrategy(parseInt(req.params.id as string), user.id, req.body);
      if (!strategy) {
        return res.status(404).json({ message: "Strategy not found" });
      }
      return res.json(strategy);
    } catch (error: any) {
      return res.status(500).json({ message: error.message });
    }
  });

  app.patch("/api/strategies/:id/status", authMiddleware, async (req, res) => {
    try {
      const user = (req as any).user;
      const { status } = req.body;
      if (!["active", "paused", "stopped", "backtest", "draft"].includes(status)) {
        return res.status(400).json({ message: "Invalid status" });
      }
      const strategy = await storage.updateStrategy(parseInt(req.params.id as string), user.id, { status });
      if (!strategy) {
        return res.status(404).json({ message: "Strategy not found" });
      }

      if (status === "active" && strategy.pair) {
        executeStrategyTrades(strategy).catch(err => {
          console.error(`[Trading] Initial trade execution failed for strategy ${strategy.id}:`, err);
        });
        startStrategyMonitor(strategy.id, user.id);
      } else if (status !== "active") {
        stopStrategyMonitor(strategy.id);
      }

      return res.json(strategy);
    } catch (error: any) {
      return res.status(500).json({ message: error.message });
    }
  });

  app.delete("/api/strategies/:id", authMiddleware, async (req, res) => {
    try {
      const user = (req as any).user;
      const deleted = await storage.deleteStrategy(parseInt(req.params.id as string), user.id);
      if (!deleted) {
        return res.status(404).json({ message: "Strategy not found" });
      }
      return res.json({ message: "Deleted" });
    } catch (error: any) {
      return res.status(500).json({ message: error.message });
    }
  });

  app.get("/api/trades", authMiddleware, async (req, res) => {
    try {
      const user = (req as any).user;
      const { strategyId, limit } = req.query;
      const tradeList = await storage.getTrades(user.id, {
        strategyId: strategyId ? parseInt(strategyId as string) : undefined,
        limit: limit ? parseInt(limit as string) : undefined,
      });
      return res.json(tradeList);
    } catch (error: any) {
      return res.status(500).json({ message: error.message });
    }
  });

  app.get("/api/analytics", authMiddleware, async (req, res) => {
    try {
      const user = (req as any).user;
      const analytics = await storage.getAnalytics(user.id);
      const strategyCount = await storage.getStrategyCount(user.id);
      const tradeCount = await storage.getTradeCount(user.id);
      return res.json({ ...analytics, strategyCount, tradeCount });
    } catch (error: any) {
      return res.status(500).json({ message: error.message });
    }
  });

  app.get("/api/portfolio", authMiddleware, async (req, res) => {
    try {
      const user = (req as any).user;
      const totalPnl = await storage.getTotalPnl(user.id);
      const strategyCount = await storage.getStrategyCount(user.id);
      const tradeCount = await storage.getTradeCount(user.id);
      const analytics = await storage.getAnalytics(user.id);
      return res.json({
        totalPnl,
        strategyCount,
        tradeCount,
        winRate: analytics.winRate,
      });
    } catch (error: any) {
      return res.status(500).json({ message: error.message });
    }
  });

  app.get("/api/settings", authMiddleware, async (req, res) => {
    try {
      const user = (req as any).user;
      let settings = await storage.getSettings(user.id);
      if (!settings) {
        settings = await storage.upsertSettings(user.id, {});
      }
      return res.json(settings);
    } catch (error: any) {
      return res.status(500).json({ message: error.message });
    }
  });

  app.patch("/api/settings", authMiddleware, async (req, res) => {
    try {
      const user = (req as any).user;
      const settings = await storage.upsertSettings(user.id, req.body);
      return res.json(settings);
    } catch (error: any) {
      return res.status(500).json({ message: error.message });
    }
  });

  app.post("/api/strategies/:id/analyze", authMiddleware, async (req, res) => {
    try {
      const user = (req as any).user;
      const strategy = await storage.getStrategy(parseInt(req.params.id as string), user.id);
      if (!strategy) {
        return res.status(404).json({ message: "Strategy not found" });
      }
      if (!strategy.prompt && !strategy.description) {
        return res.status(400).json({ message: "Strategy needs a prompt or description for AI analysis" });
      }
      const analysis = await analyzeStrategy(
        strategy.prompt || strategy.description || "",
        strategy.type,
        {
          pair: strategy.pair ?? undefined,
          positionSize: strategy.positionSize ?? undefined,
          stopLoss: strategy.stopLoss ?? undefined,
          takeProfit: strategy.takeProfit ?? undefined,
        }
      );
      return res.json(analysis);
    } catch (error: any) {
      console.error("AI analysis error:", error);
      return res.status(500).json({ message: error.message });
    }
  });

  app.post("/api/strategies/analyze-prompt", authMiddleware, async (req, res) => {
    try {
      const { prompt, type, pair, positionSize, stopLoss, takeProfit } = req.body;
      if (!prompt || typeof prompt !== "string") {
        return res.status(400).json({ message: "prompt is required" });
      }
      const analysis = await analyzeStrategy(prompt, type || "custom", {
        pair,
        positionSize: positionSize ? parseFloat(positionSize) : undefined,
        stopLoss: stopLoss ? parseFloat(stopLoss) : undefined,
        takeProfit: takeProfit ? parseFloat(takeProfit) : undefined,
      });
      return res.json(analysis);
    } catch (error: any) {
      console.error("AI prompt analysis error:", error);
      return res.status(500).json({ message: error.message });
    }
  });

  app.post("/api/strategies/:id/execute", authMiddleware, async (req, res) => {
    try {
      const user = (req as any).user;
      const strategy = await storage.getStrategy(parseInt(req.params.id as string), user.id);
      if (!strategy) {
        return res.status(404).json({ message: "Strategy not found" });
      }
      if (strategy.status !== "active") {
        return res.status(400).json({ message: "Strategy must be active to execute trades" });
      }
      if (!strategy.pair) {
        return res.status(400).json({ message: "Strategy must have a trading pair configured" });
      }
      const tradesCreated = await executeStrategyTrades(strategy);
      return res.json({ message: `Generated ${tradesCreated} trades`, tradesCreated });
    } catch (error: any) {
      console.error("Trade execution error:", error);
      return res.status(500).json({ message: error.message });
    }
  });

  app.get("/api/chart/equity", authMiddleware, async (req, res) => {
    try {
      const user = (req as any).user;
      const period = req.query.period as string;
      const curve = await getEquityCurve(user.id, period);
      return res.json(curve);
    } catch (error: any) {
      return res.status(500).json({ message: error.message });
    }
  });

  app.get("/api/chart/pnl-distribution", authMiddleware, async (req, res) => {
    try {
      const user = (req as any).user;
      const distribution = await getPnlDistribution(user.id);
      return res.json(distribution);
    } catch (error: any) {
      return res.status(500).json({ message: error.message });
    }
  });

  app.get("/api/prices", async (_req, res) => {
    try {
      const prices = await getAllSupportedPrices();
      return res.json(prices);
    } catch (error: any) {
      return res.status(500).json({ message: error.message });
    }
  });

  app.get("/api/prices/:pair", async (req, res) => {
    try {
      const price = await getPairPrice(req.params.pair);
      if (price === null) {
        return res.status(404).json({ message: "Price not found for this pair" });
      }
      return res.json({ pair: req.params.pair, price, timestamp: Date.now() });
    } catch (error: any) {
      return res.status(500).json({ message: error.message });
    }
  });

  app.get("/api/tokens", (_req, res) => {
    return res.json(getSupportedTokens());
  });

  registerChatRoutes(app);

  return httpServer;
}
