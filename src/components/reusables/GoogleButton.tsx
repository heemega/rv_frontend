import React from "react";
import google from "../../assets/images/google.png";

interface GoogleButtonProps {
  text: string;
  onClick: () => void;
}

const GoogleButton: React.FC<GoogleButtonProps> = ({ text, onClick }) => {
  return (
    <button
      className="flex justify-center w-full border-1 border-[#E8E8E8] hover:bg-gray-200 rounded-full py-2"
      onClick={onClick}
    >
      <div className="flex justify-center gap-6">
        <img src={google} alt="rounded-full" className="w-h-5 h-5" />
        <p>{text}</p>
      </div>
    </button>
  );
};

export default GoogleButton;
