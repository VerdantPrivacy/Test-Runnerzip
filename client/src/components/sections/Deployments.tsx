import LinkToApp from "../LinkToApp";

const steps = [
  {
    num: "01",
    title: "DEFINE YOUR STRATEGY",
    description:
      "Describe your trading logic in natural language. Our AI interprets your intent and generates executable strategy code on Solana.",
    icon: (
      <svg width="32" height="32" viewBox="0 0 32 32" fill="none">
        <rect x="4" y="4" width="24" height="24" rx="4" stroke="#8CF2C3" strokeWidth="1.5" fill="none" />
        <path d="M10 12H22M10 16H18M10 20H14" stroke="#8CF2C3" strokeWidth="1.5" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    num: "02",
    title: "BACKTEST & OPTIMIZE",
    description:
      "Run your strategy against historical data. Fine-tune parameters with real performance metrics before going live.",
    icon: (
      <svg width="32" height="32" viewBox="0 0 32 32" fill="none">
        <circle cx="16" cy="16" r="12" stroke="#8CF2C3" strokeWidth="1.5" fill="none" />
        <path d="M10 18L14 14L18 16L22 10" stroke="#8CF2C3" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    ),
  },
  {
    num: "03",
    title: "DEPLOY & MONITOR",
    description:
      "Deploy across DEXs and CEXs with one click. Monitor execution, PnL, and risk in real-time from a unified dashboard.",
    icon: (
      <svg width="32" height="32" viewBox="0 0 32 32" fill="none">
        <path d="M16 4L28 10V22L16 28L4 22V10L16 4Z" stroke="#8CF2C3" strokeWidth="1.5" fill="none" />
        <path d="M16 4V28M4 10L28 22M28 10L4 22" stroke="#8CF2C3" strokeWidth="0.8" opacity="0.4" />
      </svg>
    ),
  },
];

export default function Deployments() {
  return (
    <section className="relative w-full bg-[#E8E8E8] py-20">
      <div className="absolute inset-0 grid-bg-light" />
      <div className="relative max-w-[1400px] mx-auto px-6 lg:px-10">
        <div className="flex items-center justify-between mb-12">
          <div className="flex items-center gap-3">
            <div className="w-2 h-2 bg-[#0D0D0D] rounded-full" />
            <h2 className="text-[#0D0D0D] font-bold text-xl lg:text-2xl tracking-wider uppercase">
              HOW IT WORKS
            </h2>
          </div>
          <LinkToApp className="text-[#0D0D0D] text-sm font-bold tracking-wider uppercase hover:text-[#6BD4A5] transition-colors hidden md:flex items-center gap-1">
            START NOW &#8599;
          </LinkToApp>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-0 border border-[#D4D4D4] rounded-xl overflow-hidden">
          {steps.map((step, i) => (
            <div
              key={i}
              className={`bg-white p-8 lg:p-10 flex flex-col ${
                i < steps.length - 1 ? "md:border-r border-b md:border-b-0 border-[#D4D4D4]" : ""
              }`}
            >
              <div className="flex items-start justify-between mb-8">
                <div className="w-14 h-14 rounded-xl border border-[#D4D4D4] flex items-center justify-center">
                  {step.icon}
                </div>
                <span className="text-[#D4D4D4] font-mono text-sm">{step.num}</span>
              </div>

              <h3 className="text-[#0D0D0D] font-bold text-lg tracking-wider mb-4">
                {step.title}
              </h3>
              <p className="text-[#666] text-sm font-mono leading-relaxed">
                {step.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
