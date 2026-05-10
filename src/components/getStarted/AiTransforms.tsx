import React from "react";
import { IconType } from "react-icons";
import { PiBuildingOfficeBold } from "react-icons/pi";
import { BsChatDotsFill } from "react-icons/bs";
import { RiRobot3Fill } from "react-icons/ri";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";

interface CardProps {
  icon: IconType;
  title: string;
  description: string;
  onClick?: () => void;
}
const Card: React.FC<CardProps> = ({
  icon: Icon,
  title,
  description,
  onClick,
}) => {
  return (
    <motion.div
      whileHover={{ y: -5 }}
      whileTap={{ scale: 0.98 }}
      transition={{ type: "spring", stiffness: 400, damping: 10 }}
      className="inset-shadow-sm rounded-xl cursor-pointer"
      onClick={onClick}
      role={onClick ? "button" : "article"}
      aria-label={onClick ? `${title} - click to learn more` : title}
    >
      <div className="flex flex-col items-center p-6 bg-white rounded-xl shadow-lg border border-[#E1E4EA] hover:shadow-xl hover:border-[#028487]/30 transition-all duration-300 h-full">
        {/* Icon with animated gradient background */}
        <motion.div
          initial={{ scale: 1 }}
          whileHover={{ scale: 1.05 }}
          className="mb-4 bg-gradient-to-b from-[#717784]/10 to-white p-4 rounded-3xl"
        >
          <div className="bg-white h-16 w-16 flex justify-center items-center rounded-2xl shadow-sm">
            <Icon className="h-8 w-8 text-[#525866] transition-colors duration-300 group-hover:text-[#028487]" />
          </div>
        </motion.div>

        {/* Content */}
        <div className="text-center">
          <h4 className="text-[#101928] font-semibold text-xl md:text-2xl leading-7 md:leading-8 tracking-tight mb-2">
            {title}
          </h4>
          <p className="text-[#475467] font-normal text-sm md:text-base leading-5 md:leading-6">
            {description}
          </p>
        </div>

        {/* Optional interactive element */}
        {onClick && (
          <div className="mt-4 flex items-center text-[#028487] font-medium transition-all duration-300 group-hover:translate-x-1">
            Learn more
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-4 w-4 ml-1"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M9 5l7 7-7 7"
              />
            </svg>
          </div>
        )}
      </div>
    </motion.div>
  );
};

export const AiTransforms: React.FC = () => {
  const navigate = useNavigate();

  const handleFindLeads = () => {
    navigate("/get-started", { state: { scrollTo: "trusted-partners" } });
  };
  const cardList = [
    {
      icon: PiBuildingOfficeBold,
      title: "Legacy CRM",
      description:
        "Useful for data storage, but admins waste hours on manual data entry and maintenance",
    },
    {
      icon: BsChatDotsFill,
      title: "Email Automation Tools",
      description:
        "Automate blast emails, but can't log meetings or adapt strategy in real time",
    },
    {
      icon: RiRobot3Fill,
      title: "LeadRep AI",
      description:
        "The only CRM that does your admin for you: follow-ups, scheduling, logging, nudges, and more—so you can sell, not get stuck with paperwork.",
    },
  ];

  return (
    <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-12 lg:py-16">
      {/* Header Section */}
      <div className="flex flex-col items-center mb-8 md:mb-12 lg:mb-16">
        <h4 className="font-semibold text-3xl sm:text-4xl md:text-5xl lg:text-6xl leading-tight tracking-tight text-[#0E121B] text-center w-full md:w-10/12 lg:w-4/6 px-4">
          How LeadRep AI Transforms Your Workflow
        </h4>
        <span className="block font-normal text-sm sm:text-base leading-5 sm:leading-6 text-[#525866] text-center mt-4 w-full md:w-8/12 lg:w-6/12 px-4">
          Ditch tedious admin for proactive sales automation. Here's how we
          stack up:
        </span>
      </div>

      {/* Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-4 md:gap-6 px-4 sm:px-0 py-6 md:py-8 lg:py-12">
        {cardList.map((card, index) => (
          <div key={index} className="flex">
            <Card
              icon={card.icon}
              title={card.title}
              description={card.description}
            />
          </div>
        ))}
      </div>

      {/* CTA Section */}
      <div className="p-4 sm:p-6 md:p-8 lg:p-12">
        <div className="py-8 sm:py-10 md:py-12 lg:py-16 px-6 sm:px-8 md:px-10 lg:px-12 bg-gradient-to-b from-[#1F93DE]/17 to-[#18BFD1]/16 rounded-xl lg:rounded-2xl">
          <div className="flex flex-col items-center">
            <h4 className="font-semibold text-2xl sm:text-3xl md:text-4xl lg:text-5xl leading-tight tracking-tight text-[#0E121B] text-center w-full md:w-10/12 lg:w-1/2 px-4">
              Ready to Close More Deals with Less Work?
            </h4>
            <span className="block font-normal text-sm sm:text-base leading-5 sm:leading-6 text-[#525866] text-center mt-4 w-full md:w-10/12 lg:w-2/3 px-4">
              Start your free trial now and join top sales teams using LeadRep
              AI to automate their workflow, follow-ups, and pipeline updates
              risk free and card free.
            </span>
            <button
              className={`bg-gradient-to-b from-[#1F96DD] to-[#19BDD2] text-white font-bold py-2 px-4 sm:py-3 sm:px-6 rounded-xl lg:rounded-2xl transition whitespace-nowrap mt-6 text-sm sm:text-base`}
              onClick={handleFindLeads}
              type="button"
            >
              Find Leads Now
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
