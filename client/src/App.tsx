import { useEffect, useRef } from "react";
import { Route, Switch } from "wouter";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Navbar from "./components/sections/Navbar";
import Hero from "./components/sections/Hero";
import Marquee from "./components/sections/Marquee";
import Services from "./components/sections/Services";
import Infrastructure from "./components/sections/Infrastructure";
import Governance from "./components/sections/Governance";
import Enterprise from "./components/sections/Enterprise";
import Stats from "./components/sections/Stats";
import Deployments from "./components/sections/Deployments";
import Partners from "./components/sections/Partners";
import Research from "./components/sections/Research";
import Newsletter from "./components/sections/Newsletter";
import Footer from "./components/sections/Footer";
import AppPage from "./pages/AppPage";
import BlogPage from "./pages/BlogPage";
import BlogArticlePage from "./pages/BlogArticlePage";
import DocsPage from "./pages/DocsPage";
import PrivacyPolicyPage from "./pages/PrivacyPolicyPage";
import TermsOfServicePage from "./pages/TermsOfServicePage";

gsap.registerPlugin(ScrollTrigger);

function LandingPage() {
  const mainRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!mainRef.current) return;

    const sections = mainRef.current.querySelectorAll(".gsap-reveal");
    sections.forEach((section) => {
      gsap.fromTo(
        section,
        { opacity: 0, y: 60 },
        {
          opacity: 1,
          y: 0,
          duration: 1,
          ease: "power3.out",
          scrollTrigger: {
            trigger: section,
            start: "top 85%",
            end: "top 50%",
            toggleActions: "play none none none",
          },
        }
      );
    });

    return () => {
      ScrollTrigger.getAll().forEach((t) => t.kill());
    };
  }, []);

  return (
    <div ref={mainRef} className="w-full min-h-screen bg-[#0D0D0D]">
      <Navbar />
      <Hero />
      <Marquee />
      <div className="gsap-reveal"><Services /></div>
      <div className="gsap-reveal"><Infrastructure /></div>
      <div className="gsap-reveal"><Governance /></div>
      <div className="gsap-reveal"><Enterprise /></div>
      <Stats />
      <div className="gsap-reveal"><Deployments /></div>
      <div className="gsap-reveal"><Partners /></div>
      <div className="gsap-reveal"><Research /></div>
      <Newsletter />
      <Footer />
    </div>
  );
}

function App() {
  return (
    <Switch>
      <Route path="/app" component={AppPage} />
      <Route path="/blog/:slug" component={BlogArticlePage} />
      <Route path="/blog" component={BlogPage} />
      <Route path="/docs" component={DocsPage} />
      <Route path="/privacy-policy" component={PrivacyPolicyPage} />
      <Route path="/terms-of-service" component={TermsOfServicePage} />
      <Route path="/" component={LandingPage} />
    </Switch>
  );
}

export default App;
