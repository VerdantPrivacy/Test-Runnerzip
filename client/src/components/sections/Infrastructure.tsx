import { Suspense } from "react";
import InfraScene from "../three/InfraScene";

const features = [
  "Dedicated RPC Nodes",
  "Solana Validator Clusters",
  "Zero-Latency Execution",
  "OpenClaw AI-Powered Agents",
];

export default function Infrastructure() {
  return (
    <section id="infrastructure" className="relative w-full bg-[#0D0D0D]">
      <div className="grid grid-cols-1 lg:grid-cols-2">
        <div className="bg-[#141414] p-10 lg:p-16 flex flex-col justify-center border-b lg:border-b-0 lg:border-r border-[#1a1a1a]">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-8 h-8 bg-[#8CF2C3]/10 rounded-lg flex items-center justify-center">
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                <rect x="2" y="3" width="12" height="10" rx="1" stroke="#8CF2C3" strokeWidth="1.5" fill="none" />
                <path d="M5 6H11M5 8H11M5 10H8" stroke="#8CF2C3" strokeWidth="1" />
              </svg>
            </div>
            <h2 className="text-white font-bold text-2xl lg:text-3xl tracking-wider uppercase">
              LAB INFRASTRUCTURE
            </h2>
          </div>

          <p className="text-[#999] text-sm lg:text-base font-mono leading-relaxed mb-8 max-w-lg">
            We provide our strategies with enterprise-grade infrastructure,
            high-frequency trading nodes, and dedicated validator clusters for
            maximum execution speed.
          </p>

          <ul className="space-y-4">
            {features.map((feature, i) => (
              <li key={i} className="flex items-center gap-3">
                <div className="w-2 h-2 bg-[#8CF2C3] rounded-sm" />
                <span className="text-white text-sm font-medium tracking-wide">
                  {feature}
                </span>
              </li>
            ))}
          </ul>
        </div>

        <div className="relative h-[250px] lg:h-auto lg:min-h-[400px] bg-[#0f0f0f]">
          <div className="absolute inset-0 grid-bg opacity-30" />
          <Suspense fallback={
            <div className="w-full h-full flex items-center justify-center">
              <div className="w-6 h-6 border-2 border-[#8CF2C3] border-t-transparent rounded-full animate-spin" />
            </div>
          }>
            <InfraScene />
          </Suspense>
          <div className="absolute bottom-4 left-4 text-[#555] font-mono text-xs tracking-wider">
            SYS_INFRA_V4.0
          </div>
        </div>
      </div>
    </section>
  );
}
