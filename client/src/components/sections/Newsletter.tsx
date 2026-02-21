import { useState } from "react";

export default function Newsletter() {
  const [email, setEmail] = useState("");

  return (
    <section id="access" className="relative w-full bg-[#141414] py-16 overflow-hidden">
      <div className="max-w-[1400px] mx-auto px-6 lg:px-10">
        <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-8">
          <div className="min-w-0">
            <div className="flex items-center gap-3 mb-3">
              <svg width="20" height="20" viewBox="0 0 20 20" fill="none" className="flex-shrink-0">
                <rect x="2" y="4" width="16" height="12" rx="2" stroke="#8CF2C3" strokeWidth="1.5" fill="none" />
                <path d="M2 6L10 12L18 6" stroke="#8CF2C3" strokeWidth="1.5" />
              </svg>
              <h2 className="text-white font-bold text-xl lg:text-2xl tracking-wider uppercase">
                GET EARLY ACCESS
              </h2>
            </div>
            <p className="text-[#999] text-sm font-mono leading-relaxed max-w-md">
              Get exclusive access to early-stage strategies, research papers,
              and ecosystem updates. No noise, just signal.
            </p>
          </div>

          <div className="flex w-full lg:w-auto min-w-0 max-w-full">
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="ENTER_EMAIL_ADDRESS"
              className="min-w-0 flex-1 lg:w-[360px] px-4 sm:px-5 py-3.5 bg-[#1a1a1a] border border-[#333] border-r-0 rounded-l-lg text-white text-sm font-mono placeholder:text-[#555] focus:outline-none focus:border-[#8CF2C3] transition-colors"
            />
            <button className="flex-shrink-0 px-4 sm:px-6 py-3.5 bg-[#8CF2C3] text-[#0D0D0D] font-bold text-xs sm:text-sm rounded-r-lg hover:bg-[#6BD4A5] transition-colors tracking-wider uppercase whitespace-nowrap">
              SUBSCRIBE
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
