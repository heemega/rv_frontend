import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Header from "../components/getStarted/Header";
import { Footer } from "../components/getStarted/Footer";
import { FaRegCheckCircle } from "react-icons/fa";
import { useNavigate } from "react-router-dom";

type Plan = {
  title?: string;
  name: string;
  price: number;
  features: string[];
  isHighlighted?: boolean;
};

const monthlyPlans: Plan[] = [
  {
    title: "AI Sales Representative",
    name: "Standard",
    price: 1999,
    features: [
      "1 user",
      "All AI functionalities",
      "Advanced predictive analytics",
      "Individual support",
      "5000 Credits ",
    ],
  },
  {
    title: "AI Sales Team",
    name: "5 Licenses",
    price: 8999,
    features: [
      "5 Users",
      "All AI functionalities",
      "Advanced predictive analytics",
      "Access to live person support",
      "25,000 credits per month",
    ],
    isHighlighted: true,
  },
  {
    title: "AI Sales Scale",
    name: "10 Licenses",
    price: 17999,
    features: [
      "10 Users",
      "All AI functionalities",
      "Advanced predictive analytics",
      "Access to live person support",
      "50,000 credits per month",
    ],
  },
];

const yearlyPlans: Plan[] = [
  {
    title: "AI Sales Representative",
    name: "Standard",
    price: 19999,
    features: [
      "1 user",
      "All AI functionalities",
      "Advanced predictive analytics",
      "Individual support",
      "5000 Credits",
    ],
  },
  {
    title: "AI Sales Team",
    name: "5 Licenses",
    price: 89990,
    features: [
      "5 Users",
      "All AI functionalities",
      "Advanced predictive analytics",
      "Access to live person support",
      "25,000 credits per month",
    ],
    isHighlighted: true,
  },
  {
    title: "AI Sales Scale",
    name: "10 Licenses",
    price: 179990,
    features: [
      "10 Users",
      "All AI functionalities",
      "Advanced predictive analytics",
      "Access to live person support",
      "50,000 credits per month",
    ],
  },
];

const CheckList: React.FC<{ text: string; isWhite?: boolean }> = ({
  text,
  isWhite = false,
}) => {
  return (
    <li className="flex items-start space-x-3 mb-3">
      <FaRegCheckCircle
        className={`w-5 h-5 ${
          isWhite ? "text-white" : "text-[#1F96DD]"
        } flex-shrink-0 mt-1`}
      />
      <span
        className={`text-sm sm:text-base ${
          isWhite ? "text-white" : "text-[#475467]"
        }`}
      >
        {text}
      </span>
    </li>
  );
};

const PricingCard: React.FC<{
  title?: string;
  name: string;
  price: number;
  features: string[];
  isHighlighted?: boolean;
  isYearly?: boolean;
  action?: () => void;
}> = ({
  title,
  name,
  price,
  features,
  isHighlighted = false,
  isYearly = false,
  action,
}) => {
  const formattedPrice = price.toLocaleString();

  return (
    <motion.div
      initial={{ scale: 0.95 }}
      animate={{ scale: 1 }}
      transition={{ duration: 0.3 }}
      className={`flex h-full flex-col p-6 sm:p-8 border rounded-2xl w-full max-w-md mx-auto ${
        isHighlighted
          ? "bg-gradient-to-b from-[#1F93DE] to-[#18BFD1] border-transparent shadow-xl"
          : "bg-white border-[#D4D0D0] shadow-lg"
      }`}
    >
      <div>
        <p
          className={`font-normal text-base mb-4 ${
            isHighlighted ? "text-white" : "text-[#475467]"
          }`}
        >
          {title}
        </p>
        <h4
          className={`font-semibold text-2xl ${
            isHighlighted ? "text-white" : "text-[#101928]"
          }`}
        >
          {name}
        </h4>
      </div>
      <div>
        <h4
          className={`font-semibold text-3xl sm:text-4xl my-8 ${
            isHighlighted ? "text-white" : "text-[#101928]"
          }`}
        >
          €{formattedPrice}{" "}
          <span className="font-normal text-base text-inherit">
            /{isYearly ? "yearly" : "monthly"}
          </span>
        </h4>
      </div>
      <div className="mb-6">
        <h4
          className={`my-6 ${isHighlighted ? "text-white" : "text-[#101928]"}`}
        >
          Features:
        </h4>
        <ul className="list-none">
          {features.map((text, index) => (
            <CheckList key={index} text={text} isWhite={isHighlighted} />
          ))}
        </ul>
      </div>
      <div className="mt-auto pt-8">
        <button
          className={`w-full font-bold py-3 px-6 rounded-full transition ${
            isHighlighted
              ? "text-[#1F96DD] bg-white hover:bg-gray-100"
              : "text-white bg-gradient-to-b from-[#1F96DD] to-[#19BDD2] hover:from-[#1a85c2] hover:to-[#15a7b8]"
          }`}
          onClick={action}
        >
          {"Try for free"}
        </button>
      </div>
    </motion.div>
  );
};

export const Pricing: React.FC = () => {
  const [isYearly, setIsYearly] = useState(false);
  const plans = isYearly ? yearlyPlans : monthlyPlans;
  const navigate = useNavigate();
  const handleNavigateToTrustedPartners = () => {
    navigate("/", { state: { scrollTo: "trusted-partners" } });
  };

  return (
    <>
      <Header />
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12">
        {/* Header Section */}
        <div className="flex flex-col items-center mb-12 md:mb-16">
          <motion.h4
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="font-semibold text-3xl sm:text-5xl md:text-6xl leading-tight tracking-tight text-[#0E121B] text-center max-w-4xl"
          >
            Simple{" "}
            <span className="bg-clip-text text-transparent bg-gradient-to-r from-[#0177D2] to-[#00CFC7]">
              Pricing
            </span>{" "}
            for Every Business
          </motion.h4>
          <motion.span
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="block font-normal text-sm sm:text-base leading-6 text-[#525866] text-center mt-4 max-w-2xl"
          >
            Choose a plan that fits your business. No hidden fees.
          </motion.span>

          {/* Custom Toggle Switch */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="relative mt-8 bg-[#F9FAFB] p-1 rounded-lg flex"
          >
            <button
              onClick={() => setIsYearly(false)}
              className={`relative z-10 px-4 sm:px-6 py-2 rounded-md text-sm font-medium transition-colors ${
                !isYearly ? "text-[#101928]" : "text-[#667085]"
              }`}
            >
              Monthly
            </button>
            <button
              onClick={() => setIsYearly(true)}
              className={`relative z-10 px-4 sm:px-6 py-2 rounded-md text-sm font-medium transition-colors ${
                isYearly ? "text-[#101928]" : "text-[#667085]"
              }`}
            >
              Annual
            </button>
            <motion.div
              className={`absolute top-1 bottom-1 left-1 bg-white shadow-sm rounded-md z-0 ${
                isYearly ? "translate-x-[calc(100%+0.25rem)]" : "translate-x-0"
              }`}
              style={{ width: "calc(50% - 0.5rem)" }}
              transition={{ type: "spring", stiffness: 500, damping: 30 }}
              layout
            />
          </motion.div>
        </div>

        {/* Pricing Cards */}
        <div className="mt-12">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5 }}
            className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-4 mx-auto w-full max-w-6xl"
          >
            <AnimatePresence mode="wait">
              {plans.map((plan, index) => (
                <motion.div
                  key={`${isYearly ? "yearly" : "monthly"}-${index}`}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  transition={{ duration: 0.3, delay: index * 0.1 }}
                  className="flex h-full"
                >
                  <PricingCard
                    title={plan.title}
                    name={plan.name}
                    price={plan.price}
                    features={plan.features}
                    isHighlighted={plan.isHighlighted}
                    isYearly={isYearly}
                    action={handleNavigateToTrustedPartners}
                  />
                </motion.div>
              ))}
              <a
                href="https://calendly.com/hafiz-mama-4_m/30min"
                target="_blank"
                rel="noopener noreferrer"
                className="group flex h-full min-h-[420px] flex-col justify-between rounded-2xl border border-[#B2DDFF] bg-gradient-to-br from-[#0F172A] via-[#1267B2] to-[#19BDD2] p-6 text-white shadow-lg transition-transform duration-200 hover:-translate-y-1 hover:shadow-xl sm:p-8"
              >
                <div>
                  <span className="inline-flex rounded-full border border-white/25 bg-white/10 px-3 py-1 text-xs font-semibold uppercase tracking-[0.12em] text-white/90">
                    Enterprise
                  </span>
                  <h4 className="mt-5 text-2xl font-semibold sm:text-3xl">
                    Talk to sales
                  </h4>
                  <p className="mt-4 max-w-xs text-sm leading-6 text-white/85 sm:text-base">
                    Need a custom plan, larger team setup, or onboarding
                    support? Book a quick call and we&apos;ll tailor it with
                    you.
                  </p>
                </div>
                <div className="mt-10 flex items-center justify-between rounded-2xl border border-white/15 bg-white/10 px-5 py-4 backdrop-blur-sm">
                  <span className="text-sm font-medium text-white">
                    Book a 30 min call
                  </span>
                  <span className="text-xl transition-transform duration-200 group-hover:translate-x-1">
                    →
                  </span>
                </div>
              </a>
            </AnimatePresence>
          </motion.div>
        </div>

        {/* CTA Section */}
        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="mt-20"
        >
          <div className="py-12 px-6 sm:px-8 md:px-12 bg-gradient-to-b from-[#1F93DE]/17 to-[#18BFD1]/16 rounded-2xl">
            <div className="flex flex-col items-center text-center max-w-3xl mx-auto">
              <h4 className="font-semibold text-2xl sm:text-4xl leading-tight tracking-tight text-[#0E121B]">
                Ready to Close More Deals with Less Work?
              </h4>
              <span className="block font-normal text-sm sm:text-base leading-6 text-[#525866] mt-4">
                Start your free trial now and join top sales teams using LeadRep
                AI to automate their workflow, follow-ups, and pipeline updates
                risk free and card free.
              </span>
              <button
                className="mt-6 w-full sm:w-auto bg-gradient-to-b from-[#1F96DD] to-[#19BDD2] text-white font-bold py-3 px-8 rounded-full transition hover:from-[#1a85c2] hover:to-[#15a7b8]"
                onClick={handleNavigateToTrustedPartners}
              >
                Get Started
              </button>
            </div>
          </div>
        </motion.div>
      </div>
      <Footer />
    </>
  );
};
