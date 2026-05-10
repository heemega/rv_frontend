import React from "react";
import { IconType } from "react-icons";
import { BsTelephone } from "react-icons/bs";
import { TbDeviceMobile } from "react-icons/tb";
import { IoPeopleOutline } from "react-icons/io5";
import { VscChecklist } from "react-icons/vsc";
import mansaleads from "../../assets/images/mansaleads.jpeg";
import Button from "../reusables/Button";

interface FeatureProps {
  icon: IconType;
  title: string;
  text: string;
}

const Feature: React.FC<FeatureProps> = ({ icon: Icon, title, text }) => {
  return (
    <div className="group py-6 px-4 sm:py-10 sm:px-5 shadow-md border-t-4 border-t-[#E8E8E8] hover:border-t-[#028487] rounded-md transition-all duration-300">
      <div className="flex justify-center items-center rounded-full w-10 h-10 group-hover:bg-[#028487] group-hover:text-white transition-all duration-300">
        <Icon className="w-6 h-6" />
      </div>
      <h4 className="text-base font-semibold mt-4">{title}</h4>
      <p className="text-xs text-gray-600 mt-2">{text}</p>
    </div>
  );
};

const MansaFeatures = [
  {
    icon: BsTelephone,
    title: "Smart Contact Management",
    text: "Automatically add and organize your contacts.",
  },
  {
    icon: TbDeviceMobile,
    title: "Mobile-Friendly",
    text: "Manage leads anywhere, anytime.",
  },
  {
    icon: IoPeopleOutline,
    title: "AI-Powered Follow-Ups",
    text: "Never miss a follow-up again.",
  },
  {
    icon: VscChecklist,
    title: "Schedule Like a Pro",
    text: "Meetings planned and tracked for you",
  },
];

const WhyMansa: React.FC = () => {
  return (
    <div className="bg-[#F9F9F9] my-10 p-4 sm:p-20">
      {/* Top Section: Heading, Text, and Image */}
      <div className="flex flex-col lg:flex-row items-center lg:items-start">
        {/* Left Side: Text and Button */}
        <div className="flex-1 lg:pr-10 text-center lg:text-left">
          <h2 className="text-2xl sm:text-4xl md:text-6xl font-bold">
            Why LeadRep Stands Out
          </h2>
          <p className="mt-4 text-xs sm:text-sm md:text-base text-gray-600 sm:w-2/3 mx-auto lg:mx-0">
            Everything you need to manage customer relationships in one
            AI-powered tool
          </p>
          <div className="mt-6 w-ful">
            <div className="w-2/5">
              <Button title="Learn more" />
            </div>
          </div>
        </div>

        {/* Right Side: Image */}
        <div className="flex-1 mt-8 lg:mt-0">
          <img
            src={mansaleads}
            alt="Why-Mansa"
            className="w-full h-auto rounded-lg shadow-lg"
          />
        </div>
      </div>

      {/* Bottom Section: Features */}
      <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {MansaFeatures.map((item, index) => (
          <div key={index} className="flex-1">
            <Feature icon={item.icon} title={item.title} text={item.text} />
          </div>
        ))}
      </div>
    </div>
  );
};

export default WhyMansa;
