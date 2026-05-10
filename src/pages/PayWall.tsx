import { useState } from "react";
import axios from "axios";
import { Header } from "../components/Header";
import Sidebar from "../components/Sidebar";
import Swal from "sweetalert2";
import { FaRegCheckCircle } from "react-icons/fa";
import { motion } from "framer-motion";

type Plan = {
  title?: string;
  name: string;
  price: number;
  features: string[];
  isHighlighted?: boolean;
};

// const monthlyPlans: Plan[] = [
//   {
//     name: "Starter",
//     price: 29,
//     features: [
//       "1 user",
//       "Limited AI Features",
//       "Basic CRM Features",
//       "100 Leads/month",
//     ],
//   },
//   {
//     name: "Growth",
//     price: 59,
//     features: [
//       "1 User",
//       "Core AI Features",
//       "AI CRM Features",
//       "300 Leads/month",
//     ],
//     isHighlighted: true,
//   },
//   {
//     name: "Team",
//     price: 149,
//     features: [
//       "5 Users",
//       "Core AI Features",
//       "AI CRM Features",
//       "1,600 Leads/month",
//     ],
//   },
//   {
//     name: "Scale",
//     price: 349,
//     features: [
//       "10 Users",
//       "Core AI Features",
//       "AI CRM Features",
//       "4,000 Leads/month",
//     ],
//   },
// ];

// const yearlyPlans: Plan[] = [
//   {
//     name: "Starter",
//     price: 300,
//     features: [
//       "1 user",
//       "Limited AI Features",
//       "Basic CRM Features",
//       "100 Leads/month",
//     ],
//   },
//   {
//     name: "Growth",
//     price: 599,
//     features: [
//       "1 User",
//       "Core AI Features",
//       "AI CRM Features",
//       "300 Leads/month",
//     ],
//     isHighlighted: true,
//   },
//   {
//     name: "Team",
//     price: 1499,
//     features: [
//       "5 Users",
//       "All CRM features",
//       "AI-powered task management",
//       "Advanced analytics dashboard",
//       "Email support",
//     ],
//   },
//   {
//     name: "Scale",
//     price: 3490,
//     features: [
//       "10 Users",
//       "Core AI Features",
//       "AI CRM Features",
//       "4,000 Leads/month",
//     ],
//   },
// ];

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

type CheckListProps = { text: string; isHighlighted?: boolean };

const CheckList = ({ text, isHighlighted = false }: CheckListProps) => {
  return (
    <li className="flex items-start space-x-3 mb-3">
      <FaRegCheckCircle
        className={`w-5 h-5 ${
          isHighlighted ? "text-white" : "text-[#1F96DD]"
        } flex-shrink-0 mt-1`}
      />
      <span
        className={`text-sm sm:text-base ${
          isHighlighted ? "text-white" : "text-[#475467]"
        }`}
      >
        {text}
      </span>
    </li>
  );
};

type PaymentPlanCardProps = Plan & {
  billingPeriod: "monthly" | "yearly";
  onSelect: (amount: number) => void;
};

const PaymentPlanCard = ({
  title,
  name,
  price,
  features,
  isHighlighted = false,
  billingPeriod,
  onSelect,
}: PaymentPlanCardProps) => {
  const formattedPrice = price.toLocaleString();

  return (
    <div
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
            /{billingPeriod}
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
            <CheckList key={index} text={text} isHighlighted={isHighlighted} />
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
          onClick={() => onSelect(price)}
        >
          Pay
        </button>
      </div>
    </div>
  );
};

export const PayWall = () => {
  const [isYearly, setIsYearly] = useState(false);
  const displayPlans = isYearly ? yearlyPlans : monthlyPlans;

  const handlePayment = async (amount: number) => {
    // Show loading popup
    Swal.fire({
      title: "Initializing Payment",
      text: "Please wait while we process your payment...",
      allowOutsideClick: false,
      showConfirmButton: false,
      willOpen: () => {
        Swal.showLoading();
      },
    });

    try {
      const token = localStorage.getItem("token");
      const response = await axios.post(
        `${import.meta.env.VITE_BASE_URL}/users/pay`,
        { plan: amount },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      // Close the loading popup when successful
      Swal.close();

      if (response.data.session) {
        window.location.href = response.data.session.url;
      }
    } catch (error: any) {
      // Close loading popup and show error
      Swal.close();

      Swal.fire({
        title: "Payment Error",
        text: error.message || "Failed to initialize payment",
        icon: "error",
        confirmButtonText: "Try Again",
      });
    }
  };

  return (
    <div className="flex h-screen">
      {/* Sidebar */}
      <div>
        <Sidebar />
      </div>

      {/* Main Content */}
      <div className="flex flex-col flex-grow bg-[#E4E7EC] overflow-hidden">
        <Header />
        <div className="flex-grow p-3 overflow-hidden">
          <div className="bg-white rounded-2xl h-full flex flex-col">
            <div className="px-5 py-8">
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.4 }}
                className="flex flex-wrap items-center justify-between gap-4"
              >
                <h3 className="text-xl font-semibold text-[#101928]">
                  Subscriptions
                </h3>
                <div className="flex flex-1 justify-center">
                  <div className="relative bg-[#F9FAFB] p-1 rounded-lg flex">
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
                        isYearly
                          ? "translate-x-[calc(100%+0.25rem)]"
                          : "translate-x-0"
                      }`}
                      style={{ width: "calc(50% - 0.5rem)" }}
                      transition={{
                        type: "spring",
                        stiffness: 500,
                        damping: 30,
                      }}
                      layout
                    />
                  </div>
                </div>
              </motion.div>
            </div>
            <div className="px-5 pb-8 flex-grow overflow-y-auto">
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-4">
                {displayPlans.map((plan) => (
                  <PaymentPlanCard
                    key={plan.name}
                    {...plan}
                    billingPeriod={isYearly ? "yearly" : "monthly"}
                    onSelect={handlePayment}
                  />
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
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
