import React from "react";
import AuthRightSection from "../components/auth/AuthRightSection";
import SignInTab from "../components/auth/SignInTab";

const SignIn: React.FC = () => {
  return (
    <div className="flex flex-col md:flex-row">
      {/* SignInTab - always visible, takes full width on mobile */}
      <div className="w-full md:flex-1 flex justify-center items-center p-4 md:p-0">
        <SignInTab />
      </div>

      {/* AuthRightSection - hidden on mobile, visible on md screens and up */}
      <div className="hidden md:block md:flex-1 md:p-10 md:h-screen">
        <AuthRightSection />
      </div>
    </div>
  );
};

export default SignIn;
