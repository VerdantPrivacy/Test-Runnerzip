import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { strategiesQuery, portfolioQuery, useDeleteStrategy, useUpdateStrategyStatus, useExecuteStrategy } from "../../lib/api";
import type { Strategy } from "@shared/schema";

type DashboardTab = "overview" | "strategies" | "builder" | "analytics" | "settings";

interface Props {
  onNavigate: (tab: DashboardTab) => void;
  isAuthenticated: boolean;
}

const filterTabs = [
  { label: "ALL", value: "all" },
  { label: "ACTIVE", value: "active" },
  { label: "PAUSED", value: "paused" },
  { label: "DRAFT", value: "draft" },
  { label: "BACKTEST", value: "backtest" },
];

const tableHeaders = ["STRATEGY", "TYPE", "PAIR", "STATUS", "STOP LOSS", "TAKE PROFIT", "ACTIONS"];

export default function DashboardStrategies({ onNavigate, isAuthenticated }: Props) {
  const [activeFilter, setActiveFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [searchDebounced, setSearchDebounced] = useState("");

  const { data: strategiesList, isLoading } = useQuery({ ...strategiesQuery({ status: activeFilter, search: searchDebounced }), enabled: isAuthenticated });
  const { data: portfolio } = useQuery({ ...portfolioQuery, enabled: isAuthenticated });
  const deleteStrategy = useDeleteStrategy();
  const updateStatus = useUpdateStrategyStatus();
  const executeStrategy = useExecuteStrategy();

  const strategies = (strategiesList as Strategy[]) ?? [];

  const handleSearch = (val: string) => {
    setSearch(val);
    clearTimeout((window as any).__stratSearch);
    (window as any).__stratSearch = setTimeout(() => setSearchDebounced(val), 300);
  };

  const handleDelete = (id: number) => {
    if (confirm("Are you sure you want to delete this strategy?")) {
      deleteStrategy.mutate(id);
    }
  };

  const handleToggleStatus = (strategy: Strategy) => {
    const newStatus = strategy.status === "active" ? "paused" : "active";
    updateStatus.mutate({ id: strategy.id, status: newStatus });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-center gap-2 bg-[#0D0D0D] border border-[#1a1a1a] rounded-lg p-1">
          {filterTabs.map((tab) => (
            <button
              key={tab.value}
              onClick={() => setActiveFilter(tab.value)}
              className={`px-3 py-1.5 text-[10px] font-mono tracking-widest rounded-md transition-colors ${
                activeFilter === tab.value ? "bg-[#141414] text-white" : "text-[#555] hover:text-white"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-3">
          <div className="relative">
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none" className="absolute left-3 top-1/2 -translate-y-1/2 text-[#555]">
              <circle cx="6" cy="6" r="4.5" stroke="currentColor" strokeWidth="1.3" />
              <path d="M10 10L13 13" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
            </svg>
            <input
              type="text"
              value={search}
              onChange={(e) => handleSearch(e.target.value)}
              placeholder="Search strategies..."
              className="pl-9 pr-4 py-2 bg-[#0D0D0D] border border-[#1a1a1a] rounded-lg text-white text-xs font-mono placeholder:text-[#333] focus:outline-none focus:border-[#333] w-[200px] transition-colors"
            />
          </div>
          <button
            onClick={() => onNavigate("builder")}
            className="flex items-center gap-2 px-4 py-2 bg-[#8CF2C3] text-[#0D0D0D] font-bold text-xs rounded-lg hover:bg-[#6BD4A5] transition-colors tracking-wider uppercase"
          >
            <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
              <path d="M6 2V10M2 6H10" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
            </svg>
            NEW STRATEGY
          </button>
        </div>
      </div>

      <div className="bg-[#0D0D0D] border border-[#1a1a1a] rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[700px]">
            <thead>
              <tr className="border-b border-[#1a1a1a]">
                {tableHeaders.map((header) => (
                  <th key={header} className="text-left px-5 py-3.5 text-[#555] text-[10px] font-mono tracking-widest uppercase">
                    {header}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {!isAuthenticated ? (
                <tr>
                  <td colSpan={7} className="px-5 py-16">
                    <div className="flex flex-col items-center justify-center">
                      <p className="text-[#555] text-sm font-mono mb-1">Connect wallet to view strategies</p>
                    </div>
                  </td>
                </tr>
              ) : isLoading ? (
                <tr>
                  <td colSpan={7} className="px-5 py-16">
                    <div className="flex items-center justify-center">
                      <div className="w-5 h-5 border-2 border-[#8CF2C3] border-t-transparent rounded-full animate-spin" />
                    </div>
                  </td>
                </tr>
              ) : strategies.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-5 py-16">
                    <div className="flex flex-col items-center justify-center">
                      <svg width="56" height="56" viewBox="0 0 56 56" fill="none" className="mb-4">
                        <rect x="10" y="10" width="36" height="36" rx="8" stroke="#1a1a1a" strokeWidth="1.5" strokeDasharray="4 3" />
                        <path d="M22 28H34M28 22V34" stroke="#1a1a1a" strokeWidth="1.5" strokeLinecap="round" />
                      </svg>
                      <p className="text-[#555] text-sm font-mono mb-1">No strategies found</p>
                      <p className="text-[#333] text-xs font-mono mb-5">Build your first automated trading strategy</p>
                      <button onClick={() => onNavigate("builder")} className="px-5 py-2.5 bg-[#8CF2C3]/10 text-[#8CF2C3] text-xs font-bold rounded-lg tracking-wider uppercase hover:bg-[#8CF2C3]/20 transition-colors">
                        CREATE YOUR FIRST STRATEGY
                      </button>
                    </div>
                  </td>
                </tr>
              ) : (
                strategies.map((s) => (
                  <tr key={s.id} className="border-b border-[#1a1a1a] hover:bg-[#0A0A0A] transition-colors">
                    <td className="px-5 py-3">
                      <div>
                        <p className="text-white text-sm font-medium">{s.name}</p>
                        {s.description && <p className="text-[#555] text-xs font-mono truncate max-w-[200px]">{s.description}</p>}
                      </div>
                    </td>
                    <td className="px-5 py-3 text-[#999] text-xs font-mono uppercase">{s.type}</td>
                    <td className="px-5 py-3 text-[#999] text-xs font-mono">{s.pair ?? "--"}</td>
                    <td className="px-5 py-3">
                      <span className={`text-[10px] font-mono px-2 py-1 rounded tracking-wider ${
                        s.status === "active" ? "bg-[#8CF2C3]/10 text-[#8CF2C3]" :
                        s.status === "paused" ? "bg-yellow-500/10 text-yellow-400" :
                        s.status === "stopped" ? "bg-red-500/10 text-red-400" :
                        "bg-[#555]/10 text-[#555]"
                      }`}>
                        {s.status.toUpperCase()}
                      </span>
                    </td>
                    <td className="px-5 py-3 text-[#999] text-xs font-mono">{s.stopLoss != null ? `${s.stopLoss}%` : "--"}</td>
                    <td className="px-5 py-3 text-[#999] text-xs font-mono">{s.takeProfit != null ? `${s.takeProfit}%` : "--"}</td>
                    <td className="px-5 py-3">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => handleToggleStatus(s)}
                          className={`text-[10px] font-mono px-2 py-1 rounded tracking-wider transition-colors ${
                            s.status === "active"
                              ? "bg-yellow-500/10 text-yellow-400 hover:bg-yellow-500/20"
                              : "bg-[#8CF2C3]/10 text-[#8CF2C3] hover:bg-[#8CF2C3]/20"
                          }`}
                          disabled={updateStatus.isPending}
                        >
                          {s.status === "active" ? "PAUSE" : "ACTIVATE"}
                        </button>
                        {s.status === "active" && s.pair && (
                          <button
                            onClick={() => executeStrategy.mutate(s.id)}
                            className="text-[10px] font-mono px-2 py-1 rounded tracking-wider bg-blue-500/10 text-blue-400 hover:bg-blue-500/20 transition-colors"
                            disabled={executeStrategy.isPending}
                          >
                            {executeStrategy.isPending ? "..." : "EXECUTE"}
                          </button>
                        )}
                        <button
                          onClick={() => handleDelete(s.id)}
                          className="text-[10px] font-mono px-2 py-1 rounded tracking-wider bg-red-500/10 text-red-400 hover:bg-red-500/20 transition-colors"
                          disabled={deleteStrategy.isPending}
                        >
                          DELETE
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {[
          { label: "TOTAL STRATEGIES", value: portfolio?.strategyCount?.toString() ?? "--" },
          { label: "TOTAL TRADES", value: portfolio?.tradeCount?.toString() ?? "--" },
          { label: "CUMULATIVE PNL", value: portfolio?.totalPnl != null ? `$${portfolio.totalPnl.toFixed(2)}` : "--" },
        ].map((item, i) => (
          <div key={i} className="bg-[#0D0D0D] border border-[#1a1a1a] rounded-xl p-5">
            <span className="text-[#666] text-[10px] font-mono tracking-widest uppercase block mb-3">{item.label}</span>
            <div className={`font-mono text-2xl font-bold ${item.value === "--" ? "text-[#333]" : "text-white"}`}>{item.value}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
