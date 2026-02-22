const partners = [
  ["OPENCLAW AI", "JUPITER", "RAYDIUM"],
  ["PHANTOM", "SOLFLARE", "HELIUS"],
];

export default function Partners() {
  return (
    <section className="relative w-full bg-[#E8E8E8] pb-20">
      <div className="max-w-[1400px] mx-auto px-6 lg:px-10">
        <div className="border border-[#D4D4D4] rounded-xl overflow-hidden">
          <div className="grid grid-cols-1 lg:grid-cols-[250px_1fr]">
            <div className="p-8 lg:p-10 border-b lg:border-b-0 lg:border-r border-[#D4D4D4]">
              <div className="w-3 h-3 bg-[#8CF2C3] rounded-sm mb-4" />
              <h3 className="text-[#0D0D0D] font-bold text-xl tracking-wider uppercase mb-2">
                STRATEGIC<br />PARTNERS
              </h3>
              <p className="text-[#999] text-xs font-mono tracking-wider uppercase">
                BACKED BY THE<br />INDUSTRY GIANTS
              </p>
            </div>

            <div>
              {partners.map((row, ri) => (
                <div
                  key={ri}
                  className={`grid grid-cols-3 ${
                    ri < partners.length - 1 ? "border-b border-[#D4D4D4]" : ""
                  }`}
                >
                  {row.map((partner, pi) => (
                    <div
                      key={pi}
                      className={`p-6 lg:p-8 flex items-center justify-center ${
                        pi < row.length - 1 ? "border-r border-[#D4D4D4]" : ""
                      }`}
                    >
                      {partner === "OPENCLAW AI" ? (
                        <a href="https://openclaw.ai" target="_blank" rel="noopener noreferrer" className="text-[#0D0D0D] font-bold text-sm lg:text-base tracking-[0.15em] uppercase hover:text-[#059669] transition-colors">
                          {partner}
                        </a>
                      ) : (
                        <span className="text-[#0D0D0D] font-bold text-sm lg:text-base tracking-[0.15em] uppercase">
                          {partner}
                        </span>
                      )}
                    </div>
                  ))}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
