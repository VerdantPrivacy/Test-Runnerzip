import { useQuery } from "@tanstack/react-query";
import { settingsQuery, useUpdateSettings } from "../../lib/api";
import type { UserSettings } from "@shared/schema";

interface Props {
  isAuthenticated: boolean;
  walletAddress: string | null;
  onConnect: () => void;
  onDisconnect: () => void;
}

function truncateAddress(addr: string) {
  return `${addr.slice(0, 6)}...${addr.slice(-4)}`;
}

const notificationItems = [
  { key: "strategyAlerts", label: "Strategy Execution Alerts", description: "Receive alerts when a strategy executes a trade" },
  { key: "riskWarnings", label: "Risk Threshold Warnings", description: "Get notified when risk parameters are breached" },
  { key: "performanceReports", label: "Performance Reports", description: "Daily and weekly performance summary reports" },
  { key: "systemMaintenance", label: "System Maintenance", description: "Notifications about scheduled maintenance windows" },
];

export default function DashboardSettings({ isAuthenticated, walletAddress, onConnect, onDisconnect }: Props) {
  const { data: settings } = useQuery({ ...settingsQuery, enabled: isAuthenticated });
  const updateSettings = useUpdateSettings();

  const currentSettings = settings as UserSettings | undefined;

  const handleSettingChange = (key: string, value: string) => {
    updateSettings.mutate({ [key]: value });
  };

  const handleNotificationToggle = (key: string) => {
    const currentNotifs = currentSettings?.notifications as Record<string, boolean> ?? {};
    const updated = { ...currentNotifs, [key]: !currentNotifs[key] };
    updateSettings.mutate({ notifications: updated });
  };

  return (
    <div className="space-y-6 max-w-[900px]">
      <div className="bg-[#0D0D0D] border border-[#1a1a1a] rounded-xl">
        <div className="p-5 border-b border-[#1a1a1a]">
          <h3 className="text-white font-bold text-sm tracking-wider uppercase mb-1">WALLET CONNECTION</h3>
          <p className="text-[#555] text-xs font-mono">Connect your Solana wallet to access the platform</p>
        </div>
        <div className="p-5">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-4 bg-[#0A0A0A] border border-[#1a1a1a] rounded-xl">
            <div className="flex items-center gap-3">
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${isAuthenticated ? "bg-[#8CF2C3]/10 border border-[#8CF2C3]/30" : "bg-[#141414] border border-[#1a1a1a]"}`}>
                {isAuthenticated ? (
                  <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
                    <circle cx="9" cy="9" r="6" stroke="#8CF2C3" strokeWidth="1.3" />
                    <path d="M6 9L8 11L12 7" stroke="#8CF2C3" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                ) : (
                  <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
                    <rect x="2" y="5" width="14" height="10" rx="2" stroke="#555" strokeWidth="1.3" />
                    <path d="M5 5V4C5 2.9 5.9 2 7 2H11C12.1 2 13 2.9 13 4V5" stroke="#555" strokeWidth="1.3" />
                    <circle cx="9" cy="10" r="1.5" stroke="#555" strokeWidth="1.3" />
                  </svg>
                )}
              </div>
              <div>
                <p className="text-white text-sm font-medium">
                  {isAuthenticated && walletAddress ? truncateAddress(walletAddress) : "No wallet connected"}
                </p>
                <p className="text-[#555] text-xs font-mono">
                  {isAuthenticated ? "Connected via Phantom / Solflare" : "Connect to deploy and manage strategies"}
                </p>
              </div>
            </div>
            <button
              onClick={isAuthenticated ? onDisconnect : onConnect}
              className={`px-5 py-2.5 font-bold text-xs rounded-lg tracking-wider uppercase transition-colors ${
                isAuthenticated
                  ? "bg-red-500/10 text-red-400 hover:bg-red-500/20 border border-red-500/20"
                  : "bg-[#8CF2C3] text-[#0D0D0D] hover:bg-[#6BD4A5]"
              }`}
            >
              {isAuthenticated ? "DISCONNECT" : "CONNECT WALLET"}
            </button>
          </div>
        </div>
      </div>

      <div className="bg-[#0D0D0D] border border-[#1a1a1a] rounded-xl">
        <div className="p-5 border-b border-[#1a1a1a]">
          <h3 className="text-white font-bold text-sm tracking-wider uppercase mb-1">NETWORK CONFIGURATION</h3>
          <p className="text-[#555] text-xs font-mono">Configure your preferred network settings</p>
        </div>
        <div className="p-5 space-y-4">
          <div>
            <label className="block text-[#666] text-[10px] font-mono tracking-widest uppercase mb-2">NETWORK</label>
            <div className="flex gap-2">
              {["mainnet", "devnet"].map((net) => (
                <button
                  key={net}
                  onClick={() => isAuthenticated && handleSettingChange("network", net)}
                  className={`px-4 py-2 rounded-lg text-xs font-mono tracking-widest transition-colors ${
                    (currentSettings?.network ?? "mainnet") === net
                      ? "bg-[#8CF2C3]/10 text-[#8CF2C3] border border-[#8CF2C3]/30"
                      : "bg-[#0A0A0A] text-[#555] border border-[#1a1a1a] hover:border-[#333]"
                  }`}
                >
                  {net.toUpperCase()}
                </button>
              ))}
            </div>
          </div>
          <div>
            <label className="block text-[#666] text-[10px] font-mono tracking-widest uppercase mb-2">RPC ENDPOINT</label>
            <select
              value={currentSettings?.rpcEndpoint ?? "default"}
              onChange={(e) => isAuthenticated && handleSettingChange("rpcEndpoint", e.target.value)}
              className="w-full bg-[#0A0A0A] border border-[#1a1a1a] rounded-lg px-4 py-2.5 text-white text-sm font-mono focus:outline-none focus:border-[#333] appearance-none transition-colors"
            >
              <option value="default">Stratify Default (Recommended)</option>
              <option value="custom">Custom RPC</option>
            </select>
          </div>
          <div>
            <label className="block text-[#666] text-[10px] font-mono tracking-widest uppercase mb-2">PRIORITY FEE</label>
            <div className="flex gap-2">
              {["auto", "low", "medium", "high"].map((fee) => (
                <button
                  key={fee}
                  onClick={() => isAuthenticated && handleSettingChange("priorityFee", fee)}
                  className={`px-3 py-1.5 rounded-lg text-[10px] font-mono tracking-widest transition-colors ${
                    (currentSettings?.priorityFee ?? "auto") === fee
                      ? "bg-[#8CF2C3]/10 text-[#8CF2C3] border border-[#8CF2C3]/30"
                      : "bg-[#0A0A0A] text-[#555] border border-[#1a1a1a] hover:border-[#333]"
                  }`}
                >
                  {fee.toUpperCase()}
                </button>
              ))}
            </div>
          </div>
          <div>
            <label className="block text-[#666] text-[10px] font-mono tracking-widest uppercase mb-2">SLIPPAGE TOLERANCE</label>
            <div className="flex gap-2">
              {["0.1%", "0.5%", "1.0%", "2.0%"].map((val) => (
                <button
                  key={val}
                  onClick={() => isAuthenticated && handleSettingChange("slippage", val)}
                  className={`px-3 py-1.5 rounded-lg text-[10px] font-mono tracking-widest transition-colors ${
                    (currentSettings?.slippage ?? "0.5%") === val
                      ? "bg-[#8CF2C3]/10 text-[#8CF2C3] border border-[#8CF2C3]/30"
                      : "bg-[#0A0A0A] text-[#555] border border-[#1a1a1a] hover:border-[#333]"
                  }`}
                >
                  {val}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="bg-[#0D0D0D] border border-[#1a1a1a] rounded-xl">
        <div className="p-5 border-b border-[#1a1a1a]">
          <h3 className="text-white font-bold text-sm tracking-wider uppercase mb-1">NOTIFICATIONS</h3>
          <p className="text-[#555] text-xs font-mono">Manage your notification preferences</p>
        </div>
        <div className="divide-y divide-[#1a1a1a]">
          {notificationItems.map((item) => {
            const notifs = currentSettings?.notifications as Record<string, boolean> | undefined;
            const isEnabled = notifs?.[item.key] ?? false;
            return (
              <div key={item.key} className="flex items-center justify-between p-5">
                <div>
                  <p className="text-white text-sm font-medium mb-0.5">{item.label}</p>
                  <p className="text-[#555] text-xs font-mono">{item.description}</p>
                </div>
                <button
                  onClick={() => isAuthenticated && handleNotificationToggle(item.key)}
                  className={`w-10 h-6 rounded-full relative flex-shrink-0 transition-colors ${
                    isEnabled ? "bg-[#8CF2C3]" : "bg-[#1a1a1a]"
                  }`}
                >
                  <div className={`w-4 h-4 rounded-full absolute top-1 transition-all ${
                    isEnabled ? "right-1 bg-[#0D0D0D]" : "left-1 bg-[#555]"
                  }`} />
                </button>
              </div>
            );
          })}
        </div>
      </div>

      <div className="bg-[#0D0D0D] border border-[#1a1a1a] rounded-xl">
        <div className="p-5 border-b border-[#1a1a1a]">
          <h3 className="text-white font-bold text-sm tracking-wider uppercase mb-1">DISPLAY PREFERENCES</h3>
          <p className="text-[#555] text-xs font-mono">Customize your dashboard appearance</p>
        </div>
        <div className="p-5 space-y-4">
          <div>
            <label className="block text-[#666] text-[10px] font-mono tracking-widest uppercase mb-2">BASE CURRENCY</label>
            <select
              value={currentSettings?.baseCurrency ?? "usd"}
              onChange={(e) => isAuthenticated && handleSettingChange("baseCurrency", e.target.value)}
              className="w-full sm:w-[200px] bg-[#0A0A0A] border border-[#1a1a1a] rounded-lg px-4 py-2.5 text-white text-sm font-mono focus:outline-none focus:border-[#333] appearance-none transition-colors"
            >
              <option value="usd">USD</option>
              <option value="eur">EUR</option>
              <option value="sol">SOL</option>
            </select>
          </div>
          <div>
            <label className="block text-[#666] text-[10px] font-mono tracking-widest uppercase mb-2">TIMEZONE</label>
            <select
              value={currentSettings?.timezone ?? "utc"}
              onChange={(e) => isAuthenticated && handleSettingChange("timezone", e.target.value)}
              className="w-full sm:w-[300px] bg-[#0A0A0A] border border-[#1a1a1a] rounded-lg px-4 py-2.5 text-white text-sm font-mono focus:outline-none focus:border-[#333] appearance-none transition-colors"
            >
              <option value="utc">UTC (Coordinated Universal Time)</option>
              <option value="est">EST (Eastern Standard Time)</option>
              <option value="pst">PST (Pacific Standard Time)</option>
              <option value="gmt">GMT (Greenwich Mean Time)</option>
              <option value="jst">JST (Japan Standard Time)</option>
              <option value="wib">WIB (Western Indonesian Time)</option>
            </select>
          </div>
        </div>
      </div>

      <div className="bg-[#0D0D0D] border border-[#1a1a1a] rounded-xl">
        <div className="p-5 border-b border-[#1a1a1a]">
          <h3 className="text-white font-bold text-sm tracking-wider uppercase mb-1">API ACCESS</h3>
          <p className="text-[#555] text-xs font-mono">Manage API keys for programmatic access</p>
        </div>
        <div className="p-5">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-4 bg-[#0A0A0A] border border-[#1a1a1a] rounded-xl">
            <div>
              <p className="text-white text-sm font-medium mb-0.5">
                {isAuthenticated ? "API access available" : "No API keys generated"}
              </p>
              <p className="text-[#555] text-xs font-mono">
                {isAuthenticated ? "Generate API keys for programmatic trading" : "Connect your wallet first to generate API keys"}
              </p>
            </div>
            <button
              className={`px-4 py-2 font-bold text-xs rounded-lg tracking-wider uppercase transition-colors ${
                isAuthenticated
                  ? "bg-[#141414] border border-[#1a1a1a] text-white hover:border-[#333]"
                  : "bg-[#141414] border border-[#1a1a1a] text-[#333] cursor-not-allowed"
              }`}
              disabled={!isAuthenticated}
            >
              GENERATE KEY
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
