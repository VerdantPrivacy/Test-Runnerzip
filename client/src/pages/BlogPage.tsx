import { useLocation } from "wouter";
import { type MouseEvent } from "react";
import Navbar from "../components/sections/Navbar";
import Footer from "../components/sections/Footer";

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

export default function BlogPage() {
  const [, setLocation] = useLocation();

  const handleClick = (e: MouseEvent<HTMLAnchorElement>, slug: string) => {
    e.preventDefault();
    setLocation(`/blog/${slug}`);
  };

  return (
    <div className="min-h-screen bg-[#0D0D0D]">
      <Navbar />
      <div className="max-w-[1400px] mx-auto px-6 lg:px-10 pt-[120px] pb-20">
        <div className="mb-12">
          <div className="flex items-center gap-2 mb-4">
            <div className="w-2 h-2 rounded-full bg-[#8CF2C3] animate-pulse-dot" />
            <span className="text-[#8CF2C3] text-xs font-semibold tracking-[0.25em] uppercase font-mono">
              RESEARCH LAB
            </span>
          </div>
          <h1 className="text-white font-bold text-4xl lg:text-5xl tracking-wider uppercase mb-4">
            LATEST RESEARCH
          </h1>
          <p className="text-[#999] font-mono text-sm lg:text-base max-w-lg leading-relaxed">
            In-depth analysis and research papers from the Stratify team on DeFi infrastructure, security, and protocol design.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {articles.map((article, i) => (
            <a
              key={i}
              href={`/blog/${article.slug}`}
              onClick={(e) => handleClick(e, article.slug)}
              className="group bg-[#141414] border border-[#1a1a1a] rounded-xl p-8 flex flex-col hover:border-[#333] transition-all no-underline"
            >
              <span className="px-3 py-1 bg-[#1a1a1a] rounded-md text-[10px] font-mono tracking-widest uppercase text-[#8CF2C3] w-fit mb-6">
                {article.category}
              </span>

              <h2 className="text-white font-bold text-xl tracking-wide leading-snug mb-4 group-hover:text-[#8CF2C3] transition-colors">
                {article.title}
              </h2>

              <p className="text-[#999] text-sm font-mono leading-relaxed flex-1 mb-6">
                {article.description}
              </p>

              <div className="flex items-center justify-between pt-5 border-t border-[#1a1a1a]">
                <span className="text-[#555] text-xs font-mono tracking-wider uppercase">READ ARTICLE</span>
                <span className="text-[#555] group-hover:text-[#8CF2C3] transition-colors text-lg">
                  &rarr;
                </span>
              </div>
            </a>
          ))}
        </div>
      </div>
      <Footer />
    </div>
  );
}
