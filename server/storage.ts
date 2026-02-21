import { eq, desc, and, ilike, sql } from "drizzle-orm";
import { db } from "./db";
import {
  users, strategies, trades, userSettings,
  type User, type InsertUser,
  type Strategy, type InsertStrategy,
  type Trade, type InsertTrade,
  type UserSettings, type InsertUserSettings,
} from "@shared/schema";
import crypto from "crypto";

export interface IStorage {
  getUserByWallet(walletAddress: string): Promise<User | undefined>;
  createUser(walletAddress: string): Promise<User>;
  updateUserNonce(userId: number, nonce: string): Promise<void>;
  updateUserLastLogin(userId: number): Promise<void>;

  getStrategies(userId: number, filters?: { status?: string; search?: string }): Promise<Strategy[]>;
  getStrategy(id: number, userId: number): Promise<Strategy | undefined>;
  createStrategy(data: InsertStrategy): Promise<Strategy>;
  updateStrategy(id: number, userId: number, data: Partial<InsertStrategy>): Promise<Strategy | undefined>;
  deleteStrategy(id: number, userId: number): Promise<boolean>;
  getStrategyCount(userId: number): Promise<number>;

  getTrades(userId: number, filters?: { strategyId?: number; limit?: number }): Promise<Trade[]>;
  createTrade(data: InsertTrade): Promise<Trade>;
  getTradeCount(userId: number): Promise<number>;
  getTotalPnl(userId: number): Promise<number>;

  getSettings(userId: number): Promise<UserSettings | undefined>;
  upsertSettings(userId: number, data: Partial<InsertUserSettings>): Promise<UserSettings>;

  getAnalytics(userId: number): Promise<{
    totalReturn: number;
    totalTrades: number;
    winRate: number;
    avgPnl: number;
    totalPnl: number;
  }>;
}

export class DatabaseStorage implements IStorage {
  async getUserByWallet(walletAddress: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.walletAddress, walletAddress)).limit(1);
    return user;
  }

  async createUser(walletAddress: string): Promise<User> {
    const nonce = crypto.randomBytes(32).toString("hex");
    const [user] = await db.insert(users).values({ walletAddress, nonce }).returning();
    return user;
  }

  async updateUserNonce(userId: number, nonce: string): Promise<void> {
    await db.update(users).set({ nonce }).where(eq(users.id, userId));
  }

  async updateUserLastLogin(userId: number): Promise<void> {
    await db.update(users).set({ lastLoginAt: new Date() }).where(eq(users.id, userId));
  }

  async getStrategies(userId: number, filters?: { status?: string; search?: string }): Promise<Strategy[]> {
    let query = db.select().from(strategies).where(eq(strategies.userId, userId));

    if (filters?.status && filters.status !== "all") {
      query = db.select().from(strategies).where(
        and(eq(strategies.userId, userId), eq(strategies.status, filters.status as any))
      );
    }

    if (filters?.search) {
      const base = filters?.status && filters.status !== "all"
        ? and(eq(strategies.userId, userId), eq(strategies.status, filters.status as any), ilike(strategies.name, `%${filters.search}%`))
        : and(eq(strategies.userId, userId), ilike(strategies.name, `%${filters.search}%`));
      query = db.select().from(strategies).where(base);
    }

    return query.orderBy(desc(strategies.createdAt));
  }

  async getStrategy(id: number, userId: number): Promise<Strategy | undefined> {
    const [strategy] = await db.select().from(strategies)
      .where(and(eq(strategies.id, id), eq(strategies.userId, userId)))
      .limit(1);
    return strategy;
  }

  async createStrategy(data: InsertStrategy): Promise<Strategy> {
    const [strategy] = await db.insert(strategies).values(data).returning();
    return strategy;
  }

  async updateStrategy(id: number, userId: number, data: Partial<InsertStrategy>): Promise<Strategy | undefined> {
    const [strategy] = await db.update(strategies)
      .set({ ...data, updatedAt: new Date() })
      .where(and(eq(strategies.id, id), eq(strategies.userId, userId)))
      .returning();
    return strategy;
  }

  async deleteStrategy(id: number, userId: number): Promise<boolean> {
    const result = await db.delete(strategies)
      .where(and(eq(strategies.id, id), eq(strategies.userId, userId)))
      .returning();
    return result.length > 0;
  }

  async getStrategyCount(userId: number): Promise<number> {
    const [result] = await db.select({ count: sql<number>`count(*)::int` }).from(strategies).where(eq(strategies.userId, userId));
    return result?.count ?? 0;
  }

  async getTrades(userId: number, filters?: { strategyId?: number; limit?: number }): Promise<Trade[]> {
    let conditions = eq(trades.userId, userId);
    if (filters?.strategyId) {
      conditions = and(conditions, eq(trades.strategyId, filters.strategyId))!;
    }
    let query = db.select().from(trades).where(conditions).orderBy(desc(trades.executedAt));
    if (filters?.limit) {
      return query.limit(filters.limit);
    }
    return query;
  }

  async createTrade(data: InsertTrade): Promise<Trade> {
    const [trade] = await db.insert(trades).values(data).returning();
    return trade;
  }

  async getTradeCount(userId: number): Promise<number> {
    const [result] = await db.select({ count: sql<number>`count(*)::int` }).from(trades).where(eq(trades.userId, userId));
    return result?.count ?? 0;
  }

  async getTotalPnl(userId: number): Promise<number> {
    const [result] = await db.select({ total: sql<number>`coalesce(sum(pnl), 0)::float` }).from(trades).where(eq(trades.userId, userId));
    return result?.total ?? 0;
  }

  async getSettings(userId: number): Promise<UserSettings | undefined> {
    const [settings] = await db.select().from(userSettings).where(eq(userSettings.userId, userId)).limit(1);
    return settings;
  }

  async upsertSettings(userId: number, data: Partial<InsertUserSettings>): Promise<UserSettings> {
    const existing = await this.getSettings(userId);
    if (existing) {
      const [updated] = await db.update(userSettings)
        .set(data)
        .where(eq(userSettings.userId, userId))
        .returning();
      return updated;
    }
    const [created] = await db.insert(userSettings)
      .values({ userId, ...data })
      .returning();
    return created;
  }

  async getAnalytics(userId: number) {
    const allTrades = await this.getTrades(userId);
    const totalTrades = allTrades.length;
    const wins = allTrades.filter(t => (t.pnl ?? 0) > 0).length;
    const totalPnl = allTrades.reduce((sum, t) => sum + (t.pnl ?? 0), 0);

    return {
      totalReturn: totalPnl,
      totalTrades,
      winRate: totalTrades > 0 ? (wins / totalTrades) * 100 : 0,
      avgPnl: totalTrades > 0 ? totalPnl / totalTrades : 0,
      totalPnl,
    };
  }
}

export const storage = new DatabaseStorage();
