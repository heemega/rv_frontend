import { LiaGraduationCapSolid } from "react-icons/lia";
import {
  FaUserTie,
  FaMoneyBillAlt,
  FaTasks,
  FaSitemap,
  FaExclamationTriangle,
  FaBullseye,
  FaComments,
  FaChartLine,
} from "react-icons/fa";
import { IconType } from "react-icons";
import male from "../../assets/images/buyerPersonaImages/male.jpeg";
import female from "../../assets/images/buyerPersonaImages/female.jpeg";
import { HiMiniBuildingOffice2 } from "react-icons/hi2";
import { useEffect, useState } from "react";

interface InfoProps {
  icon: IconType;
  title: string;
  value?: string;
  delay?: number;
}
const TypingText = ({
  text,
  delay = 0,
  speed = 20,
}: {
  text: string;
  delay?: number; // ms before typing starts
  speed?: number; // ms per character
}) => {
  const [displayedText, setDisplayedText] = useState("");

  useEffect(() => {
    if (!text) return;

    setDisplayedText("");
    let i = 0;
    let typingInterval: number;

    const timeoutId = window.setTimeout(() => {
      typingInterval = window.setInterval(() => {
        if (i < text.length) {
          setDisplayedText(text.substring(0, i + 1));
          i++;
        } else {
          clearInterval(typingInterval);
        }
      }, speed);
    }, delay);

    return () => {
      clearTimeout(timeoutId);
      clearInterval(typingInterval);
    };
  }, [text, delay, speed]);

  return <span>{displayedText}</span>;
};

const Info: React.FC<InfoProps> = ({ icon: Icon, title, value, delay }) => {
  let textValue = value;
  if (Array.isArray(value)) {
    textValue = value.join(", ");
  } else if (typeof value !== "string") {
    textValue = String(value);
  }

  return (
    <div>
      <p className="flex items-center space-x-2">
        <Icon className="w-5 h-5" aria-label={title} />
        <span className="font-semibold text-sm text-slate-600 uppercase tracking-wide">
          {title}
        </span>
      </p>
      <p className="text-sm text-slate-800">
        <TypingText text={textValue || "N/A"} delay={delay} />
      </p>
    </div>
  );
};

export const BuyerPersona = (data: any) => {
  const persona = data.data.insights.buyer_persona;

  return (
    <div className="rounded-2xl border border-blue-200 bg-white shadow-sm overflow-hidden">
      {/* header */}
      <div className="bg-gradient-to-r from-blue-500 to-teal-400 py-4 px-4">
        <h4 className="text-center text-white text-xl font-semibold">
          Buyer Persona
        </h4>
        <span className="block text-center text-white text-[8px] font-extralight">
          Results are based on the quality of data you provided
        </span>
      </div>

      <div className="px-5 py-3">
        {/* top identity row */}
        <div className="flex items-center gap-4 border-b border-blue-200/60 ">
          <img
            src={persona.gender.toLocaleLowerCase() === "male" ? male : female}
            alt="avatar"
            className="h-24 w-24 rounded-xl object-cover mb-2"
          />
          <div>
            <h4 className="text-2xl font-extrabold text-slate-900">
              {persona.name}, {persona.age_range}
            </h4>
            <p className="text-slate-600">
              {persona.role}, {persona.department}
            </p>
            <p className="text-slate-500 text-sm">{persona.locations}</p>
          </div>
        </div>

        {/* details */}
        <div className="mt-5 grid gap-5">
          <div className="grid sm:grid-cols-2 gap-5">
            <Info
              icon={HiMiniBuildingOffice2}
              title="Industry"
              value={data.data.insights.ideal_customer_profile.industry}
              delay={0}
            />
            <Info
              icon={FaSitemap}
              title="Business Model"
              value={persona.business_model}
              delay={1000}
            />
          </div>
          <div className="grid sm:grid-cols-2 gap-3">
            <Info
              icon={LiaGraduationCapSolid}
              title="Seniority"
              value={persona.person_seniorities}
              delay={2000}
            />
            <Info
              icon={FaMoneyBillAlt}
              title="Income-level"
              value={persona.income_level}
              delay={3000}
            />
          </div>

          <div className="space-y-2">
            <Info
              icon={FaTasks}
              title="Responsibilities"
              value={persona.responsibilities}
              delay={4000}
            />
          </div>

          {/* jwnfjwkjrnbfkjwnrkf/ */}
          <div className="space-y-2">
            <Info
              icon={FaComments}
              title="Objections"
              value={persona.objections}
              delay={7000}
            />
          </div>
          <div className="space-y-2">
            <Info
              icon={FaExclamationTriangle}
              title="Challenges"
              value={persona.challenges}
              delay={9000}
            />
          </div>

          <div className="grid sm:grid-cols-2 gap-6">
            <Info
              icon={FaBullseye}
              title="Goals"
              value={persona.goals}
              delay={11000}
            />
            <Info
              icon={FaUserTie}
              title="Buying Power"
              value={persona.buying_power}
              delay={13000}
            />
          </div>

          {/* <div className="grid sm:grid-cols-2 gap-6"> */}
          {/* njwnfkjsnjkfnbjks */}
          <Info
            icon={FaComments}
            title="Preferred Communication Channels"
            value={persona.preferred_communication_channel}
            delay={14000}
          />

          {/* </div> */}

          <div className="grid sm:grid-cols-2 gap-2">
            <Info
              icon={FaChartLine}
              title="Motivations & KPIs"
              value={persona.motivation}
              delay={15000}
            />
            <Info
              icon={FaBullseye}
              title="Buying Triggers"
              value={persona.buying_trigger}
              delay={16000}
            />
          </div>
        </div>
      </div>
    </div>
  );
};
