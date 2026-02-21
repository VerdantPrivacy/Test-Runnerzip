import { Suspense } from "react";
import HeroScene from "../three/HeroScene";
import LinkToApp from "../LinkToApp";

export default function Hero() {
  return (
    <section className="relative min-h-screen w-full overflow-hidden bg-[#0D0D0D]">
      <div className="absolute inset-0 grid-bg opacity-60" />

      <div className="relative z-10 max-w-[1400px] mx-auto px-6 lg:px-10 pt-[120px] pb-20 min-h-screen flex items-start">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 lg:gap-8 w-full items-center">
          <div className="flex flex-col gap-6 lg:gap-8">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-[#8CF2C3] animate-pulse-dot" />
              <span className="text-[#8CF2C3] text-xs font-semibold tracking-[0.25em] uppercase font-mono">
                SYSTEM ONLINE
              </span>
            </div>

            <div className="hero-title">
              <h1 className="text-[clamp(2.5rem,6vw,5.5rem)] font-bold leading-[0.95] tracking-tight">
                <span className="text-white block" style={{ WebkitTextStroke: "1px rgba(255,255,255,0.1)", color: "transparent", paintOrder: "stroke fill" }}>
                  THE STRATEGY
                </span>
                <span className="block text-[#8CF2C3]">
                  SUPERAPP FOR
                </span>
                <span className="text-white block">
                  AGENTIC FINANCE
                </span>
              </h1>
            </div>

            <p className="text-[#999] text-base lg:text-lg max-w-md leading-relaxed font-mono text-sm">
              Build trading strategies in natural language.{" "}
              Deploy across DEXs and CEXs.{" "}
              Sub-250ms execution. No infra needed.
            </p>

            <div className="flex flex-wrap gap-3 mt-2">
              <LinkToApp className="px-7 py-3.5 bg-[#8CF2C3] text-[#0D0D0D] font-bold text-sm rounded-lg hover:bg-[#6BD4A5] transition-all tracking-wider uppercase">
                START BUILDING
              </LinkToApp>
              <a
                href="#services"
                className="px-7 py-3.5 border border-[#333] text-white font-semibold text-sm rounded-lg hover:border-[#8CF2C3] hover:text-[#8CF2C3] transition-all tracking-wider uppercase"
              >
                EXPLORE
              </a>
            </div>
          </div>

          <div className="relative h-[280px] lg:h-[600px]">
            <Suspense fallback={
              <div className="w-full h-full flex items-center justify-center">
                <div className="w-8 h-8 border-2 border-[#8CF2C3] border-t-transparent rounded-full animate-spin" />
              </div>
            }>
              <HeroScene />
            </Suspense>

            <div className="absolute top-2 right-0 lg:top-4 bg-[#0D0D0D] border border-[#1a1a1a] rounded-xl p-3 lg:p-4 min-w-[130px] lg:min-w-[160px]">
              <div className="flex items-center gap-2 mb-1 lg:mb-2">
                <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                  <path d="M7 1L13 4V10L7 13L1 10V4L7 1Z" stroke="#8CF2C3" strokeWidth="1.2" fill="none" />
                </svg>
                <span className="text-[#999] text-[9px] lg:text-[10px] font-mono tracking-wider uppercase">NETWORK ACTIVITY</span>
              </div>
              <div className="text-white font-mono text-2xl lg:text-3xl font-bold">98.4%</div>
            </div>
          </div>
        </div>
      </div>

      <div className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-[#8CF2C3]/20 to-transparent" />
    </section>
  );
}
