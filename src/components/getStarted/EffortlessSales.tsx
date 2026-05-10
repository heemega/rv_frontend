import React from "react";
import conversation from "../../assets/images/conversation.png";
import people from "../../assets/images/people.png";
import socials from "../../assets/images/socials.png";
import crmSync from "../../assets/images/circleImage.png";
import call from "../../assets/images/call.png";
import dealPipeline from "../../assets/images/dealPipeline.png";
import { IoCheckbox } from "react-icons/io5";
import { useNavigate } from "react-router-dom";

interface CardProps {
  title: string;
  description: string;
  image: string;
  imagePadding?: boolean;
  position: number;
}

const Card: React.FC<CardProps> = ({
  title,
  description,
  image,
  imagePadding = false,
  position,
}) => {
  return (
    <div className="bg-[rgb(245,247,250)] rounded-2xl h-full flex flex-col">
      {/* Image container with responsive height */}
      <div
        className={`${
          imagePadding ? "p-4 md:p-6" : ""
        } flex-shrink-0 h-48 sm:h-64 md:h-80 lg:h-96`}
      >
        <div className="w-full h-full overflow-hidden rounded-t-2xl">
          <img
            src={image}
            alt={title}
            className={`w-full h-full object-cover md:object-contain ${
              position === 3 ? "md:object-fill" : ""
            }`}
          />
        </div>
      </div>

      {/* Text content with responsive padding and sizing */}
      <div className="px-4 pb-4 md:p-6 flex-grow flex flex-col min-h-[120px] sm:min-h-[150px] md:min-h-[180px]">
        <h4 className="text-lg sm:text-xl md:text-2xl text-[#0E121B] font-semibold leading-6 md:leading-7 tracking-[-0.04em] mb-2 line-clamp-2">
          {title}
        </h4>
        <div className="flex-grow">
          <p className="text-sm sm:text-base text-[#0E121B] font-normal leading-5 sm:leading-6 tracking-[-0.02em] line-clamp-3">
            {description}
          </p>
        </div>
      </div>
    </div>
  );
};

export const EffortlessSales: React.FC = () => {
  const navigate = useNavigate();
  const listOptions = [
    "Auto-capture leads from inbox, forms & LinkedIn",
    "Smart AI reminders so you never miss a follow-up",
    "One-click meeting scheduling for demos & calls",
  ];
  const pipelineOptions = [
    "Real-time deal tracking & pipeline updates",
    "Click-to-call, auto reminders, and email logging",
    "Actionable workflow insights & AI notifications",
  ];
  const handleFindLeads = () => {
    navigate("/get-started", { state: { scrollTo: "trusted-partners" } });
  };

  return (
    <div>
      {/* Hero Section */}
      <div className="py-10 md:py-20 px-4 sm:px-6 md:px-8 lg:px-12">
        <div className="w-full lg:w-1/2">
          <h4 className="text-3xl sm:text-4xl md:text-5xl lg:text-[56px] text-[#0E121B] font-semibold leading-tight sm:leading-snug md:leading-16 tracking-[-4%]">
            Effortless Sales Productivity
          </h4>
          <span className="text-sm sm:text-base text-[#0E121B] font-normal leading-5 sm:leading-6 tracking-[-2%] block mt-3">
            LeadRep automates follow-ups,
            syncs your pipeline, and handles admin so you close more deals with
            less effort.
          </span>
        </div>

        {/* Card Grid - Responsive layout */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-6 md:mt-8">
          <Card
            title={"Instant, Personalized Outreach"}
            description={
              "Let AI craft and send follow-ups at the perfect moment—so every lead gets personal attention, instantly."
            }
            image={conversation}
            imagePadding
            position={1}
          />
          <Card
            title={"Automatic CRM Sync & Updates"}
            description={
              "Meetings, calls, emails, notes—all logged automatically, so your pipeline is always up to date."
            }
            image={crmSync}
            position={2}
          />
          <Card
            title={"Seamless Tool Integration"}
            description={ "Works out-of-the-box with Gmail, Outlook, Calendar, and more."
            }
            image={socials}
            position={3}
          />
          <Card
            title={"Instant, Personalized Outreach"}
            description={
              "Let AI craft and send follow-ups at the perfect moment—so every lead gets personal attention, instantly."
            }
            image={people}
            position={4}
          />
        </div>
      </div>

      {/* Bottom Section with Image */}
      <div className="py-10 md:py-20 px-4 sm:px-6 md:px-8 bg-linear-to-b from-[#1F93DE]/17 to-[#18BFD1]/16">
        <div className="flex flex-col lg:flex-row gap-8 lg:gap-16">
          <div className="w-full lg:w-1/2 flex items-center">
            <div>
              <h4 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl text-[#0E121B] font-semibold leading-tight sm:leading-snug md:leading-16 tracking-[-4%]">
                Connect Your Workflow AI Handles the Admin
              </h4>
              <div className="w-full lg:w-3/4 py-3 md:py-4">
                <span className="block text-sm sm:text-base text-[#525866] font-normal leading-5 sm:leading-6 tracking-[-2%]">
                  Effortlessly sync all your tasks, emails, and meetings from
                  your favorite tools—LeadRep keeps track, nudges you (or does
                  it for you), and logs every touch.
                </span>
              </div>
              <ul className="space-y-3 md:space-y-4">
                {listOptions.map((item, index) => (
                  <li key={index} className="flex items-start space-x-3">
                    <IoCheckbox className="w-5 h-5 text-[#35ADE9] flex-shrink-0 mt-0.5" />
                    <span className="text-sm sm:text-base md:text-lg text-[#101928]">
                      {item}
                    </span>
                  </li>
                ))}
              </ul>
              <button
                className={`bg-linear-to-b from-[#1F96DD] to-[#19BDD2] text-white font-bold py-2 md:py-3 px-4 md:px-6 rounded-2xl transition whitespace-nowrap mt-4 md:mt-5 text-sm sm:text-base`}
                onClick={handleFindLeads}
                type="button"
              >
                Find Leads Now
              </button>
            </div>
          </div>
          <div className="w-full lg:w-1/2 flex justify-center lg:justify-end">
            <img src={call} alt="" className="w-full max-w-lg lg:max-w-none" />
          </div>
        </div>
      </div>
      <div className="py-10 md:py-20 px-4 sm:px-6 md:px-8">
        <div className="flex flex-col lg:flex-row gap-8 lg:gap-16">
          <div className="w-full lg:w-1/2 flex items-center">
            <div>
              <h4 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl text-[#0E121B] font-semibold leading-tight sm:leading-snug md:leading-16 tracking-[-4%]">
                Let AI Do Your Pipeline Work
              </h4>
              <div className="w-full lg:w-3/4 py-3 md:py-4">
                <span className="block text-sm sm:text-base text-[#525866] font-normal leading-5 sm:leading-6 tracking-[-2%]">
                  Never lose track: LeadRep automatically updates deals, sends
                  nudges, and keeps you on top of every opportunity—no manual
                  logging needed.
                </span>
              </div>
              <ul className="space-y-3 md:space-y-4">
                {pipelineOptions.map((item, index) => (
                  <li key={index} className="flex items-start space-x-3">
                    <IoCheckbox className="w-5 h-5 text-[#35ADE9] flex-shrink-0 mt-0.5" />
                    <span className="text-sm sm:text-base md:text-lg text-[#101928]">
                      {item}
                    </span>
                  </li>
                ))}
              </ul>
              <button
                className={`bg-linear-to-b from-[#1F96DD] to-[#19BDD2] text-white font-bold py-2 md:py-3 px-4 md:px-6 rounded-2xl transition whitespace-nowrap mt-4 md:mt-5 text-sm sm:text-base`}
                onClick={handleFindLeads}
                type="button"
              >
                Find Leads Now
              </button>
            </div>
          </div>
          <div className="w-full lg:w-1/2 flex justify-center lg:justify-end">
            <img
              src={dealPipeline}
              alt=""
              className="w-full max-w-lg lg:max-w-none"
            />
          </div>
        </div>
      </div>
    </div>
  );
};
