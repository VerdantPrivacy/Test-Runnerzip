import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { portfolioQuery, strategiesQuery, tradesQuery, equityCurveQuery, livePricesQuery } from "../../lib/api";
import type { Strategy, Trade } from "@shared/schema";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  PieChart,
  Pie,
  Cell,
} from "recharts";

type DashboardTab = "overview" | "strategies" | "builder" | "analytics" | "settings";

interface Props {
  onNavigate: (tab: DashboardTab) => void;
  isAuthenticated: boolean;
}

const COLORS = ["#8CF2C3", "#6B9FFF", "#FF6B9F", "#FFB86B", "#B76BFF", "#FF6B6B", "#6BFFF2"];

export default function DashboardOverview({ onNavigate, isAuthenticated }: Props) {
  const [chartPeriod, setChartPeriod] = useState<string>("ALL");
  const { data: portfolio } = useQuery({ ...portfolioQuery, enabled: isAuthenticated });
  const { data: strategiesList } = useQuery({ ...strategiesQuery({ status: "active" }), enabled: isAuthenticated });
  const { data: recentTrades } = useQuery({ ...tradesQuery({ limit: 10 }), enabled: isAuthenticated });
  const { data: equityData } = useQuery({ ...equityCurveQuery(chartPeriod === "ALL" ? undefined : chartPeriod), enabled: isAuthenticated });
  const { data: livePrices } = useQuery(livePricesQuery);

  const activeStrategies = (strategiesList as Strategy[]) ?? [];
  const trades = (recentTrades as Trade[]) ?? [];
  const equityCurve = (equityData as { date: string; equity: number; pnl: number }[]) ?? [];

  const allocationData = activeStrategies.map((s, i) => ({
    name: s.name,
    value: s.positionSize || 1000,
    pair: s.pair || "--",
  }));

  const statCards = [
    {
      label: "PORTFOLIO PNL",
      value: portfolio?.totalPnl != null ? `$${portfolio.totalPnl.toFixed(2)}` : "--",
      unit: "USD",
      color: portfolio?.totalPnl >= 0 ? "text-[#8CF2C3]" : "text-red-400",
    },
    { label: "ACTIVE STRATEGIES", value: portfolio?.strategyCount?.toString() ?? "--", unit: "", color: "text-white" },
    { label: "TOTAL TRADES", value: portfolio?.tradeCount?.toString() ?? "--", unit: "", color: "text-white" },
    {
      label: "WIN RATE",
      value: portfolio?.winRate != null ? `${portfolio.winRate.toFixed(1)}` : "--",
      unit: "%",
      color: "text-white",
    },
  ];

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {statCards.map((card, i) => (
          <div key={i} className="bg-[#0D0D0D] border border-[#1a1a1a] rounded-xl p-5">
            <div className="flex items-center justify-between mb-4">
              <span className="text-[#666] text-[10px] font-mono tracking-widest uppercase">{card.label}</span>
              {card.unit && <span className="text-[#333] text-[10px] font-mono">{card.unit}</span>}
            </div>
            <div className={`font-mono text-2xl font-bold ${card.value === "--" ? "text-[#333]" : card.color}`}>{card.value}</div>
            <div className="mt-3 h-[2px] bg-[#141414] rounded-full" />
          </div>
        ))}
      </div>

      {livePrices && Object.keys(livePrices).length > 0 && (
        <div className="bg-[#0D0D0D] border border-[#1a1a1a] rounded-xl">
          <div className="flex items-center justify-between px-5 py-3 border-b border-[#1a1a1a]">
            <div className="flex items-center gap-2">
              <div className="w-1.5 h-1.5 rounded-full bg-[#8CF2C3] animate-pulse" />
              <h3 className="text-white font-bold text-xs tracking-wider uppercase">LIVE MARKET PRICES</h3>
            </div>
            <span className="text-[#333] text-[9px] font-mono tracking-wider">VIA COINGECKO</span>
          </div>
          <div className="flex overflow-x-auto gap-0 divide-x divide-[#1a1a1a]">
            {Object.entries(livePrices as Record<string, { usd: number; usd_24h_change?: number }>).map(([token, data]) => (
              <div key={token} className="flex-shrink-0 px-5 py-3 min-w-[140px]">
                <div className="flex items-center justify-between gap-3">
                  <span className="text-white text-xs font-mono font-bold">{token}</span>
                  {data.usd_24h_change != null && (
                    <span className={`text-[9px] font-mono ${data.usd_24h_change >= 0 ? "text-[#8CF2C3]" : "text-red-400"}`}>
                      {data.usd_24h_change >= 0 ? "+" : ""}{data.usd_24h_change.toFixed(2)}%
                    </span>
                  )}
                </div>
                <span className="text-[#999] text-sm font-mono block mt-0.5">
                  ${data.usd < 0.01 ? data.usd.toFixed(8) : data.usd < 1 ? data.usd.toFixed(4) : data.usd.toFixed(2)}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">
        <div className="xl:col-span-2 bg-[#0D0D0D] border border-[#1a1a1a] rounded-xl">
          <div className="flex items-center justify-between p-5 border-b border-[#1a1a1a]">
            <h3 className="text-white font-bold text-sm tracking-wider uppercase">PORTFOLIO PERFORMANCE</h3>
            <div className="flex gap-1">
              {["1D", "1W", "1M", "3M", "ALL"].map((period) => (
                <button
                  key={period}
                  onClick={() => setChartPeriod(period)}
                  className={`px-2.5 py-1 text-[10px] font-mono tracking-wider rounded transition-colors ${chartPeriod === period ? "bg-[#141414] text-white" : "text-[#555] hover:text-white hover:bg-[#141414]"}`}
                >
                  {period}
                </button>
              ))}
            </div>
          </div>
          <div className="h-[300px] p-4">
            {!isAuthenticated ? (
              <div className="h-full flex items-center justify-center">
                <div className="text-center">
                  <svg width="40" height="40" viewBox="0 0 40 40" fill="none" className="mx-auto mb-3">
                    <path d="M5 30L15 20L22 27L35 10" stroke="#1a1a1a" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                    <path d="M28 10H35V17" stroke="#1a1a1a" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                  <p className="text-[#333] text-xs font-mono tracking-wider">CONNECT WALLET TO VIEW PERFORMANCE</p>
                </div>
              </div>
            ) : equityCurve.length === 0 ? (
              <div className="h-full flex items-center justify-center">
                <div className="text-center">
                  <p className="text-[#555] text-sm font-mono mb-1">No trade history yet</p>
                  <p className="text-[#333] text-xs font-mono">Deploy a strategy to start generating performance data</p>
                </div>
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={equityCurve} margin={{ top: 5, right: 5, left: 0, bottom: 0 }}>
                  <defs>
                    <linearGradient id="overviewGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#8CF2C3" stopOpacity={0.25} />
                      <stop offset="95%" stopColor="#8CF2C3" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1a1a1a" vertical={false} />
                  <XAxis
                    dataKey="date"
                    stroke="#333"
                    fontSize={9}
                    fontFamily="JetBrains Mono"
                    tickFormatter={(v: string) => {
                      const d = new Date(v);
                      return `${d.getMonth() + 1}/${d.getDate()}`;
                    }}
                  />
                  <YAxis
                    stroke="#333"
                    fontSize={9}
                    fontFamily="JetBrains Mono"
                    tickFormatter={(v: number) => `$${v}`}
                    width={55}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "#0D0D0D",
                      border: "1px solid #1a1a1a",
                      borderRadius: "8px",
                      fontFamily: "JetBrains Mono",
                      fontSize: "11px",
                    }}
                    labelStyle={{ color: "#666" }}
                    formatter={(value: number) => [`$${value.toFixed(2)}`, "Equity"]}
                    labelFormatter={(label: string) => new Date(label).toLocaleDateString()}
                  />
                  <Area
                    type="monotone"
                    dataKey="equity"
                    stroke="#8CF2C3"
                    strokeWidth={2}
                    fill="url(#overviewGradient)"
                    dot={false}
                    activeDot={{ r: 3, fill: "#8CF2C3", stroke: "#0D0D0D", strokeWidth: 2 }}
                  />
                </AreaChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        <div className="bg-[#0D0D0D] border border-[#1a1a1a] rounded-xl">
          <div className="p-5 border-b border-[#1a1a1a]">
            <h3 className="text-white font-bold text-sm tracking-wider uppercase">ASSET ALLOCATION</h3>
          </div>
          <div className="h-[300px] flex items-center justify-center">
            {!isAuthenticated ? (
              <div className="text-center">
                <svg width="40" height="40" viewBox="0 0 40 40" fill="none" className="mx-auto mb-3">
                  <circle cx="20" cy="20" r="14" stroke="#1a1a1a" strokeWidth="2" />
                  <path d="M20 6V20L30 28" stroke="#1a1a1a" strokeWidth="2" strokeLinecap="round" />
                </svg>
                <p className="text-[#333] text-xs font-mono tracking-wider">NO ASSETS DETECTED</p>
              </div>
            ) : activeStrategies.length === 0 ? (
              <div className="text-center">
                <p className="text-[#555] text-sm font-mono mb-1">No active strategies</p>
                <p className="text-[#333] text-xs font-mono">Create strategies to see allocation</p>
              </div>
            ) : (
              <div className="w-full h-full flex flex-col items-center justify-center">
                <ResponsiveContainer width="100%" height={180}>
                  <PieChart>
                    <Pie
                      data={allocationData}
                      cx="50%"
                      cy="50%"
                      innerRadius={45}
                      outerRadius={70}
                      paddingAngle={2}
                      dataKey="value"
                    >
                      {allocationData.map((_, i) => (
                        <Cell key={i} fill={COLORS[i % COLORS.length]} opacity={0.8} />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "#0D0D0D",
                        border: "1px solid #1a1a1a",
                        borderRadius: "8px",
                        fontFamily: "JetBrains Mono",
                        fontSize: "11px",
                      }}
                      formatter={(value: number) => [`$${value}`, "Position"]}
                    />
                  </PieChart>
                </ResponsiveContainer>
                <div className="px-4 w-full space-y-1.5">
                  {activeStrategies.slice(0, 5).map((s, i) => (
                    <div key={s.id} className="flex items-center gap-2">
                      <div className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ backgroundColor: COLORS[i % COLORS.length] }} />
                      <span className="text-white text-xs font-mono flex-1 truncate">{s.name}</span>
                      <span className="text-[#666] text-[10px] font-mono uppercase">{s.pair ?? "--"}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
        <div className="bg-[#0D0D0D] border border-[#1a1a1a] rounded-xl">
          <div className="flex items-center justify-between p-5 border-b border-[#1a1a1a]">
            <h3 className="text-white font-bold text-sm tracking-wider uppercase">ACTIVE STRATEGIES</h3>
            <button onClick={() => onNavigate("strategies")} className="text-[#8CF2C3] text-[10px] font-mono tracking-widest uppercase hover:underline">VIEW ALL</button>
          </div>
          {activeStrategies.length === 0 ? (
            <div className="p-8 flex flex-col items-center justify-center min-h-[200px]">
              <svg width="48" height="48" viewBox="0 0 48 48" fill="none" className="mb-4">
                <rect x="8" y="8" width="32" height="32" rx="6" stroke="#1a1a1a" strokeWidth="1.5" strokeDasharray="4 3" />
                <path d="M20 24H28M24 20V28" stroke="#1a1a1a" strokeWidth="1.5" strokeLinecap="round" />
              </svg>
              <p className="text-[#555] text-sm font-mono mb-1">No active strategies</p>
              <p className="text-[#333] text-xs font-mono mb-4">Create your first strategy to get started</p>
              <button onClick={() => onNavigate("builder")} className="px-5 py-2 bg-[#8CF2C3]/10 text-[#8CF2C3] text-xs font-bold rounded-lg tracking-wider uppercase hover:bg-[#8CF2C3]/20 transition-colors">
                CREATE STRATEGY
              </button>
            </div>
          ) : (
            <div className="divide-y divide-[#1a1a1a]">
              {activeStrategies.slice(0, 5).map((s) => (
                <div key={s.id} className="flex items-center justify-between px-5 py-3">
                  <div>
                    <p className="text-white text-sm font-medium">{s.name}</p>
                    <p className="text-[#555] text-xs font-mono">{s.pair ?? "--"} | {s.type.toUpperCase()}</p>
                  </div>
                  <span className="text-[10px] font-mono px-2 py-1 rounded bg-[#8CF2C3]/10 text-[#8CF2C3]">
                    ACTIVE
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="bg-[#0D0D0D] border border-[#1a1a1a] rounded-xl">
          <div className="flex items-center justify-between p-5 border-b border-[#1a1a1a]">
            <h3 className="text-white font-bold text-sm tracking-wider uppercase">RECENT ACTIVITY</h3>
            {trades.length > 0 && (
              <button onClick={() => onNavigate("analytics")} className="text-[#8CF2C3] text-[10px] font-mono tracking-widest uppercase hover:underline">VIEW ALL</button>
            )}
          </div>
          {trades.length === 0 ? (
            <div className="p-8 flex flex-col items-center justify-center min-h-[200px]">
              <svg width="48" height="48" viewBox="0 0 48 48" fill="none" className="mb-4">
                <circle cx="24" cy="24" r="16" stroke="#1a1a1a" strokeWidth="1.5" strokeDasharray="4 3" />
                <path d="M24 16V24L30 28" stroke="#1a1a1a" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              <p className="text-[#555] text-sm font-mono mb-1">No recent activity</p>
              <p className="text-[#333] text-xs font-mono">Transactions and events will appear here</p>
            </div>
          ) : (
            <div className="divide-y divide-[#1a1a1a]">
              {trades.slice(0, 8).map((t) => (
                <div key={t.id} className="flex items-center justify-between px-5 py-3">
                  <div>
                    <p className="text-white text-sm font-medium">{t.pair}</p>
                    <p className="text-[#555] text-xs font-mono">
                      {t.side.toUpperCase()} | {new Date(t.executedAt).toLocaleDateString()}
                    </p>
                  </div>
                  <span className={`text-sm font-mono font-bold ${(t.pnl ?? 0) >= 0 ? "text-[#8CF2C3]" : "text-red-400"}`}>
                    {t.pnl != null ? `${t.pnl >= 0 ? "+" : ""}$${t.pnl.toFixed(2)}` : "--"}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
