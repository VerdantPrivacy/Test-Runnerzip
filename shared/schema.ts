import { pgTable, text, serial, integer, boolean, timestamp, jsonb, real, pgEnum } from "drizzle-orm/pg-core";
import { createInsertSchema, createSelectSchema } from "drizzle-zod";
import { z } from "zod";
import { relations } from "drizzle-orm";

export const strategyStatusEnum = pgEnum("strategy_status", ["active", "paused", "stopped", "backtest", "draft"]);
export const strategyTypeEnum = pgEnum("strategy_type", ["grid", "dca", "momentum", "meanrev", "arb", "custom"]);
export const tradeSideEnum = pgEnum("trade_side", ["buy", "sell"]);

export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  walletAddress: text("wallet_address").notNull().unique(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  lastLoginAt: timestamp("last_login_at"),
  nonce: text("nonce"),
});

export const strategies = pgTable("strategies", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  type: strategyTypeEnum("type").notNull(),
  status: strategyStatusEnum("status").notNull().default("draft"),
  description: text("description"),
  pair: text("pair"),
  positionSize: real("position_size"),
  maxDrawdown: real("max_drawdown"),
  stopLoss: real("stop_loss"),
  takeProfit: real("take_profit"),
  executionVenue: text("execution_venue"),
  prompt: text("prompt"),
  config: jsonb("config").$type<Record<string, any>>(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const trades = pgTable("trades", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  strategyId: integer("strategy_id").references(() => strategies.id, { onDelete: "set null" }),
  pair: text("pair").notNull(),
  side: tradeSideEnum("side").notNull(),
  price: real("price").notNull(),
  size: real("size").notNull(),
  pnl: real("pnl"),
  txSignature: text("tx_signature"),
  executedAt: timestamp("executed_at").defaultNow().notNull(),
});

export const userSettings = pgTable("user_settings", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().unique().references(() => users.id, { onDelete: "cascade" }),
  network: text("network").notNull().default("mainnet"),
  rpcEndpoint: text("rpc_endpoint").notNull().default("default"),
  priorityFee: text("priority_fee").notNull().default("auto"),
  slippage: text("slippage").notNull().default("0.5%"),
  baseCurrency: text("base_currency").notNull().default("usd"),
  timezone: text("timezone").notNull().default("utc"),
  notifications: jsonb("notifications").$type<Record<string, boolean>>().default({
    strategyAlerts: true,
    riskWarnings: true,
    performanceReports: false,
    systemMaintenance: true,
  }),
});

export const usersRelations = relations(users, ({ many, one }) => ({
  strategies: many(strategies),
  trades: many(trades),
  settings: one(userSettings),
}));

export const strategiesRelations = relations(strategies, ({ one, many }) => ({
  user: one(users, { fields: [strategies.userId], references: [users.id] }),
  trades: many(trades),
}));

export const tradesRelations = relations(trades, ({ one }) => ({
  user: one(users, { fields: [trades.userId], references: [users.id] }),
  strategy: one(strategies, { fields: [trades.strategyId], references: [strategies.id] }),
}));

export const userSettingsRelations = relations(userSettings, ({ one }) => ({
  user: one(users, { fields: [userSettings.userId], references: [users.id] }),
}));

export const insertUserSchema = createInsertSchema(users).omit({ id: true, createdAt: true });
export const insertStrategySchema = createInsertSchema(strategies).omit({ id: true, createdAt: true, updatedAt: true });
export const insertTradeSchema = createInsertSchema(trades).omit({ id: true, executedAt: true });
export const insertUserSettingsSchema = createInsertSchema(userSettings).omit({ id: true });
export const updateStrategySchema = createInsertSchema(strategies).omit({ id: true, userId: true, createdAt: true }).partial();
export const updateUserSettingsSchema = createInsertSchema(userSettings).omit({ id: true, userId: true }).partial();

export type User = typeof users.$inferSelect;
export type InsertUser = z.infer<typeof insertUserSchema>;
export type Strategy = typeof strategies.$inferSelect;
export type InsertStrategy = z.infer<typeof insertStrategySchema>;
export type Trade = typeof trades.$inferSelect;
export type InsertTrade = z.infer<typeof insertTradeSchema>;
export type UserSettings = typeof userSettings.$inferSelect;
export type InsertUserSettings = z.infer<typeof insertUserSettingsSchema>;

export * from "./models/chat";
