const solutions = [
  {
    icon: (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
        <path d="M12 2L22 7V17L12 22L2 17V7L12 2Z" stroke="#8CF2C3" strokeWidth="1.5" fill="none" />
        <circle cx="12" cy="12" r="3" stroke="#8CF2C3" strokeWidth="1.5" fill="none" />
      </svg>
    ),
    num: "01",
    title: "STRATEGY MARKETPLACE",
    description:
      "Complete strategy marketplace infrastructure with customizable tiers, staking, and performance tracking.",
    specs: [
      { label: "ARCHITECTURE", value: "Solana Native" },
      { label: "COMPLIANCE", value: "KYC Ready" },
    ],
  },
  {
    icon: (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
        <rect x="3" y="3" width="18" height="18" rx="3" stroke="#8CF2C3" strokeWidth="1.5" fill="none" />
        <path d="M8 12L11 15L16 9" stroke="#8CF2C3" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    ),
    num: "02",
    title: "AUTOMATED AI AUDITOR",
    description:
      "Real-time smart contract vulnerability scanning powered by our proprietary LLM trained on 10k+ exploits.",
    specs: [
      { label: "LATENCY", value: "Real-time" },
      { label: "COVERAGE", value: "Solana / Rust" },
    ],
    accent: true,
  },
  {
    icon: (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
        <circle cx="12" cy="12" r="9" stroke="#8CF2C3" strokeWidth="1.5" fill="none" />
        <path d="M12 3V12L17 17" stroke="#8CF2C3" strokeWidth="1.5" strokeLinecap="round" />
      </svg>
    ),
    num: "03",
    title: "ZK-IDENTITY LAYER",
    description:
      "Privacy-preserving compliance solution allowing users to prove eligibility without revealing personal data.",
    specs: [
      { label: "STANDARD", value: "DID / VC" },
      { label: "PRIVACY", value: "Zero-Knowledge" },
    ],
  },
];

export default function Enterprise() {
  return (
    <section id="solutions" className="relative w-full bg-[#E8E8E8] py-24">
      <div className="absolute inset-0 grid-bg-light" />
      <div className="relative max-w-[1400px] mx-auto px-6 lg:px-10">
        <div className="flex flex-col lg:flex-row justify-between items-start gap-6 mb-16">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 border border-[#D4D4D4] rounded-full mb-4">
              <div className="w-2 h-2 bg-[#8CF2C3] rounded-sm" />
              <span className="text-[#0D0D0D] text-xs font-mono tracking-widest uppercase">
                ENTERPRISE GRADE
              </span>
            </div>
            <h2 className="text-[#0D0D0D] text-[clamp(2rem,4vw,4rem)] font-bold leading-[0.95] tracking-tight uppercase">
              ENTERPRISE<br />SOLUTIONS
            </h2>
          </div>
          <p className="text-[#666] text-sm font-mono leading-relaxed max-w-sm lg:text-right lg:pt-8">
            Modular infrastructure designed for institutional scalability and
            regulatory compliance.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-0 border border-[#D4D4D4] rounded-xl overflow-hidden">
          {solutions.map((sol, i) => (
            <div
              key={i}
              className={`p-8 lg:p-10 flex flex-col bg-white ${
                i < solutions.length - 1 ? "md:border-r border-b md:border-b-0 border-[#D4D4D4]" : ""
              }`}
            >
              <div className="flex items-start justify-between mb-8">
                <div className="w-12 h-12 rounded-xl border border-[#D4D4D4] flex items-center justify-center">
                  {sol.icon}
                </div>
                <span className="text-[#D4D4D4] font-mono text-sm">{sol.num}</span>
              </div>

              <h3 className="text-[#0D0D0D] font-bold text-lg tracking-wider mb-4">
                {sol.title}
              </h3>
              <p className="text-[#666] text-sm font-mono leading-relaxed mb-8 flex-grow">
                {sol.description}
              </p>

              <div className={`pt-6 border-t ${sol.accent ? "border-[#8CF2C3]" : "border-[#D4D4D4]"} grid grid-cols-2 gap-4`}>
                {sol.specs.map((spec, j) => (
                  <div key={j}>
                    <div className="text-[#999] text-[10px] font-mono tracking-widest uppercase mb-1">
                      {spec.label}
                    </div>
                    <div className="text-[#0D0D0D] text-sm font-bold">{spec.value}</div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
