import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useCreateStrategy, useAnalyzePrompt, livePricesQuery } from "../../lib/api";

type DashboardTab = "overview" | "strategies" | "builder" | "analytics" | "settings";

interface Props {
  isAuthenticated: boolean;
  onNavigate: (tab: DashboardTab) => void;
}

interface AIAnalysis {
  summary: string;
  signals: { action: string; pair: string; price: number; size: number; reason: string; confidence: number }[];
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

const strategyTypes = [
  { id: "grid", label: "Grid Trading", description: "Place buy and sell orders at preset intervals within a price range" },
  { id: "dca", label: "DCA", description: "Dollar-cost average into a position over time at regular intervals" },
  { id: "momentum", label: "Momentum", description: "Follow price trends using technical indicators and volume signals" },
  { id: "meanrev", label: "Mean Reversion", description: "Trade price deviations from historical average back to the mean" },
  { id: "arb", label: "Arbitrage", description: "Capture price differences across DEXs and trading pairs" },
  { id: "custom", label: "Custom", description: "Build a strategy from scratch using natural language prompts" },
] as const;

const venues = ["RAYDIUM", "ORCA", "JUPITER", "PHOENIX"];

export default function DashboardBuilder({ isAuthenticated, onNavigate }: Props) {
  const [selectedType, setSelectedType] = useState<string>("custom");
  const [prompt, setPrompt] = useState("");
  const [name, setName] = useState("");
  const [pair, setPair] = useState("");
  const [positionSize, setPositionSize] = useState("");
  const [maxDrawdown, setMaxDrawdown] = useState("");
  const [stopLoss, setStopLoss] = useState("");
  const [takeProfit, setTakeProfit] = useState("");
  const [executionVenue, setExecutionVenue] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [analysis, setAnalysis] = useState<AIAnalysis | null>(null);

  const createStrategy = useCreateStrategy();
  const analyzePrompt = useAnalyzePrompt();
  const { data: livePrices } = useQuery(livePricesQuery);

  const selectedToken = pair ? pair.split("/")[0]?.toUpperCase() : null;
  const currentPrice = selectedToken && livePrices
    ? (livePrices as Record<string, { usd: number; usd_24h_change?: number }>)[selectedToken]
    : null;

  const handleAnalyze = async () => {
    if (!prompt.trim() || !isAuthenticated) return;
    try {
      const result = await analyzePrompt.mutateAsync({
        prompt: prompt.trim(),
        type: selectedType,
        pair: pair || undefined,
        positionSize: positionSize || undefined,
        stopLoss: stopLoss || undefined,
        takeProfit: takeProfit || undefined,
      });
      setAnalysis(result);

      if (result.suggestedParams) {
        if (result.suggestedParams.pair && !pair) setPair(result.suggestedParams.pair);
        if (result.suggestedParams.positionSize && !positionSize) setPositionSize(String(result.suggestedParams.positionSize));
        if (result.suggestedParams.stopLoss && !stopLoss) setStopLoss(String(result.suggestedParams.stopLoss));
        if (result.suggestedParams.takeProfit && !takeProfit) setTakeProfit(String(result.suggestedParams.takeProfit));
        if (result.suggestedParams.maxDrawdown && !maxDrawdown) setMaxDrawdown(String(result.suggestedParams.maxDrawdown));
        if (result.suggestedParams.executionVenue && !executionVenue) setExecutionVenue(result.suggestedParams.executionVenue);
      }
    } catch (err: any) {
      console.error("Analysis failed:", err);
    }
  };

  const handleCreate = async () => {
    if (!isAuthenticated || !name.trim()) return;

    try {
      await createStrategy.mutateAsync({
        name: name.trim(),
        type: selectedType,
        status: "draft",
        description: analysis?.summary || prompt || undefined,
        pair: pair || undefined,
        positionSize: positionSize ? parseFloat(positionSize) : undefined,
        maxDrawdown: maxDrawdown ? parseFloat(maxDrawdown) : undefined,
        stopLoss: stopLoss ? parseFloat(stopLoss) : undefined,
        takeProfit: takeProfit ? parseFloat(takeProfit) : undefined,
        executionVenue: executionVenue || undefined,
        prompt: prompt || undefined,
        config: analysis ? { aiAnalysis: analysis } : undefined,
      });

      setSuccessMessage("Strategy created successfully!");
      setName("");
      setPrompt("");
      setPair("");
      setPositionSize("");
      setMaxDrawdown("");
      setStopLoss("");
      setTakeProfit("");
      setExecutionVenue("");
      setAnalysis(null);
      setTimeout(() => setSuccessMessage(""), 3000);
    } catch (err: any) {
      alert(err.message || "Failed to create strategy");
    }
  };

  return (
    <div className="space-y-6">
      {successMessage && (
        <div className="bg-[#8CF2C3]/10 border border-[#8CF2C3]/30 rounded-xl p-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
              <circle cx="9" cy="9" r="7" stroke="#8CF2C3" strokeWidth="1.5" />
              <path d="M6 9L8 11L12 7" stroke="#8CF2C3" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            <span className="text-[#8CF2C3] text-sm font-medium">{successMessage}</span>
          </div>
          <button onClick={() => onNavigate("strategies")} className="text-[#8CF2C3] text-xs font-mono tracking-wider hover:underline">
            VIEW STRATEGIES
          </button>
        </div>
      )}

      {!isAuthenticated && (
        <div className="bg-[#141414] border border-[#1a1a1a] rounded-xl p-6 text-center">
          <p className="text-[#999] text-sm font-mono mb-1">Connect your wallet to create strategies</p>
          <p className="text-[#555] text-xs font-mono">You can explore the builder, but saving requires authentication</p>
        </div>
      )}

      <div className="bg-[#0D0D0D] border border-[#1a1a1a] rounded-xl">
        <div className="p-5 border-b border-[#1a1a1a]">
          <h3 className="text-white font-bold text-sm tracking-wider uppercase mb-1">STRATEGY NAME</h3>
          <p className="text-[#555] text-xs font-mono">Give your strategy a descriptive name</p>
        </div>
        <div className="p-5">
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. SOL Grid Bot #1"
            className="w-full bg-[#0A0A0A] border border-[#1a1a1a] rounded-xl px-4 py-3 text-white text-sm font-mono placeholder:text-[#333] focus:outline-none focus:border-[#333] transition-colors"
          />
        </div>
      </div>

      <div className="bg-[#0D0D0D] border border-[#1a1a1a] rounded-xl">
        <div className="p-5 border-b border-[#1a1a1a]">
          <h3 className="text-white font-bold text-sm tracking-wider uppercase mb-1">STRATEGY TYPE</h3>
          <p className="text-[#555] text-xs font-mono">Select a strategy template or start from scratch</p>
        </div>
        <div className="p-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {strategyTypes.map((type) => (
              <button
                key={type.id}
                onClick={() => setSelectedType(type.id)}
                className={`text-left p-4 rounded-xl border transition-all ${
                  selectedType === type.id
                    ? "border-[#8CF2C3] bg-[#8CF2C3]/5"
                    : "border-[#1a1a1a] hover:border-[#333] bg-[#0A0A0A]"
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <span className={`font-bold text-sm tracking-wide ${selectedType === type.id ? "text-[#8CF2C3]" : "text-white"}`}>
                    {type.label}
                  </span>
                  {selectedType === type.id && (
                    <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                      <circle cx="8" cy="8" r="7" stroke="#8CF2C3" strokeWidth="1.5" />
                      <path d="M5 8L7 10L11 6" stroke="#8CF2C3" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  )}
                </div>
                <p className="text-[#666] text-[11px] font-mono leading-relaxed">{type.description}</p>
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="bg-[#0D0D0D] border border-[#1a1a1a] rounded-xl">
        <div className="p-5 border-b border-[#1a1a1a]">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-white font-bold text-sm tracking-wider uppercase mb-1">DESCRIBE YOUR STRATEGY</h3>
              <p className="text-[#555] text-xs font-mono">Use natural language to define your trading logic — AI will analyze it</p>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-[#8CF2C3] animate-pulse" />
              <span className="text-[#8CF2C3] text-[10px] font-mono tracking-wider">CLAUDE AI</span>
            </div>
          </div>
        </div>
        <div className="p-5">
          <textarea
            value={prompt}
            onChange={(e) => setPrompt(e.target.value.slice(0, 2000))}
            placeholder="Example: Buy SOL when RSI drops below 30 on the 4-hour chart, sell 50% of the position when price increases by 15%, and set a stop-loss at 8% below entry. Use a maximum position size of $5,000."
            className="w-full h-[160px] bg-[#0A0A0A] border border-[#1a1a1a] rounded-xl p-4 text-white text-sm font-mono placeholder:text-[#333] focus:outline-none focus:border-[#333] resize-none leading-relaxed transition-colors"
          />
          <div className="flex items-center justify-between mt-3">
            <span className="text-[#333] text-[10px] font-mono tracking-wider">{prompt.length} / 2000 CHARACTERS</span>
            <button
              onClick={handleAnalyze}
              disabled={!prompt.trim() || !isAuthenticated || analyzePrompt.isPending}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-bold tracking-wider uppercase transition-all ${
                prompt.trim() && isAuthenticated && !analyzePrompt.isPending
                  ? "bg-[#8CF2C3]/10 text-[#8CF2C3] border border-[#8CF2C3]/30 hover:bg-[#8CF2C3]/20"
                  : "bg-[#141414] text-[#333] border border-[#1a1a1a] cursor-not-allowed"
              }`}
            >
              {analyzePrompt.isPending ? (
                <>
                  <div className="w-3 h-3 border-2 border-[#8CF2C3]/30 border-t-[#8CF2C3] rounded-full animate-spin" />
                  ANALYZING...
                </>
              ) : (
                <>
                  <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                    <path d="M7 1L9 5L13 5.5L10 8.5L10.5 13L7 11L3.5 13L4 8.5L1 5.5L5 5L7 1Z" stroke="currentColor" strokeWidth="1" strokeLinejoin="round" />
                  </svg>
                  ANALYZE WITH AI
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      {analysis && (
        <div className="bg-[#0D0D0D] border border-[#8CF2C3]/20 rounded-xl overflow-hidden">
          <div className="flex items-center gap-3 p-5 border-b border-[#1a1a1a] bg-[#8CF2C3]/5">
            <div className="w-2 h-2 rounded-full bg-[#8CF2C3]" />
            <h3 className="text-[#8CF2C3] font-bold text-sm tracking-wider uppercase">AI ANALYSIS</h3>
            <span className="ml-auto text-[#8CF2C3]/60 text-[10px] font-mono tracking-wider">
              CONFIDENCE: {(analysis.confidence * 100).toFixed(0)}%
            </span>
          </div>

          <div className="p-5 border-b border-[#1a1a1a]">
            <h4 className="text-[#666] text-[10px] font-mono tracking-widest uppercase mb-2">STRATEGY SUMMARY</h4>
            <p className="text-[#ccc] text-sm font-mono leading-relaxed">{analysis.summary}</p>
          </div>

          <div className="p-5 border-b border-[#1a1a1a]">
            <h4 className="text-[#666] text-[10px] font-mono tracking-widest uppercase mb-2">RISK ASSESSMENT</h4>
            <p className="text-[#999] text-sm font-mono leading-relaxed">{analysis.riskAssessment}</p>
          </div>

          {analysis.signals.length > 0 && (
            <div className="p-5 border-b border-[#1a1a1a]">
              <h4 className="text-[#666] text-[10px] font-mono tracking-widest uppercase mb-3">GENERATED TRADE SIGNALS ({analysis.signals.length})</h4>
              <div className="space-y-2 max-h-[300px] overflow-y-auto">
                {analysis.signals.map((signal, i) => (
                  <div key={i} className="flex items-center gap-4 px-4 py-3 bg-[#0A0A0A] rounded-lg border border-[#141414]">
                    <span className={`text-xs font-mono font-bold w-10 ${signal.action === "buy" ? "text-[#8CF2C3]" : "text-red-400"}`}>
                      {signal.action.toUpperCase()}
                    </span>
                    <span className="text-white text-xs font-mono w-24">{signal.pair}</span>
                    <span className="text-[#999] text-xs font-mono flex-1">${signal.price.toFixed(2)}</span>
                    <span className="text-[#999] text-xs font-mono">${signal.size.toFixed(0)}</span>
                    <div className="w-16">
                      <div className="h-1.5 bg-[#141414] rounded-full overflow-hidden">
                        <div
                          className="h-full bg-[#8CF2C3] rounded-full"
                          style={{ width: `${signal.confidence * 100}%` }}
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {analysis.suggestedParams && Object.values(analysis.suggestedParams).some(v => v != null) && (
            <div className="p-5">
              <h4 className="text-[#666] text-[10px] font-mono tracking-widest uppercase mb-3">SUGGESTED PARAMETERS</h4>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {analysis.suggestedParams.pair && (
                  <div className="bg-[#0A0A0A] rounded-lg p-3 border border-[#141414]">
                    <span className="text-[#555] text-[9px] font-mono tracking-widest block mb-1">PAIR</span>
                    <span className="text-white text-sm font-mono">{analysis.suggestedParams.pair}</span>
                  </div>
                )}
                {analysis.suggestedParams.positionSize && (
                  <div className="bg-[#0A0A0A] rounded-lg p-3 border border-[#141414]">
                    <span className="text-[#555] text-[9px] font-mono tracking-widest block mb-1">POSITION</span>
                    <span className="text-white text-sm font-mono">${analysis.suggestedParams.positionSize}</span>
                  </div>
                )}
                {analysis.suggestedParams.stopLoss && (
                  <div className="bg-[#0A0A0A] rounded-lg p-3 border border-[#141414]">
                    <span className="text-[#555] text-[9px] font-mono tracking-widest block mb-1">STOP LOSS</span>
                    <span className="text-red-400 text-sm font-mono">{analysis.suggestedParams.stopLoss}%</span>
                  </div>
                )}
                {analysis.suggestedParams.takeProfit && (
                  <div className="bg-[#0A0A0A] rounded-lg p-3 border border-[#141414]">
                    <span className="text-[#555] text-[9px] font-mono tracking-widest block mb-1">TAKE PROFIT</span>
                    <span className="text-[#8CF2C3] text-sm font-mono">{analysis.suggestedParams.takeProfit}%</span>
                  </div>
                )}
                {analysis.suggestedParams.maxDrawdown && (
                  <div className="bg-[#0A0A0A] rounded-lg p-3 border border-[#141414]">
                    <span className="text-[#555] text-[9px] font-mono tracking-widest block mb-1">MAX DD</span>
                    <span className="text-[#FFB86B] text-sm font-mono">{analysis.suggestedParams.maxDrawdown}%</span>
                  </div>
                )}
                {analysis.suggestedParams.executionVenue && (
                  <div className="bg-[#0A0A0A] rounded-lg p-3 border border-[#141414]">
                    <span className="text-[#555] text-[9px] font-mono tracking-widest block mb-1">VENUE</span>
                    <span className="text-white text-sm font-mono">{analysis.suggestedParams.executionVenue}</span>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      )}

      {analyzePrompt.isError && (
        <div className="bg-red-500/10 border border-red-500/30 rounded-xl p-4">
          <p className="text-red-400 text-sm font-mono">
            AI analysis failed: {(analyzePrompt.error as Error)?.message || "Unknown error"}. You can still create the strategy manually.
          </p>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="bg-[#0D0D0D] border border-[#1a1a1a] rounded-xl">
          <div className="p-5 border-b border-[#1a1a1a]">
            <h3 className="text-white font-bold text-sm tracking-wider uppercase">PARAMETERS</h3>
          </div>
          <div className="p-5 space-y-4">
            <div>
              <label className="block text-[#666] text-[10px] font-mono tracking-widest uppercase mb-2">TRADING PAIR</label>
              <select
                value={pair}
                onChange={(e) => setPair(e.target.value)}
                className="w-full bg-[#0A0A0A] border border-[#1a1a1a] rounded-lg px-4 py-2.5 text-white text-sm font-mono focus:outline-none focus:border-[#333] appearance-none transition-colors"
              >
                <option value="">Select pair</option>
                <option value="SOL/USDC">SOL / USDC</option>
                <option value="SOL/USDT">SOL / USDT</option>
                <option value="RAY/USDC">RAY / USDC</option>
                <option value="JUP/USDC">JUP / USDC</option>
                <option value="BONK/USDC">BONK / USDC</option>
                <option value="WIF/USDC">WIF / USDC</option>
                <option value="JTO/USDC">JTO / USDC</option>
                <option value="ORCA/USDC">ORCA / USDC</option>
                <option value="PYTH/USDC">PYTH / USDC</option>
                <option value="HNT/USDC">HNT / USDC</option>
                <option value="RENDER/USDC">RENDER / USDC</option>
              </select>
              {currentPrice && (
                <div className="mt-2 flex items-center gap-2 px-3 py-2 bg-[#0A0A0A] rounded-lg border border-[#141414]">
                  <div className="w-1.5 h-1.5 rounded-full bg-[#8CF2C3] animate-pulse" />
                  <span className="text-[#666] text-[10px] font-mono tracking-wider">LIVE</span>
                  <span className="text-white text-sm font-mono font-bold">
                    ${currentPrice.usd < 0.01 ? currentPrice.usd.toFixed(8) : currentPrice.usd.toFixed(2)}
                  </span>
                  {currentPrice.usd_24h_change != null && (
                    <span className={`text-[10px] font-mono ${currentPrice.usd_24h_change >= 0 ? "text-[#8CF2C3]" : "text-red-400"}`}>
                      {currentPrice.usd_24h_change >= 0 ? "+" : ""}{currentPrice.usd_24h_change.toFixed(2)}%
                    </span>
                  )}
                </div>
              )}
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[#666] text-[10px] font-mono tracking-widest uppercase mb-2">POSITION SIZE ($)</label>
                <input type="number" value={positionSize} onChange={(e) => setPositionSize(e.target.value)} placeholder="0.00" className="w-full bg-[#0A0A0A] border border-[#1a1a1a] rounded-lg px-4 py-2.5 text-white text-sm font-mono placeholder:text-[#333] focus:outline-none focus:border-[#333] transition-colors" />
              </div>
              <div>
                <label className="block text-[#666] text-[10px] font-mono tracking-widest uppercase mb-2">MAX DRAWDOWN %</label>
                <input type="number" value={maxDrawdown} onChange={(e) => setMaxDrawdown(e.target.value)} placeholder="0.00" className="w-full bg-[#0A0A0A] border border-[#1a1a1a] rounded-lg px-4 py-2.5 text-white text-sm font-mono placeholder:text-[#333] focus:outline-none focus:border-[#333] transition-colors" />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[#666] text-[10px] font-mono tracking-widest uppercase mb-2">STOP LOSS %</label>
                <input type="number" value={stopLoss} onChange={(e) => setStopLoss(e.target.value)} placeholder="0.00" className="w-full bg-[#0A0A0A] border border-[#1a1a1a] rounded-lg px-4 py-2.5 text-white text-sm font-mono placeholder:text-[#333] focus:outline-none focus:border-[#333] transition-colors" />
              </div>
              <div>
                <label className="block text-[#666] text-[10px] font-mono tracking-widest uppercase mb-2">TAKE PROFIT %</label>
                <input type="number" value={takeProfit} onChange={(e) => setTakeProfit(e.target.value)} placeholder="0.00" className="w-full bg-[#0A0A0A] border border-[#1a1a1a] rounded-lg px-4 py-2.5 text-white text-sm font-mono placeholder:text-[#333] focus:outline-none focus:border-[#333] transition-colors" />
              </div>
            </div>
            <div>
              <label className="block text-[#666] text-[10px] font-mono tracking-widest uppercase mb-2">EXECUTION VENUE</label>
              <div className="flex gap-2 flex-wrap">
                {venues.map((venue) => (
                  <button
                    key={venue}
                    onClick={() => setExecutionVenue(executionVenue === venue ? "" : venue)}
                    className={`px-3 py-1.5 rounded-lg text-[10px] font-mono tracking-widest transition-colors ${
                      executionVenue === venue
                        ? "bg-[#8CF2C3]/10 text-[#8CF2C3] border border-[#8CF2C3]/30"
                        : "bg-[#0A0A0A] border border-[#1a1a1a] text-[#555] hover:border-[#333] hover:text-white"
                    }`}
                  >
                    {venue}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="bg-[#0D0D0D] border border-[#1a1a1a] rounded-xl flex flex-col">
          <div className="flex items-center justify-between p-5 border-b border-[#1a1a1a]">
            <h3 className="text-white font-bold text-sm tracking-wider uppercase">STRATEGY SUMMARY</h3>
          </div>
          <div className="flex-1 p-5">
            {name.trim() ? (
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-[#666] text-xs font-mono">NAME</span>
                  <span className="text-white text-xs font-mono">{name}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#666] text-xs font-mono">TYPE</span>
                  <span className="text-white text-xs font-mono uppercase">{selectedType}</span>
                </div>
                {pair && <div className="flex justify-between"><span className="text-[#666] text-xs font-mono">PAIR</span><span className="text-white text-xs font-mono">{pair}</span></div>}
                {positionSize && <div className="flex justify-between"><span className="text-[#666] text-xs font-mono">POSITION</span><span className="text-white text-xs font-mono">${positionSize}</span></div>}
                {stopLoss && <div className="flex justify-between"><span className="text-[#666] text-xs font-mono">STOP LOSS</span><span className="text-red-400 text-xs font-mono">{stopLoss}%</span></div>}
                {takeProfit && <div className="flex justify-between"><span className="text-[#666] text-xs font-mono">TAKE PROFIT</span><span className="text-[#8CF2C3] text-xs font-mono">{takeProfit}%</span></div>}
                {executionVenue && <div className="flex justify-between"><span className="text-[#666] text-xs font-mono">VENUE</span><span className="text-white text-xs font-mono">{executionVenue}</span></div>}
                {analysis && (
                  <div className="flex justify-between">
                    <span className="text-[#666] text-xs font-mono">AI CONFIDENCE</span>
                    <span className="text-[#8CF2C3] text-xs font-mono">{(analysis.confidence * 100).toFixed(0)}%</span>
                  </div>
                )}
                <div className="border-t border-[#1a1a1a] pt-3 mt-4">
                  <span className="text-[#555] text-[10px] font-mono tracking-wider">STATUS: DRAFT</span>
                </div>
              </div>
            ) : (
              <div className="h-full flex items-center justify-center">
                <div className="text-center">
                  <svg width="48" height="48" viewBox="0 0 48 48" fill="none" className="mx-auto mb-4">
                    <rect x="6" y="10" width="36" height="28" rx="4" stroke="#1a1a1a" strokeWidth="1.5" strokeDasharray="4 3" />
                    <path d="M12 30L20 22L26 28L36 16" stroke="#1a1a1a" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                  <p className="text-[#555] text-sm font-mono mb-1">Enter a name to preview</p>
                  <p className="text-[#333] text-xs font-mono">Configure your strategy parameters</p>
                </div>
              </div>
            )}
          </div>
          <div className="p-5 border-t border-[#1a1a1a]">
            <button
              onClick={handleCreate}
              disabled={!isAuthenticated || !name.trim() || createStrategy.isPending}
              className={`w-full flex items-center justify-center gap-2 px-5 py-3 font-bold text-sm rounded-lg tracking-wider uppercase transition-all ${
                isAuthenticated && name.trim() && !createStrategy.isPending
                  ? "bg-[#8CF2C3] text-[#0D0D0D] hover:bg-[#6BD4A5]"
                  : "bg-[#141414] text-[#333] cursor-not-allowed"
              }`}
            >
              {createStrategy.isPending ? (
                <div className="w-4 h-4 border-2 border-[#333] border-t-transparent rounded-full animate-spin" />
              ) : (
                <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                  <path d="M7 1L13 4V10L7 13L1 10V4L7 1Z" stroke="currentColor" strokeWidth="1.2" />
                </svg>
              )}
              {createStrategy.isPending ? "CREATING..." : "CREATE STRATEGY"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
