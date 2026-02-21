import { useState } from "react";
import { useLocation } from "wouter";
import { useWalletModal } from "@solana/wallet-adapter-react-ui";
import { useWalletAuth } from "../hooks/useWalletAuth";
import DashboardOverview from "../components/dashboard/DashboardOverview";
import DashboardStrategies from "../components/dashboard/DashboardStrategies";
import DashboardBuilder from "../components/dashboard/DashboardBuilder";
import DashboardAnalytics from "../components/dashboard/DashboardAnalytics";
import DashboardSettings from "../components/dashboard/DashboardSettings";

type DashboardTab = "overview" | "strategies" | "builder" | "analytics" | "settings";

const navItems: { id: DashboardTab; label: string; icon: JSX.Element }[] = [
  {
    id: "overview",
    label: "Overview",
    icon: (
      <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
        <rect x="2" y="2" width="6" height="6" rx="1.5" stroke="currentColor" strokeWidth="1.4" />
        <rect x="10" y="2" width="6" height="6" rx="1.5" stroke="currentColor" strokeWidth="1.4" />
        <rect x="2" y="10" width="6" height="6" rx="1.5" stroke="currentColor" strokeWidth="1.4" />
        <rect x="10" y="10" width="6" height="6" rx="1.5" stroke="currentColor" strokeWidth="1.4" />
      </svg>
    ),
  },
  {
    id: "strategies",
    label: "Strategies",
    icon: (
      <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
        <path d="M3 13L7 9L10 12L15 5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M12 5H15V8" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    ),
  },
  {
    id: "builder",
    label: "Strategy Builder",
    icon: (
      <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
        <rect x="3" y="3" width="12" height="12" rx="2" stroke="currentColor" strokeWidth="1.4" />
        <path d="M6 9H12M9 6V12" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    id: "analytics",
    label: "Analytics",
    icon: (
      <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
        <path d="M3 15V10" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
        <path d="M7 15V7" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
        <path d="M11 15V9" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
        <path d="M15 15V4" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    id: "settings",
    label: "Settings",
    icon: (
      <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
        <circle cx="9" cy="9" r="2.5" stroke="currentColor" strokeWidth="1.4" />
        <path d="M9 2V4M9 14V16M2 9H4M14 9H16M4.2 4.2L5.6 5.6M12.4 12.4L13.8 13.8M13.8 4.2L12.4 5.6M5.6 12.4L4.2 13.8" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
      </svg>
    ),
  },
];

function truncateAddress(addr: string) {
  return `${addr.slice(0, 4)}...${addr.slice(-4)}`;
}

export default function AppPage() {
  const [activeTab, setActiveTab] = useState<DashboardTab>("overview");
  const [, setLocation] = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { setVisible } = useWalletModal();
  const { isAuthenticated, walletAddress, disconnect, connected, connectAndSign, isLoading, authError } = useWalletAuth();

  const handleWalletClick = () => {
    if (connected && isAuthenticated) {
      disconnect();
    } else if (connected && !isAuthenticated) {
      connectAndSign();
    } else {
      setVisible(true);
    }
  };

  const renderContent = () => {
    switch (activeTab) {
      case "overview":
        return <DashboardOverview onNavigate={setActiveTab} isAuthenticated={isAuthenticated} />;
      case "strategies":
        return <DashboardStrategies onNavigate={setActiveTab} isAuthenticated={isAuthenticated} />;
      case "builder":
        return <DashboardBuilder isAuthenticated={isAuthenticated} onNavigate={setActiveTab} />;
      case "analytics":
        return <DashboardAnalytics isAuthenticated={isAuthenticated} />;
      case "settings":
        return <DashboardSettings isAuthenticated={isAuthenticated} walletAddress={walletAddress} onConnect={() => setVisible(true)} onDisconnect={disconnect} />;
    }
  };

  return (
    <div className="min-h-screen bg-[#0A0A0A] flex">
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/60 z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <aside
        className={`fixed lg:static inset-y-0 left-0 z-50 w-[260px] bg-[#0D0D0D] border-r border-[#1a1a1a] flex flex-col transition-transform duration-300 lg:translate-x-0 ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="h-[64px] flex items-center px-5 border-b border-[#1a1a1a]">
          <a href="/" onClick={(e) => { e.preventDefault(); setLocation("/"); }} className="flex items-center gap-2.5">
            <img src="/logo.png" alt="Stratify" className="w-8 h-8 rounded-lg" />
            <div className="flex flex-col leading-none">
              <span className="text-white font-bold text-base tracking-wider">Stratify</span>
              <span className="text-[#8CF2C3] text-[8px] font-semibold tracking-[0.3em] uppercase">PROTOCOL</span>
            </div>
          </a>
        </div>

        <nav className="flex-1 py-4 px-3 space-y-1 overflow-y-auto">
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => { setActiveTab(item.id); setSidebarOpen(false); }}
              className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-sm font-medium tracking-wide transition-all ${
                activeTab === item.id
                  ? "bg-[#8CF2C3]/10 text-[#8CF2C3]"
                  : "text-[#777] hover:text-white hover:bg-[#141414]"
              }`}
            >
              {item.icon}
              {item.label}
            </button>
          ))}
        </nav>

        <div className="p-4 border-t border-[#1a1a1a]">
          <div className="flex items-center gap-2 mb-3">
            <div className="w-2 h-2 rounded-full bg-[#8CF2C3] animate-pulse" />
            <span className="text-[#8CF2C3] text-[10px] font-mono tracking-widest uppercase">SOLANA MAINNET</span>
          </div>
          {isAuthenticated && walletAddress && (
            <div className="text-[#555] text-[10px] font-mono tracking-wider mb-1">
              {truncateAddress(walletAddress)}
            </div>
          )}
          <div className="text-[#333] text-[10px] font-mono tracking-wider">v1.0.0</div>
        </div>
      </aside>

      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-[64px] bg-[#0D0D0D] border-b border-[#1a1a1a] flex items-center justify-between px-4 lg:px-6 flex-shrink-0">
          <div className="flex items-center gap-3">
            <button
              className="lg:hidden text-[#999] hover:text-white transition-colors p-1"
              onClick={() => setSidebarOpen(true)}
            >
              <svg width="22" height="22" viewBox="0 0 22 22" fill="none" stroke="currentColor" strokeWidth="1.8">
                <path d="M3 6H19M3 11H19M3 16H19" strokeLinecap="round" />
              </svg>
            </button>
            <h1 className="text-white font-bold text-base lg:text-lg tracking-wider uppercase">
              {navItems.find((i) => i.id === activeTab)?.label}
            </h1>
          </div>

          <div className="relative flex items-center gap-3">
            <button className="hidden sm:flex items-center gap-2 px-3 py-1.5 bg-[#141414] border border-[#1a1a1a] rounded-lg text-[#999] text-xs font-mono hover:border-[#333] transition-colors">
              <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                <circle cx="7" cy="7" r="5.5" stroke="currentColor" strokeWidth="1.2" />
                <path d="M7 4V7L9 9" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
              </svg>
              MAINNET
            </button>
            <button
              onClick={handleWalletClick}
              disabled={isLoading}
              className={`flex items-center gap-2 px-4 py-2 font-bold text-xs rounded-lg tracking-wider uppercase transition-colors ${
                isAuthenticated
                  ? "bg-[#141414] border border-[#8CF2C3]/30 text-[#8CF2C3] hover:bg-[#1a1a1a]"
                  : connected && !isAuthenticated
                    ? "bg-[#8CF2C3]/80 text-[#0D0D0D] hover:bg-[#8CF2C3] border border-[#8CF2C3]"
                    : "bg-[#8CF2C3] text-[#0D0D0D] hover:bg-[#6BD4A5]"
              }`}
            >
              {isLoading ? (
                <>
                  <div className="w-3 h-3 border-2 border-current border-t-transparent rounded-full animate-spin" />
                  CONNECTING...
                </>
              ) : isAuthenticated && walletAddress ? (
                <>
                  <div className="w-2 h-2 rounded-full bg-[#8CF2C3]" />
                  {truncateAddress(walletAddress)}
                </>
              ) : connected ? (
                <>
                  <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                    <path d="M7 1L12 4V10L7 13L2 10V4L7 1Z" stroke="currentColor" strokeWidth="1.3" />
                  </svg>
                  SIGN IN
                </>
              ) : (
                <>
                  <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                    <rect x="2" y="5" width="10" height="7" rx="1.5" stroke="currentColor" strokeWidth="1.3" />
                    <path d="M4 5V4C4 2.34 5.34 1 7 1C8.66 1 10 2.34 10 4V5" stroke="currentColor" strokeWidth="1.3" />
                  </svg>
                  CONNECT WALLET
                </>
              )}
            </button>
            {authError && (
              <div className="absolute top-full right-0 mt-2 px-3 py-2 bg-red-500/10 border border-red-500/20 rounded-lg max-w-[250px]">
                <p className="text-red-400 text-[10px] font-mono">{authError}</p>
              </div>
            )}
          </div>
        </header>

        <main className="flex-1 overflow-y-auto p-4 lg:p-6">
          {renderContent()}
        </main>
      </div>
    </div>
  );
}
