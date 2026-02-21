const services = [
  {
    icon: (
      <svg width="28" height="28" viewBox="0 0 28 28" fill="none">
        <path d="M4 8L14 3L24 8V20L14 25L4 20V8Z" stroke="#8CF2C3" strokeWidth="1.5" fill="none" />
        <path d="M14 3V25" stroke="#8CF2C3" strokeWidth="1" opacity="0.5" />
        <path d="M4 8L24 20" stroke="#8CF2C3" strokeWidth="1" opacity="0.3" />
      </svg>
    ),
    title: "STRATEGY BUILDER",
    description:
      "End-to-end support for strategy creation. From natural language prompts to backtested, deployable trading logic.",
    link: "#",
  },
  {
    icon: (
      <svg width="28" height="28" viewBox="0 0 28 28" fill="none">
        <path d="M14 3L25 9V19L14 25L3 19V9L14 3Z" stroke="#8CF2C3" strokeWidth="1.5" fill="none" />
        <circle cx="14" cy="14" r="4" stroke="#8CF2C3" strokeWidth="1.5" fill="none" />
        <path d="M14 10V18M10 14H18" stroke="#8CF2C3" strokeWidth="1" />
      </svg>
    ),
    title: "MULTI-EXCHANGE DEPLOY",
    description:
      "Seamless deployment across decentralized and centralized exchanges. One strategy, every venue.",
    link: "#",
  },
  {
    icon: (
      <svg width="28" height="28" viewBox="0 0 28 28" fill="none">
        <rect x="4" y="4" width="20" height="20" rx="3" stroke="#8CF2C3" strokeWidth="1.5" fill="none" />
        <path d="M9 14L12 17L19 10" stroke="#8CF2C3" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    ),
    title: "EXECUTION ENGINE",
    description:
      "Sub-250ms trade execution with intelligent order routing and real-time risk management on Solana.",
    link: "#",
  },
];

export default function Services() {
  return (
    <section id="services" className="relative w-full bg-[#E8E8E8] py-24">
      <div className="absolute inset-0 grid-bg-light" />
      <div className="relative max-w-[1400px] mx-auto px-6 lg:px-10">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-0 border border-[#D4D4D4] rounded-xl overflow-hidden">
          {services.map((service, i) => (
            <div
              key={i}
              className={`p-8 lg:p-10 flex flex-col gap-6 ${
                i < services.length - 1 ? "md:border-r border-b md:border-b-0 border-[#D4D4D4]" : ""
              }`}
            >
              <div className="w-14 h-14 rounded-xl border border-[#D4D4D4] flex items-center justify-center bg-white">
                {service.icon}
              </div>
              <h3 className="text-[#0D0D0D] font-bold text-xl tracking-wider">
                {service.title}
              </h3>
              <p className="text-[#666] text-sm leading-relaxed font-mono">
                {service.description}
              </p>
              <a
                href={service.link}
                className="text-[#8CF2C3] hover:text-[#6BD4A5] text-sm font-bold tracking-wider uppercase transition-colors mt-auto"
                style={{ color: "#0D0D0D" }}
              >
                LEARN MORE →
              </a>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
