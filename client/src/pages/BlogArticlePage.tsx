import { useLocation, useRoute } from "wouter";
import { type MouseEvent } from "react";
import Navbar from "../components/sections/Navbar";
import Footer from "../components/sections/Footer";

interface ArticleData {
  category: string;
  title: string;
  description: string;
  slug: string;
  content: string[];
  keyPoints: string[];
}

const articlesData: Record<string, ArticleData> = {
  "scalability-zk-rollups": {
    category: "INFRASTRUCTURE",
    title: "Scalability in Zero-Knowledge Rollups",
    description: "Exploring how ZK-rollup technology can scale transaction throughput while maintaining security guarantees on Solana.",
    slug: "scalability-zk-rollups",
    content: [
      "Zero-knowledge rollups represent a fundamental shift in how we think about blockchain scalability. By moving computation off-chain while maintaining cryptographic proofs on-chain, ZK-rollups enable transaction throughput that was previously impossible on Layer 1 networks.",
      "At Stratify, we've been researching how ZK-rollup technology specifically applies to trading strategy execution on Solana. The key challenge is maintaining sub-250ms execution latency while benefiting from the compression and verification advantages that ZK proofs provide.",
      "Our analysis of current ZK-rollup implementations reveals three critical bottlenecks: proof generation time, data availability costs, and cross-rollup composability. Each of these directly impacts the performance of automated trading strategies that rely on real-time market data.",
      "The proof generation pipeline is where most latency is introduced. Current recursive SNARK implementations require approximately 2-10 seconds for proof generation, which is unacceptable for high-frequency trading operations. However, hardware-accelerated provers using FPGAs and ASICs are reducing this to under 100ms.",
      "Data availability remains the primary cost driver. Each rollup batch must post sufficient data for state reconstruction. For trading strategies that execute dozens of operations per second, this data overhead becomes significant. Solutions like EigenDA and Celestia offer promising alternatives to on-chain data availability.",
      "Looking ahead, we believe that specialized ZK-rollups designed specifically for DeFi trading will emerge as the dominant architecture. These purpose-built rollups can optimize their proof circuits for common trading operations like swaps, limit orders, and portfolio rebalancing, achieving significant performance improvements over general-purpose implementations.",
    ],
    keyPoints: [
      "ZK-rollups can achieve 10,000+ TPS while maintaining L1 security guarantees",
      "Hardware-accelerated provers reduce proof generation to under 100ms",
      "Purpose-built DeFi rollups optimize circuits for common trading operations",
      "Data availability solutions like EigenDA reduce costs by 90%",
    ],
  },
  "amm-v3-analysis": {
    category: "DEFI",
    title: "Automated Market Makers: V3 Analysis",
    description: "A deep dive into concentrated liquidity models and how next-gen AMMs improve capital efficiency for strategy deployment.",
    slug: "amm-v3-analysis",
    content: [
      "The evolution from constant-product AMMs to concentrated liquidity models represents the single largest improvement in capital efficiency in DeFi history. V3-style AMMs allow liquidity providers to allocate capital within specific price ranges, dramatically improving returns for active LPs.",
      "For automated trading strategies, concentrated liquidity introduces both opportunities and challenges. The opportunity lies in the ability to provide liquidity with surgical precision, capturing more fees per dollar of capital deployed. The challenge is the increased complexity of position management and the risk of impermanent loss within narrow ranges.",
      "Our quantitative analysis of V3 AMM performance across Solana DEXs reveals that strategies using dynamic range adjustment outperform static positions by an average of 340% in fee capture. However, the gas costs of frequent rebalancing can erode these gains if not carefully optimized.",
      "The key insight from our research is that optimal range width is not static \u2014 it depends on current volatility regime, trading volume, and correlation with broader market movements. Strategies that dynamically adjust their range based on these factors consistently outperform both narrow and wide static ranges.",
      "We also examined the impact of tick spacing on strategy performance. Finer tick spacing allows more precise positioning but increases the computational complexity of route optimization. For most trading strategies, medium tick spacing provides the optimal balance between precision and efficiency.",
      "The next frontier for AMM design involves hybrid models that combine concentrated liquidity with order book mechanics. These hybrid DEXs offer the passive liquidity provision of AMMs with the price discovery efficiency of traditional order books, creating an ideal environment for automated strategy execution.",
    ],
    keyPoints: [
      "Dynamic range strategies outperform static positions by 340% in fee capture",
      "Optimal range width depends on volatility regime and trading volume",
      "Medium tick spacing provides best balance of precision and efficiency",
      "Hybrid AMM-orderbook models are the next frontier for DeFi trading",
    ],
  },
  "smart-contract-audit-standards": {
    category: "SECURITY",
    title: "Smart Contract Audit Standards 2.0",
    description: "Defining the new standard for on-chain audit frameworks, formal verification, and continuous security monitoring.",
    slug: "smart-contract-audit-standards",
    content: [
      "The current state of smart contract security is inadequate for the scale of capital now flowing through DeFi protocols. Traditional audit processes \u2014 point-in-time code reviews conducted before deployment \u2014 fail to account for the dynamic nature of on-chain protocols and the evolving threat landscape.",
      "Audit Standards 2.0 proposes a continuous security framework that combines formal verification, runtime monitoring, and automated response mechanisms. Rather than treating security as a pre-deployment checkpoint, this framework embeds security into every stage of the protocol lifecycle.",
      "Formal verification has matured significantly in the past two years. Tools like Certora, Halmos, and custom Solana-specific verifiers can now prove mathematical properties about smart contract behavior. For trading strategy contracts, we can formally verify properties like: funds can never be withdrawn by unauthorized parties, strategy parameters remain within safe bounds, and emergency shutdown mechanisms always function correctly.",
      "Runtime monitoring represents the most significant advancement in our proposed framework. By deploying on-chain monitors that track key invariants in real-time, protocols can detect and respond to exploits within seconds rather than hours. Our research shows that 73% of major DeFi exploits could have been prevented or minimized with proper runtime monitoring.",
      "The automated response layer connects monitoring to action. When an invariant violation is detected, the system can automatically pause affected contracts, alert operators, and in some cases, execute pre-defined recovery procedures. This reduces the response time from the typical 4-6 hours (human-dependent) to under 30 seconds.",
      "We recommend that all DeFi protocols, especially those handling automated trading strategies, adopt a minimum security standard that includes: formal verification of core invariants, 24/7 runtime monitoring, automated circuit breakers, and quarterly re-audits that account for protocol upgrades and new integrations.",
    ],
    keyPoints: [
      "73% of major DeFi exploits could be prevented with runtime monitoring",
      "Formal verification can prove mathematical safety properties of contracts",
      "Automated response reduces exploit reaction time from hours to 30 seconds",
      "Continuous security replaces point-in-time audits as the new standard",
    ],
  },
};

export default function BlogArticlePage() {
  const [, params] = useRoute("/blog/:slug");
  const [, setLocation] = useLocation();
  const slug = params?.slug || "";
  const article = articlesData[slug];

  const handleBack = (e: MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    setLocation("/blog");
  };

  if (!article) {
    return (
      <div className="min-h-screen bg-[#0D0D0D]">
        <Navbar />
        <div className="max-w-[1400px] mx-auto px-6 lg:px-10 pt-[120px] pb-20 text-center">
          <h1 className="text-white font-bold text-4xl tracking-wider mb-4">ARTICLE NOT FOUND</h1>
          <p className="text-[#999] font-mono text-sm mb-8">The article you're looking for doesn't exist.</p>
          <a
            href="/blog"
            onClick={handleBack}
            className="inline-block px-7 py-3.5 border border-[#333] text-white font-semibold text-sm rounded-lg hover:border-[#8CF2C3] hover:text-[#8CF2C3] transition-all tracking-wider uppercase"
          >
            BACK TO RESEARCH
          </a>
        </div>
        <Footer />
      </div>
    );
  }

  const otherArticles = Object.values(articlesData).filter((a) => a.slug !== slug);

  return (
    <div className="min-h-screen bg-[#0D0D0D]">
      <Navbar />
      <article className="max-w-[900px] mx-auto px-6 lg:px-10 pt-[120px] pb-20">
        <a
          href="/blog"
          onClick={handleBack}
          className="inline-flex items-center gap-2 text-[#999] text-sm font-mono tracking-wider uppercase hover:text-[#8CF2C3] transition-colors mb-8"
        >
          &larr; BACK TO RESEARCH
        </a>

        <span className="inline-block px-3 py-1 bg-[#1a1a1a] rounded-md text-[10px] font-mono tracking-widest uppercase text-[#8CF2C3] mb-6">
          {article.category}
        </span>

        <h1 className="text-white font-bold text-3xl lg:text-5xl tracking-wide leading-tight mb-6">
          {article.title}
        </h1>

        <p className="text-[#8CF2C3] text-base lg:text-lg font-mono leading-relaxed mb-12 border-l-2 border-[#8CF2C3]/30 pl-6">
          {article.description}
        </p>

        <div className="space-y-6 mb-16">
          {article.content.map((paragraph, i) => (
            <p key={i} className="text-[#ccc] text-base leading-[1.8] font-mono">
              {paragraph}
            </p>
          ))}
        </div>

        <div className="bg-[#141414] border border-[#1a1a1a] rounded-xl p-8 mb-16">
          <h3 className="text-white font-bold text-lg tracking-wider uppercase mb-6">
            KEY TAKEAWAYS
          </h3>
          <ul className="space-y-4">
            {article.keyPoints.map((point, i) => (
              <li key={i} className="flex items-start gap-3">
                <div className="w-2 h-2 bg-[#8CF2C3] rounded-sm mt-2 flex-shrink-0" />
                <span className="text-[#999] text-sm font-mono leading-relaxed">{point}</span>
              </li>
            ))}
          </ul>
        </div>

        {otherArticles.length > 0 && (
          <div>
            <h3 className="text-[#666] text-xs font-mono tracking-[0.2em] uppercase mb-6">
              MORE RESEARCH
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {otherArticles.map((other, i) => (
                <a
                  key={i}
                  href={`/blog/${other.slug}`}
                  onClick={(e) => { e.preventDefault(); setLocation(`/blog/${other.slug}`); }}
                  className="group bg-[#141414] border border-[#1a1a1a] rounded-xl p-6 hover:border-[#333] transition-all no-underline"
                >
                  <span className="text-[10px] font-mono tracking-widest uppercase text-[#8CF2C3] mb-3 block">
                    {other.category}
                  </span>
                  <h4 className="text-white font-bold text-base tracking-wide group-hover:text-[#8CF2C3] transition-colors">
                    {other.title}
                  </h4>
                </a>
              ))}
            </div>
          </div>
        )}
      </article>
      <Footer />
    </div>
  );
}
