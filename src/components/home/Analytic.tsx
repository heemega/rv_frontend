import React from "react";
import analytic from "../../assets/images/analytics.png";
import integrate from "../../assets/images/integrate.png";
import { CheckList } from "../reusables/CheckList";

const realTime = [
  "Understand trends, measure engagement, and turn insights into action—all in real time",
  "LeadRep' real-time analytics feature shows you what's working and where to improve, helping you refine your campaigns and connect better with your audience.",
];

const integrated = [
  "LeadRep integrates effortlessly with the tools you already use, making it easier to manage your workflow without switching platforms.",
  "From email and calendars to marketing apps and CRMs, everything is synced in one place so you can focus on growing your business.",
];

const Analytic: React.FC = () => {
  return (
    <div className="m-4 sm:m-10 lg:m-20">
      {/* Real-Time Analytics Section */}
      <div className="flex flex-col lg:flex-row items-center lg:space-x-10 space-y-10 lg:space-y-0">
        {/* Image Container */}
        <div className="w-full lg:w-1/2 flex justify-center p-6 sm:p-10 bg-gradient-to-r from-[#E2EEEE] to-[#FFF8E4] rounded-xl">
          <img src={analytic} alt="Analytics" className="w-full max-w-md" />
        </div>

        {/* Text Container */}
        <div className="w-full lg:w-1/2">
          <h3 className="text-2xl sm:text-3xl font-bold mb-6">
            Real-Time Social Analytics
          </h3>
          <ul className="list-none">
            {realTime.map((text, index) => (
              <CheckList key={index} text={text} />
            ))}
          </ul>
        </div>
      </div>

      {/* Integrated Tools Section */}
      <div className="flex flex-col lg:flex-row items-center lg:space-x-10 space-y-10 lg:space-y-0 mt-10 lg:mt-20">
        {/* Text Container */}
        <div className="w-full lg:w-1/2 order-2 lg:order-1">
          <h3 className="text-2xl sm:text-3xl font-bold mb-6">
            Integrated with Tools You Love
          </h3>
          <ul className="list-none">
            {integrated.map((text, index) => (
              <CheckList key={index} text={text} />
            ))}
          </ul>
        </div>

        {/* Image Container */}
        <div className="w-full lg:w-1/2 flex justify-center p-6 sm:p-10 bg-gradient-to-r from-[#E2EEEE] to-[#FFF8E4] rounded-xl order-1 lg:order-2">
          <img src={integrate} alt="Integration" className="w-full max-w-md" />
        </div>
      </div>
    </div>
  );
};

export default Analytic;
