import { useNavigate } from "react-router-dom";
import GreenPaymentCard from "../payment/GreenPaymentCard";
import WhitePaymentCard from "../payment/WhitePaymentCard";

export const Pricing: React.FC = () => {
  const navigate = useNavigate();
  const basicList = [
    "1 user",
    "Essential CRM features",
    "No AI-powered task management",
    "Basic analytics dashboard",
    "Email support",
  ];
  const growthList = [
    "1 user",
    "All CRM features",
    "AI-powered task management",
    "Predictive analytics dashboard",
    "Email support",
  ];
  const teamList = [
    "Manage up to 5 team members.",
    "All CRM features",
    "AI-powered task management",
    "Advanced analytics dashboard",
    "Email support",
  ];
  const handleAction = () => {
    navigate("/signup");
  };
  return (
    <div className="flex flex-col items-center justify-center py-12 md:py-20 w-full px-4 sm:px-6">
      {/* Header Section */}
      <div className="w-full max-w-4xl mx-auto text-center mb-12">
        <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold leading-tight">
          Simple{" "}
          <span className="bg-gradient-to-br from-[#028487] to-[#dd900d] text-transparent bg-clip-text">
            Pricing
          </span>{" "}
          for Every Business
        </h2>
        <p className="mt-4 text-sm sm:text-base md:text-lg text-gray-600 max-w-2xl mx-auto">
          Choose a plan that fits your business. No hidden fees.
        </p>
      </div>

      {/* Cards Container */}
      <div className="flex items-center space-x-6">
        <WhitePaymentCard
          name={"Basic Plan"}
          price={"14"}
          features={basicList}
          action={handleAction}
        />
        <GreenPaymentCard
          name={"Growth Plan"}
          price={"29"}
          features={growthList}
          action={handleAction}
        />
        <WhitePaymentCard
          name={"Team Plan"}
          price={"99"}
          features={teamList}
          action={handleAction}
        />
        {/* Add more pricing cards here */}
      </div>
    </div>
  );
};
