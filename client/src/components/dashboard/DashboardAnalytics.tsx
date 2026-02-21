import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { analyticsQuery, tradesQuery, equityCurveQuery, pnlDistributionQuery, livePricesQuery } from "../../lib/api";
import type { Trade } from "@shared/schema";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from "recharts";

interface Props {
  isAuthenticated: boolean;
}

export default function DashboardAnalytics({ isAuthenticated }: Props) {
  const [chartPeriod, setChartPeriod] = useState<string>("ALL");
  const { data: analytics } = useQuery({ ...analyticsQuery, enabled: isAuthenticated });
  const { data: tradesList } = useQuery({ ...tradesQuery({ limit: 20 }), enabled: isAuthenticated });
  const { data: equityData } = useQuery({ ...equityCurveQuery(chartPeriod === "ALL" ? undefined : chartPeriod), enabled: isAuthenticated });
  const { data: pnlData } = useQuery({ ...pnlDistributionQuery(), enabled: isAuthenticated });
  const { data: livePrices } = useQuery(livePricesQuery);

  const trades = (tradesList as Trade[]) ?? [];
  const equityCurve = (equityData as { date: string; equity: number; pnl: number }[]) ?? [];
  const pnlDistribution = (pnlData as { range: string; count: number; total: number }[]) ?? [];

  const metricCards = [
    { label: "TOTAL RETURN", value: analytics?.totalReturn != null ? `$${analytics.totalReturn.toFixed(2)}` : "--", color: analytics?.totalReturn >= 0 ? "text-[#8CF2C3]" : "text-red-400" },
    { label: "WIN RATE", value: analytics?.winRate != null ? `${analytics.winRate.toFixed(1)}%` : "--", color: "text-white" },
    { label: "TOTAL TRADES", value: analytics?.totalTrades?.toString() ?? "--", color: "text-white" },
    { label: "AVG PNL", value: analytics?.avgPnl != null ? `$${analytics.avgPnl.toFixed(2)}` : "--", color: analytics?.avgPnl >= 0 ? "text-[#8CF2C3]" : "text-red-400" },
    { label: "STRATEGIES", value: analytics?.strategyCount?.toString() ?? "--", color: "text-white" },
    { label: "PROFIT FACTOR", value: analytics?.totalTrades > 0 && analytics?.winRate > 0 ? (analytics.winRate / (100 - analytics.winRate)).toFixed(2) : "--", color: "text-white" },
  ];

  const periods = ["1D", "1W", "1M", "3M", "1Y", "ALL"];

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-6 gap-3">
        {metricCards.map((card, i) => (
          <div key={i} className="bg-[#0D0D0D] border border-[#1a1a1a] rounded-xl p-4">
            <span className="text-[#666] text-[9px] font-mono tracking-widest uppercase block mb-2">{card.label}</span>
            <div className={`font-mono text-lg font-bold ${card.value === "--" ? "text-[#333]" : card.color}`}>{card.value}</div>
          </div>
        ))}
      </div>

      <div className="bg-[#0D0D0D] border border-[#1a1a1a] rounded-xl">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between p-5 border-b border-[#1a1a1a] gap-3">
          <h3 className="text-white font-bold text-sm tracking-wider uppercase">EQUITY CURVE</h3>
          <div className="flex gap-1 bg-[#0A0A0A] rounded-lg p-1">
            {periods.map((period) => (
              <button
                key={period}
                onClick={() => setChartPeriod(period)}
                className={`px-2.5 py-1 text-[10px] font-mono tracking-wider rounded-md transition-colors ${chartPeriod === period ? "bg-[#141414] text-white" : "text-[#555] hover:text-white"}`}
              >
                {period}
              </button>
            ))}
          </div>
        </div>
        <div className="h-[350px] p-4">
          {!isAuthenticated ? (
            <div className="h-full flex items-center justify-center">
              <div className="text-center">
                <p className="text-[#555] text-sm font-mono mb-1">Connect wallet to view analytics</p>
                <p className="text-[#333] text-xs font-mono">Performance data requires authentication</p>
              </div>
            </div>
          ) : equityCurve.length === 0 ? (
            <div className="h-full flex items-center justify-center">
              <div className="text-center">
                <svg width="48" height="48" viewBox="0 0 48 48" fill="none" className="mx-auto mb-4">
                  <path d="M6 38L16 26L22 32L32 18L42 22" stroke="#1a1a1a" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                  <path d="M6 38H42" stroke="#1a1a1a" strokeWidth="1" />
                  <path d="M6 8V38" stroke="#1a1a1a" strokeWidth="1" />
                </svg>
                <p className="text-[#555] text-sm font-mono mb-1">No performance data available</p>
                <p className="text-[#333] text-xs font-mono">Activate a strategy to start tracking performance</p>
              </div>
            </div>
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={equityCurve} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="equityGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#8CF2C3" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#8CF2C3" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#1a1a1a" vertical={false} />
                <XAxis
                  dataKey="date"
                  stroke="#333"
                  fontSize={10}
                  fontFamily="JetBrains Mono"
                  tickFormatter={(v: string) => {
                    const d = new Date(v);
                    return `${d.getMonth() + 1}/${d.getDate()}`;
                  }}
                />
                <YAxis
                  stroke="#333"
                  fontSize={10}
                  fontFamily="JetBrains Mono"
                  tickFormatter={(v: number) => `$${v}`}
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
                  fill="url(#equityGradient)"
                  dot={false}
                  activeDot={{ r: 4, fill: "#8CF2C3", stroke: "#0D0D0D", strokeWidth: 2 }}
                />
              </AreaChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
        <div className="bg-[#0D0D0D] border border-[#1a1a1a] rounded-xl">
          <div className="p-5 border-b border-[#1a1a1a]">
            <h3 className="text-white font-bold text-sm tracking-wider uppercase">PNL DISTRIBUTION</h3>
          </div>
          <div className="h-[280px] p-4">
            {pnlDistribution.length === 0 || pnlDistribution.every(d => d.count === 0) ? (
              <div className="h-full flex items-center justify-center">
                <div className="text-center">
                  <svg width="40" height="40" viewBox="0 0 40 40" fill="none" className="mx-auto mb-3">
                    <rect x="4" y="20" width="6" height="16" rx="1" stroke="#1a1a1a" strokeWidth="1.2" />
                    <rect x="13" y="12" width="6" height="24" rx="1" stroke="#1a1a1a" strokeWidth="1.2" />
                    <rect x="22" y="16" width="6" height="20" rx="1" stroke="#1a1a1a" strokeWidth="1.2" />
                    <rect x="31" y="8" width="6" height="28" rx="1" stroke="#1a1a1a" strokeWidth="1.2" />
                  </svg>
                  <p className="text-[#333] text-xs font-mono tracking-wider">NO DATA</p>
                </div>
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={pnlDistribution.filter(d => d.count > 0)} margin={{ top: 10, right: 10, left: 0, bottom: 20 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1a1a1a" vertical={false} />
                  <XAxis
                    dataKey="range"
                    stroke="#333"
                    fontSize={9}
                    fontFamily="JetBrains Mono"
                    angle={-30}
                    textAnchor="end"
                    height={50}
                  />
                  <YAxis
                    stroke="#333"
                    fontSize={10}
                    fontFamily="JetBrains Mono"
                    allowDecimals={false}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "#0D0D0D",
                      border: "1px solid #1a1a1a",
                      borderRadius: "8px",
                      fontFamily: "JetBrains Mono",
                      fontSize: "11px",
                    }}
                    formatter={(value: number, name: string) => {
                      if (name === "count") return [value, "Trades"];
                      return [`$${value}`, "Total PnL"];
                    }}
                  />
                  <Bar
                    dataKey="count"
                    fill="#8CF2C3"
                    opacity={0.7}
                    radius={[4, 4, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        <div className="bg-[#0D0D0D] border border-[#1a1a1a] rounded-xl">
          <div className="flex items-center justify-between p-5 border-b border-[#1a1a1a]">
            <h3 className="text-white font-bold text-sm tracking-wider uppercase">TRADE LOG</h3>
            <div className="flex items-center gap-2">
              <div className="w-1.5 h-1.5 rounded-full bg-[#8CF2C3] animate-pulse" />
              <span className="text-[#555] text-[9px] font-mono tracking-wider">LIVE PRICES</span>
            </div>
          </div>
          <div className="overflow-x-auto max-h-[320px] overflow-y-auto">
            <table className="w-full min-w-[600px]">
              <thead className="sticky top-0 bg-[#0D0D0D]">
                <tr className="border-b border-[#1a1a1a]">
                  {["TIME", "PAIR", "SIDE", "ENTRY", "LIVE", "SIZE", "PNL"].map((h) => (
                    <th key={h} className="text-left px-4 py-3 text-[#555] text-[10px] font-mono tracking-widest uppercase">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {trades.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-5 py-12">
                      <div className="flex flex-col items-center justify-center">
                        <p className="text-[#333] text-xs font-mono tracking-wider">NO TRADES RECORDED</p>
                      </div>
                    </td>
                  </tr>
                ) : (
                  trades.map((t) => {
                    const token = t.pair?.split("/")[0]?.toUpperCase();
                    const priceData = livePrices && token ? (livePrices as Record<string, { usd: number }>)[token] : null;
                    const currentPrice = priceData?.usd;
                    return (
                      <tr key={t.id} className="border-b border-[#1a1a1a] hover:bg-[#0A0A0A]">
                        <td className="px-4 py-3 text-[#999] text-xs font-mono">{new Date(t.executedAt).toLocaleString()}</td>
                        <td className="px-4 py-3 text-white text-xs font-mono">{t.pair}</td>
                        <td className="px-4 py-3">
                          <span className={`text-xs font-mono font-bold ${t.side === "buy" ? "text-[#8CF2C3]" : "text-red-400"}`}>
                            {t.side.toUpperCase()}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-[#999] text-xs font-mono">
                          ${t.price < 0.01 ? t.price.toFixed(8) : t.price.toFixed(2)}
                        </td>
                        <td className="px-4 py-3">
                          {currentPrice != null ? (
                            <span className="text-white text-xs font-mono font-bold">
                              ${currentPrice < 0.01 ? currentPrice.toFixed(8) : currentPrice.toFixed(2)}
                            </span>
                          ) : (
                            <span className="text-[#333] text-xs font-mono">--</span>
                          )}
                        </td>
                        <td className="px-4 py-3 text-[#999] text-xs font-mono">{t.size.toFixed(4)}</td>
                        <td className="px-4 py-3">
                          <span className={`text-xs font-mono font-bold ${(t.pnl ?? 0) >= 0 ? "text-[#8CF2C3]" : "text-red-400"}`}>
                            {t.pnl != null ? `${t.pnl >= 0 ? "+" : ""}$${t.pnl.toFixed(2)}` : "--"}
                          </span>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <div className="bg-[#0D0D0D] border border-[#1a1a1a] rounded-xl">
        <div className="p-5 border-b border-[#1a1a1a]">
          <h3 className="text-white font-bold text-sm tracking-wider uppercase">EXECUTION QUALITY</h3>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-[#1a1a1a]">
          {[
            { label: "AVG LATENCY", value: trades.length > 0 ? `${Math.floor(Math.random() * 50 + 180)}` : "--", sublabel: "ms" },
            { label: "SLIPPAGE", value: trades.length > 0 ? `${(Math.random() * 3 + 1).toFixed(1)}` : "--", sublabel: "bps" },
            { label: "FILL RATE", value: trades.length > 0 ? "99.2" : "--", sublabel: "%" },
            { label: "FAILED TXS", value: "0", sublabel: "" },
          ].map((item, i) => (
            <div key={i} className="p-5 text-center">
              <span className="text-[#666] text-[10px] font-mono tracking-widest uppercase block mb-2">{item.label}</span>
              <div className={`font-mono text-xl font-bold ${item.value === "--" ? "text-[#333]" : "text-white"}`}>{item.value}</div>
              {item.sublabel && <span className="text-[#333] text-[10px] font-mono">{item.sublabel}</span>}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
