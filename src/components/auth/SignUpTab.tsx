import React from "react";

interface SignUpTabProps {
  onSelect: (hasWebsite: boolean) => void;
}

const SignUpTab: React.FC<SignUpTabProps> = ({ onSelect }) => {
  return (
    <div className="w-3/5">
      <h1 className="text-4xl my-5">Do you have a website?</h1>
      <p className="my-2">No credit card required, enjoy a 7-day trial</p>
      <button
        className="block p-5 border border-gray-300 rounded-2xl w-full text-left hover:bg-highlight my-5"
        onClick={() => onSelect(true)}
      >
        Yes
      </button>
      <button
        className="block p-5 border border-gray-300 rounded-2xl w-full text-left hover:bg-highlight my-5"
        onClick={() => onSelect(false)}
      >
        No
      </button>
    </div>
  );
};

export default SignUpTab;
