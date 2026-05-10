import React from "react";
import dashboard from "../../assets/images/Dashboard.png";

const Dashboard: React.FC = () => {
  return (
    <div className="my-10">
      <div className="flex justify-center">
        <div className="w-full sm:w-3/5 justify-center">
          <div className="flex justify-center">
            <h2 className="text-2xl sm:text-6xl text-center">
              Start Growing Smarter Today
            </h2>
          </div>
          <div className="flex justify-center mt-5">
            <p className="text-center text-xs sm:text-base">
              Take the stress out of managing customer relationships. Get
              started with LeadRep now
            </p>
          </div>
        </div>
      </div>
      {/* <div className=""> */}
      <div className="sm:mx-20 mx-5 mt-10 py-2 sm:py-5 px-2 sm:px-5 bg-linear-to-r from-[#E2EEEE] to-[#FFF8E4] rounded-xl">
        <img src={dashboard} alt="Dashboard" className="w-full" />
      </div>
      {/* </div> */}
    </div>
  );
};

export default Dashboard;
