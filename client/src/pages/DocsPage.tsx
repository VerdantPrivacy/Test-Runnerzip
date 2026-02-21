import { useState } from "react";
import { useLocation } from "wouter";
import { type MouseEvent } from "react";
import Navbar from "../components/sections/Navbar";
import Footer from "../components/sections/Footer";

interface DocSection {
  id: string;
  title: string;
  content: string[];
}

const sections: DocSection[] = [
  {
    id: "overview",
    title: "Platform Overview",
    content: [
      "Stratify is a decentralized strategy infrastructure protocol built on the Solana blockchain. The platform enables users to design, backtest, deploy, and monitor automated trading strategies across decentralized exchanges (DEXs) and centralized exchanges (CEXs) from a single unified interface.",
      "The core value proposition is accessibility: users define their trading logic using natural language, and the Stratify engine translates that intent into executable strategy code. This eliminates the need for users to write custom smart contracts, manage server infrastructure, or integrate with multiple exchange APIs independently.",
      "Stratify operates as a non-custodial protocol. Users retain full ownership of their assets at all times. Strategies execute through on-chain programs that interact with liquidity pools and order books directly, with all transactions verifiable on the Solana blockchain.",
    ],
  },
  {
    id: "architecture",
    title: "System Architecture",
    content: [
      "The Stratify protocol is composed of four primary subsystems: the Strategy Engine, the Execution Layer, the Risk Management Module, and the Analytics Dashboard. Each subsystem operates independently but communicates through a shared event bus for real-time coordination.",
      "The Strategy Engine is responsible for parsing natural language inputs, generating strategy logic, and compiling it into executable Solana programs. It utilizes a domain-specific language (DSL) optimized for expressing common trading patterns such as grid trading, dollar-cost averaging, mean reversion, and momentum-based strategies.",
      "The Execution Layer connects to Solana's transaction processing pipeline through dedicated RPC nodes and validator clusters. This infrastructure ensures sub-250ms execution latency from signal generation to on-chain confirmation. The layer supports atomic multi-instruction transactions, enabling complex strategies that require multiple operations to execute as a single unit.",
      "The Risk Management Module provides real-time position monitoring, exposure limits, stop-loss enforcement, and portfolio-level risk metrics. It operates as an independent guard rail that can pause or terminate strategy execution if predefined risk parameters are breached.",
      "The Analytics Dashboard delivers real-time and historical performance data, including profit and loss (PnL), win rate, maximum drawdown, Sharpe ratio, and execution quality metrics. All data is derived from on-chain transactions, ensuring accuracy and transparency.",
    ],
  },
  {
    id: "strategy-builder",
    title: "Strategy Builder",
    content: [
      "The Strategy Builder is the primary interface for creating automated trading strategies. Users describe their desired trading behavior using natural language prompts. The system interprets these prompts, generates the corresponding strategy logic, and presents it for review before deployment.",
      "Supported strategy types include: market making, arbitrage, trend following, mean reversion, grid trading, dollar-cost averaging (DCA), and custom composite strategies that combine multiple approaches.",
      "Each strategy is defined by a set of configurable parameters: entry conditions, exit conditions, position sizing rules, risk limits, target assets, and execution venues. Users can modify these parameters at any time, even after deployment, without redeploying the underlying strategy program.",
      "The Builder includes a visual backtesting module that allows users to test their strategies against historical market data. Backtesting results include detailed performance metrics, trade-by-trade logs, and equity curve visualizations. This enables users to evaluate and refine their strategies before committing real capital.",
    ],
  },
  {
    id: "execution-engine",
    title: "Execution Engine",
    content: [
      "The Execution Engine is the runtime environment that powers live strategy operations. It is designed for high throughput and low latency, leveraging Solana's parallel transaction processing capabilities to execute multiple strategy signals concurrently.",
      "Execution is performed through a network of dedicated validator nodes that maintain persistent connections to Solana's leader schedule. This ensures that strategy transactions are included in blocks with minimal delay, targeting consistent sub-250ms end-to-end latency.",
      "The engine supports execution across multiple venues simultaneously. For DEX trades, it integrates with major Solana-based protocols including Raydium, Orca, Jupiter, and Phoenix. For CEX trades, it connects through secure API bridges to supported centralized exchanges.",
      "Smart order routing (SOR) is applied automatically to all trades. The SOR algorithm evaluates available liquidity across all connected venues and routes orders to minimize slippage and execution costs. For large orders, the engine splits execution across multiple venues and time intervals to reduce market impact.",
      "All execution events are logged on-chain with full transparency. Users can audit every trade, including the exact timestamp, execution price, venue, and associated fees.",
    ],
  },
  {
    id: "infrastructure",
    title: "Infrastructure",
    content: [
      "Stratify's infrastructure is purpose-built for high-frequency DeFi operations. The platform maintains a network of geographically distributed RPC nodes and validator clusters optimized for Solana's consensus mechanism.",
      "The infrastructure layer provides: dedicated transaction processing pipelines with priority fee management, real-time mempool monitoring for MEV protection, automatic failover across redundant node clusters, and continuous uptime monitoring with a target SLA of 99.9%.",
      "Data infrastructure includes real-time price feeds from multiple oracle providers (Pyth, Switchboard), historical market data storage with millisecond-resolution tick data, and a time-series database for strategy performance analytics.",
      "Security infrastructure encompasses hardware security modules (HSMs) for key management, encrypted communication channels between all system components, and regular third-party security audits of all smart contract code.",
    ],
  },
  {
    id: "governance",
    title: "Governance & DAO",
    content: [
      "Stratify is designed to transition toward full decentralized governance through a DAO (Decentralized Autonomous Organization) structure. The governance framework enables token holders to participate in protocol-level decisions including fee structures, supported assets, infrastructure upgrades, and treasury management.",
      "The governance process follows a structured proposal lifecycle: Discussion (community forum), Draft Proposal (formal specification), Voting Period (on-chain token-weighted voting), and Execution (automatic implementation of approved proposals through timelock contracts).",
      "Governance scope includes: protocol fee parameters, strategy marketplace curation, infrastructure provider selection, treasury allocation for grants and development, and protocol upgrade approvals.",
      "The tokenomics model is designed to align incentives between strategy creators, liquidity providers, infrastructure operators, and governance participants. Detailed tokenomics documentation will be published prior to the governance launch.",
    ],
  },
  {
    id: "security",
    title: "Security Model",
    content: [
      "Security is a foundational design principle of the Stratify protocol. The security model operates on a defense-in-depth approach with multiple independent layers of protection.",
      "Smart Contract Security: All on-chain programs undergo formal verification and are audited by independent security firms before deployment. The protocol uses upgradeable program patterns with timelock delays to ensure that any changes are transparent and reviewable by the community before taking effect.",
      "Operational Security: The platform implements runtime invariant monitoring that continuously validates the correctness of on-chain state. Automated circuit breakers can pause strategy execution within seconds if anomalous behavior is detected. All administrative operations require multi-signature authorization.",
      "User Security: The protocol is fully non-custodial. Users sign all transactions with their own wallets, and no private keys are stored or transmitted by the platform. Strategy permissions are scoped to specific operations, preventing unauthorized access to user funds.",
      "Infrastructure Security: All communication between system components is encrypted using TLS 1.3. RPC endpoints are protected against DDoS attacks through rate limiting and traffic analysis. Infrastructure access requires hardware-based two-factor authentication.",
    ],
  },
  {
    id: "api",
    title: "API Reference",
    content: [
      "The Stratify API provides programmatic access to all platform capabilities. The API follows RESTful conventions and returns JSON-formatted responses. Authentication is performed using API keys issued through the platform dashboard.",
      "Core API endpoints include: POST /api/strategies (create a new strategy), GET /api/strategies/:id (retrieve strategy details), PUT /api/strategies/:id (update strategy parameters), POST /api/strategies/:id/deploy (deploy a strategy to live execution), POST /api/strategies/:id/pause (pause an active strategy), and GET /api/strategies/:id/performance (retrieve performance metrics).",
      "WebSocket connections are available for real-time data streams including: strategy execution events, position updates, PnL changes, and system health notifications. WebSocket connections authenticate using the same API key mechanism.",
      "Rate limits are applied per API key: 100 requests per minute for standard endpoints, 10 requests per minute for strategy deployment operations, and unlimited reads on WebSocket streams. Rate limit headers are included in all API responses.",
      "The API supports idempotency keys for all mutating operations, ensuring that network retries do not result in duplicate actions. Detailed API documentation with request/response examples is available in the developer portal.",
    ],
  },
  {
    id: "fees",
    title: "Fee Structure",
    content: [
      "Stratify employs a transparent and competitive fee structure designed to align platform incentives with user success.",
      "Platform Fees: A performance fee is applied to profitable strategy returns only. No fees are charged on strategies that do not generate positive returns. The base performance fee rate is determined by governance and is publicly visible on-chain.",
      "Execution Fees: Standard Solana transaction fees (gas) apply to all on-chain operations. Stratify does not add markup to network transaction fees. Priority fee management is available for time-sensitive strategies, with costs passed through at cost.",
      "Infrastructure Fees: Access to premium infrastructure features (dedicated RPC nodes, priority execution queues, advanced analytics) is available through tiered subscription plans. Plan details and pricing are published on the platform website.",
      "There are no fees for strategy creation, backtesting, or accessing the analytics dashboard. The protocol is designed to minimize barriers to entry while maintaining sustainable operations through performance-aligned fee mechanisms.",
    ],
  },
];

const sidebarItems = sections.map((s) => ({ id: s.id, title: s.title }));

export default function DocsPage() {
  const [activeSection, setActiveSection] = useState("overview");
  const [, setLocation] = useLocation();
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  const handleLogoClick = (e: MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    setLocation("/");
  };

  const scrollToSection = (id: string) => {
    setActiveSection(id);
    setMobileNavOpen(false);
    const el = document.getElementById(id);
    if (el) {
      const offset = 100;
      const top = el.getBoundingClientRect().top + window.scrollY - offset;
      window.scrollTo({ top, behavior: "smooth" });
    }
  };

  return (
    <div className="min-h-screen bg-[#0D0D0D]">
      <Navbar />

      <div className="max-w-[1400px] mx-auto px-6 lg:px-10 pt-[100px] pb-20">
        <div className="mb-10">
          <div className="flex items-center gap-2 mb-4">
            <div className="w-2 h-2 rounded-full bg-[#8CF2C3] animate-pulse-dot" />
            <span className="text-[#8CF2C3] text-xs font-semibold tracking-[0.25em] uppercase font-mono">
              DOCUMENTATION
            </span>
          </div>
          <h1 className="text-white font-bold text-3xl lg:text-5xl tracking-wider uppercase mb-3">
            STRATIFY DOCS
          </h1>
          <p className="text-[#999] font-mono text-sm max-w-2xl leading-relaxed">
            Comprehensive technical documentation for the Stratify protocol. This reference covers platform architecture, strategy building, execution infrastructure, governance, and API specifications.
          </p>
        </div>

        <button
          className="lg:hidden w-full mb-6 px-4 py-3 bg-[#141414] border border-[#1a1a1a] rounded-lg text-white text-sm font-mono tracking-wider flex items-center justify-between"
          onClick={() => setMobileNavOpen(!mobileNavOpen)}
        >
          <span>{sections.find(s => s.id === activeSection)?.title || "Navigation"}</span>
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none" className={`transition-transform ${mobileNavOpen ? "rotate-180" : ""}`}>
            <path d="M4 6L8 10L12 6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
          </svg>
        </button>

        {mobileNavOpen && (
          <div className="lg:hidden mb-6 bg-[#141414] border border-[#1a1a1a] rounded-lg overflow-hidden">
            {sidebarItems.map((item) => (
              <button
                key={item.id}
                onClick={() => scrollToSection(item.id)}
                className={`w-full text-left px-4 py-3 text-sm font-mono tracking-wider border-b border-[#1a1a1a] last:border-b-0 transition-colors ${
                  activeSection === item.id
                    ? "text-[#8CF2C3] bg-[#8CF2C3]/5"
                    : "text-[#999] hover:text-white"
                }`}
              >
                {item.title}
              </button>
            ))}
          </div>
        )}

        <div className="flex gap-10">
          <aside className="hidden lg:block w-[240px] flex-shrink-0 sticky top-[100px] self-start max-h-[calc(100vh-120px)] overflow-y-auto">
            <nav className="space-y-1">
              {sidebarItems.map((item) => (
                <button
                  key={item.id}
                  onClick={() => scrollToSection(item.id)}
                  className={`w-full text-left px-4 py-2.5 rounded-lg text-sm font-mono tracking-wider transition-all ${
                    activeSection === item.id
                      ? "text-[#8CF2C3] bg-[#8CF2C3]/5 border-l-2 border-[#8CF2C3]"
                      : "text-[#999] hover:text-white hover:bg-[#141414]"
                  }`}
                >
                  {item.title}
                </button>
              ))}
            </nav>
          </aside>

          <main className="flex-1 min-w-0">
            {sections.map((section) => (
              <section key={section.id} id={section.id} className="mb-16">
                <h2 className="text-white font-bold text-2xl tracking-wider uppercase mb-6 pb-4 border-b border-[#1a1a1a]">
                  {section.title}
                </h2>
                <div className="space-y-5">
                  {section.content.map((paragraph, i) => (
                    <p key={i} className="text-[#ccc] text-sm lg:text-base font-mono leading-[1.85]">
                      {paragraph}
                    </p>
                  ))}
                </div>
              </section>
            ))}
          </main>
        </div>
      </div>

      <Footer />
    </div>
  );
}
