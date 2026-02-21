const stats = [
  { value: "<250ms", label: "EXECUTION LATENCY" },
  { value: "24/7", label: "UPTIME GUARANTEE" },
  { value: "SOL", label: "NATIVE CHAIN" },
  { value: "100%", label: "ON-CHAIN VERIFIED" },
];

export default function Stats() {
  return (
    <section className="relative w-full bg-[#0D0D0D]">
      <div className="grid grid-cols-2 lg:grid-cols-4">
        {stats.map((stat, i) => (
          <div
            key={i}
            className={`p-8 lg:p-10 ${
              i < stats.length - 1 ? "border-r border-[#1a1a1a]" : ""
            }`}
          >
            <div className="text-white font-mono text-3xl lg:text-4xl font-bold mb-2">
              {stat.value}
            </div>
            <div className="text-[#666] text-[10px] font-mono tracking-[0.2em] uppercase">
              {stat.label}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
