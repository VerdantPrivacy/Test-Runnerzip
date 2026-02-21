import { useLocation } from "wouter";
import { type MouseEvent } from "react";

const articles = [
  {
    category: "INFRASTRUCTURE",
    title: "Scalability in Zero-Knowledge Rollups",
    description: "Exploring how ZK-rollup technology can scale transaction throughput while maintaining security guarantees on Solana.",
    slug: "scalability-zk-rollups",
  },
  {
    category: "DEFI",
    title: "Automated Market Makers: V3 Analysis",
    description: "A deep dive into concentrated liquidity models and how next-gen AMMs improve capital efficiency for strategy deployment.",
    slug: "amm-v3-analysis",
  },
  {
    category: "SECURITY",
    title: "Smart Contract Audit Standards 2.0",
    description: "Defining the new standard for on-chain audit frameworks, formal verification, and continuous security monitoring.",
    slug: "smart-contract-audit-standards",
  },
];

export default function Research() {
  const [, setLocation] = useLocation();

  const handleClick = (e: MouseEvent<HTMLAnchorElement>, slug: string) => {
    e.preventDefault();
    setLocation(`/blog/${slug}`);
  };

  return (
    <section className="relative w-full bg-[#E8E8E8] pb-20">
      <div className="max-w-[1400px] mx-auto px-6 lg:px-10">
        <div className="flex items-center justify-between mb-10">
          <h2 className="text-[#0D0D0D] font-bold text-xl lg:text-2xl tracking-wider uppercase">
            LATEST RESEARCH
          </h2>
          <a
            href="/blog"
            onClick={(e) => { e.preventDefault(); setLocation("/blog"); }}
            className="text-[#0D0D0D] text-sm font-bold tracking-wider uppercase hover:underline hidden md:block"
          >
            VIEW ARCHIVE &rarr;
          </a>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-0 border border-[#D4D4D4] rounded-xl overflow-hidden">
          {articles.map((article, i) => (
            <a
              key={i}
              href={`/blog/${article.slug}`}
              onClick={(e) => handleClick(e, article.slug)}
              className={`p-8 lg:p-10 flex flex-col bg-white group cursor-pointer hover:bg-[#fafafa] transition-colors no-underline ${
                i < articles.length - 1 ? "md:border-r border-b md:border-b-0 border-[#D4D4D4]" : ""
              }`}
            >
              <div className="flex items-start justify-between mb-6">
                <span className="px-3 py-1 bg-[#f0f0f0] rounded-md text-[10px] font-mono tracking-widest uppercase text-[#666]">
                  {article.category}
                </span>
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none" className="text-[#D4D4D4] group-hover:text-[#0D0D0D] transition-colors flex-shrink-0">
                  <path d="M4 12L12 4M12 4H6M12 4V10" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </div>

              <h3 className="text-[#0D0D0D] font-bold text-lg lg:text-xl tracking-wide leading-snug mb-3">
                {article.title}
              </h3>

              <p className="text-[#888] text-sm font-mono leading-relaxed flex-1">
                {article.description}
              </p>

              <div className="flex items-center justify-between mt-6 pt-5 border-t border-[#f0f0f0]">
                <span className="text-[#aaa] text-xs font-mono tracking-wider uppercase">READ MORE</span>
                <span className="text-[#D4D4D4] group-hover:text-[#0D0D0D] transition-colors text-lg">
                  &rarr;
                </span>
              </div>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}
