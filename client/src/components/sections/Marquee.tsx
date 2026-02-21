export default function Marquee() {
  const items = [
    "AGENTIC TRADING",
    "SOLANA NATIVE",
    "SUB-250MS EXECUTION",
    "NATURAL LANGUAGE STRATEGIES",
    "DEX & CEX DEPLOYMENT",
    "ZERO INFRASTRUCTURE",
    "REAL-TIME SIGNALS",
    "MULTI-STRATEGY ENGINE",
  ];

  const repeated = [...items, ...items];

  return (
    <section className="relative w-full overflow-hidden bg-[#8CF2C3] py-3.5">
      <div className="flex animate-marquee whitespace-nowrap">
        {repeated.map((item, i) => (
          <span
            key={i}
            className="mx-8 text-[#0D0D0D] font-bold text-sm tracking-[0.15em] uppercase flex items-center gap-8"
          >
            <span>///</span>
            <span>{item}</span>
          </span>
        ))}
      </div>
    </section>
  );
}
