import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { type MouseEvent } from "react";
import LinkToApp from "../LinkToApp";

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [, setLocation] = useLocation();

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 50);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const handleLogoClick = (e: MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    setLocation("/");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <nav
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        scrolled ? "bg-[#0D0D0D]/95 backdrop-blur-md border-b border-[#1a1a1a]" : "bg-transparent"
      }`}
    >
      <div className="max-w-[1400px] mx-auto px-6 lg:px-10">
        <div className="flex items-center justify-between h-[72px]">
          <a href="/" onClick={handleLogoClick} className="flex items-center gap-2.5">
            <img src="/logo.png" alt="Stratify" className="w-9 h-9 rounded-lg" />
            <div className="flex flex-col leading-none">
              <span className="text-white font-bold text-lg tracking-wider">Stratify</span>
              <span className="text-[#8CF2C3] text-[9px] font-semibold tracking-[0.3em] uppercase">PROTOCOL</span>
            </div>
          </a>

          <div className="hidden md:flex items-center gap-8">
            <a href="#services" className="text-[#999] hover:text-white transition-colors text-sm font-medium tracking-wider uppercase">
              FEATURES
            </a>
            <a href="#infrastructure" className="text-[#999] hover:text-white transition-colors text-sm font-medium tracking-wider uppercase">
              INFRASTRUCTURE
            </a>
            <a href="#solutions" className="text-[#999] hover:text-white transition-colors text-sm font-medium tracking-wider uppercase">
              SOLUTIONS
            </a>
          </div>

          <div className="hidden md:flex items-center gap-3">
            <LinkToApp className="px-5 py-2.5 bg-[#8CF2C3] text-[#0D0D0D] font-semibold text-sm rounded-lg hover:bg-[#6BD4A5] transition-colors tracking-wider uppercase">
              LAUNCH APP
            </LinkToApp>
          </div>

          <button
            className="md:hidden text-white p-2"
            onClick={() => setMobileOpen(!mobileOpen)}
          >
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              {mobileOpen ? (
                <path d="M6 6L18 18M6 18L18 6" />
              ) : (
                <path d="M4 6H20M4 12H20M4 18H20" />
              )}
            </svg>
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="md:hidden bg-[#0D0D0D] border-t border-[#1a1a1a] px-6 py-6 space-y-4">
          <a href="#services" className="block text-[#999] hover:text-white transition-colors text-sm font-medium tracking-wider uppercase" onClick={() => setMobileOpen(false)}>
            FEATURES
          </a>
          <a href="#infrastructure" className="block text-[#999] hover:text-white transition-colors text-sm font-medium tracking-wider uppercase" onClick={() => setMobileOpen(false)}>
            INFRASTRUCTURE
          </a>
          <a href="#solutions" className="block text-[#999] hover:text-white transition-colors text-sm font-medium tracking-wider uppercase" onClick={() => setMobileOpen(false)}>
            SOLUTIONS
          </a>
          <LinkToApp className="block w-full text-center px-5 py-2.5 bg-[#8CF2C3] text-[#0D0D0D] font-semibold text-sm rounded-lg tracking-wider uppercase">
            LAUNCH APP
          </LinkToApp>
        </div>
      )}
    </nav>
  );
}
