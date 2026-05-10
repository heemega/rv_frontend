import React, { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import Header from "../components/getStarted/Header";
import { TrustedPartners } from "../components/getStarted/TrustedPartners";
import IndustryCaseStudies from "../components/getStarted/IndustryCaseStudies";
import { EffortlessSales } from "../components/getStarted/EffortlessSales";
import { Footer } from "../components/getStarted/Footer";
import { AiTransforms } from "../components/getStarted/AiTransforms";
import { ProductVideo } from "../components/getStarted/ProductVideo";
import { useSEO } from "../hooks/useSEO";

export const GetStarted: React.FC = () => {
  const [showCookieBanner, setShowCookieBanner] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  useSEO({
    title: "LeadRep AI - Transform Your Sales with AI-Powered Lead Generation",
    description: "Discover how LeadRep AI revolutionizes customer relationship management with intelligent lead generation, automated workflows, and powerful analytics. Start your 7-day free trial today.",
    keywords: "AI lead generation, CRM automation, sales intelligence, B2B leads, customer relationship management, sales automation platform, Asset Management, Asset Managers, Private Equity, Venture Capital, Limited Partner, General Partner, VC, PE, ETF, Equities, Allocators, Fund distribution, External Managers, AuM, Assets under Management, Signals",
    canonicalUrl: "https://leadrep.ai/",
    ogImage: "https://leadrep.ai/leadRep-logo.png",
    structuredData: {
      type: "SoftwareApplication",
      data: {
        price: "0",
        socialLinks: ["https://linkedin.com/company/leadrep-ai"]
      }
    }
  });

  useEffect(() => {
    const consent = localStorage.getItem("cookiesConsent");
    if (!consent) {
      setShowCookieBanner(true);
    }
  }, []);

  useEffect(() => {
    const navigationState = location.state as { scrollTo?: string } | null;
    if (navigationState?.scrollTo) {
      const target = document.getElementById(navigationState.scrollTo);
      if (target) {
        setTimeout(() => {
          target.scrollIntoView({ behavior: "smooth", block: "start" });
        }, 100);
      }
      navigate(location.pathname, { replace: true, state: undefined });
    }
  }, [location, navigate]);
  const handleConsent = (decision: "accepted" | "declined") => {
    localStorage.setItem("cookiesConsent", decision);
    setShowCookieBanner(false);
  };

  return (
    <>
      <Header />
      <TrustedPartners />
      <ProductVideo />
      <IndustryCaseStudies />
      <EffortlessSales />
      <AiTransforms />
      <Footer />

      {/* Cookie consent banner */}
      {showCookieBanner && (
        <div className="fixed bottom-0 left-0 right-0 bg-gray-500/50  text-black p-4 flex flex-col sm:flex-row items-center justify-between gap-3 z-50">
          <p className="text-sm text-center sm:text-left text-white">
            We use cookies to improve your experience. You can accept or decline
            the use of cookies.
          </p>
          <div className="flex gap-2">
            <button
              onClick={() => setShowCookieBanner(false)}
              className="rounded-md border border-white px-4 py-2 text-sm font-medium text-white  transition"
            >
              Decline
            </button>
            <button
              onClick={() => handleConsent("accepted")}
              className="rounded-md bg-gradient-to-b from-[#1F96DD] to-[#19BDD2] px-4 py-2 text-sm font-semibold text-white transition"
            >
              Accept
            </button>
          </div>
        </div>
      )}
    </>
  );
};
