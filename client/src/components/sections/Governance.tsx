import { Suspense } from "react";
import GovernanceScene from "../three/GovernanceScene";

export default function Governance() {
  return (
    <section className="relative w-full bg-[#E8E8E8] py-0">
      <div className="absolute inset-0 grid-bg-light" />
      <div className="relative grid grid-cols-1 lg:grid-cols-2 max-w-[1400px] mx-auto">
        <div className="relative h-[220px] lg:h-[450px] flex items-center justify-center">
          <Suspense fallback={
            <div className="w-full h-full flex items-center justify-center">
              <div className="w-6 h-6 border-2 border-[#8CF2C3] border-t-transparent rounded-full animate-spin" />
            </div>
          }>
            <GovernanceScene />
          </Suspense>
          <div className="absolute top-4 right-4 text-[#999] font-mono text-xs tracking-wider">
            DAO_STRUCT_01
          </div>
        </div>

        <div className="p-10 lg:p-16 flex flex-col justify-center">
          <div className="flex items-center gap-3 mb-6">
            <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
              <rect x="3" y="7" width="14" height="10" rx="2" stroke="#0D0D0D" strokeWidth="1.5" fill="none" />
              <path d="M7 7V5C7 3.34 8.34 2 10 2C11.66 2 13 3.34 13 5V7" stroke="#0D0D0D" strokeWidth="1.5" fill="none" />
            </svg>
            <h2 className="text-[#0D0D0D] font-bold text-2xl lg:text-3xl tracking-wider uppercase">
              GOVERNANCE & DAO
            </h2>
          </div>

          <p className="text-[#666] text-sm lg:text-base font-mono leading-relaxed mb-8 max-w-lg">
            Decentralization is at our core. We help strategies transition from
            centralized management to fully community-owned DAOs through robust
            tokenomic design on Solana.
          </p>

          <a
            href="#"
            className="inline-flex items-center gap-2 px-6 py-3 border-2 border-[#0D0D0D] text-[#0D0D0D] font-bold text-sm rounded-lg hover:bg-[#0D0D0D] hover:text-white transition-all tracking-wider uppercase w-fit"
          >
            VIEW GOVERNANCE PAPERS
          </a>
        </div>
      </div>
    </section>
  );
}
