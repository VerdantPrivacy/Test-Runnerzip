import { useLocation } from "wouter";
import { type MouseEvent } from "react";

const exploreLinks = [
  { label: "Home", href: "/" },
  { label: "Features", href: "#services" },
  { label: "Infrastructure", href: "#infrastructure" },
  { label: "Research Papers", href: "/blog" },
];
const servicesLinks = [
  { label: "Strategy Builder", href: "/app" },
  { label: "Execution Engine", href: "/app" },
  { label: "Documentation", href: "/docs" },
  { label: "Grant Program", href: "#" },
];

export default function Footer() {
  const [, setLocation] = useLocation();

  const handleNav = (e: MouseEvent<HTMLAnchorElement>, href: string) => {
    if (href.startsWith("/")) {
      e.preventDefault();
      setLocation(href);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  return (
    <footer className="relative w-full bg-[#0D0D0D] border-t border-[#1a1a1a]">
      <div className="max-w-[1400px] mx-auto px-6 lg:px-10 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12">
          <div>
            <a
              href="/"
              onClick={(e) => handleNav(e, "/")}
              className="flex items-center gap-2.5 mb-4"
            >
              <img src="/logo.png" alt="Stratify" className="w-9 h-9 rounded-lg" />
              <span className="text-white font-bold text-lg tracking-wider">STRATIFY</span>
            </a>
            <p className="text-[#666] text-sm font-mono leading-relaxed mb-6 max-w-[220px]">
              The strategy superapp for agentic finance. Built for Solana. Powered by{" "}
              <a href="https://openclaw.ai" target="_blank" rel="noopener noreferrer" className="text-[#8CF2C3] hover:underline">OpenClaw AI</a>.
            </p>
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-[#8CF2C3] animate-pulse-dot" />
              <span className="text-[#8CF2C3] text-xs font-mono tracking-widest uppercase">
                ALL SYSTEMS OPERATIONAL
              </span>
            </div>
          </div>

          <div>
            <h4 className="text-[#666] text-xs font-mono tracking-[0.2em] uppercase mb-6">
              EXPLORE
            </h4>
            <ul className="space-y-3">
              {exploreLinks.map((link) => (
                <li key={link.label}>
                  <a
                    href={link.href}
                    onClick={(e) => handleNav(e, link.href)}
                    className="text-white text-sm hover:text-[#8CF2C3] transition-colors"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="text-[#666] text-xs font-mono tracking-[0.2em] uppercase mb-6">
              SERVICES
            </h4>
            <ul className="space-y-3">
              {servicesLinks.map((link) => (
                <li key={link.label}>
                  <a
                    href={link.href}
                    onClick={(e) => handleNav(e, link.href)}
                    className="text-white text-sm hover:text-[#8CF2C3] transition-colors"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="text-[#666] text-xs font-mono tracking-[0.2em] uppercase mb-6">
              CONNECT
            </h4>
            <div className="flex gap-3 mb-8">
              <a
                href="https://x.com/Stratify_xyz"
                target="_blank"
                rel="noopener noreferrer"
                className="w-10 h-10 rounded-lg border border-[#333] flex items-center justify-center hover:border-[#8CF2C3] transition-colors group"
              >
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none" className="text-[#999] group-hover:text-[#8CF2C3] transition-colors">
                  <path d="M12.6 1H14.9L9.9 6.8L15.8 15H11.2L7.5 10.1L3.3 15H1L6.3 8.8L0.6 1H5.3L8.7 5.5L12.6 1ZM11.8 13.6H13.1L4.6 2.3H3.2L11.8 13.6Z" fill="currentColor" />
                </svg>
              </a>
            </div>
          </div>
        </div>
      </div>

      <div className="border-t border-[#1a1a1a]">
        <div className="max-w-[1400px] mx-auto px-6 lg:px-10 py-6 flex flex-col md:flex-row items-center justify-between gap-4">
          <span className="text-[#555] text-xs font-mono tracking-wider uppercase">
            &copy; 2026 STRATIFY PROTOCOL. ALL RIGHTS RESERVED.
          </span>
          <div className="flex gap-6">
            <a
              href="/privacy-policy"
              onClick={(e) => handleNav(e, "/privacy-policy")}
              className="text-[#555] text-xs font-mono tracking-wider uppercase hover:text-white transition-colors"
            >
              PRIVACY POLICY
            </a>
            <a
              href="/terms-of-service"
              onClick={(e) => handleNav(e, "/terms-of-service")}
              className="text-[#555] text-xs font-mono tracking-wider uppercase hover:text-white transition-colors"
            >
              TERMS OF SERVICE
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
