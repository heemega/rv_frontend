import React from "react";
import { FaRegCheckCircle } from "react-icons/fa";
import PlainButton from "../reusables/PlainButton";

export const CheckList: React.FC<{ text: string }> = ({ text }) => {
  return (
    <li className="flex items-start space-x-3 mb-4">
      <FaRegCheckCircle className="w-5 h-5 text-white flex-shrink-0 mt-1" />
      <span className="text-base sm:text-lg text-white">{text}</span>
    </li>
  );
};

export const GreenPaymentCard: React.FC<{
  name: string;
  price: string;
  features: string[];
  buttonText?: string;
  action?: () => void;
}> = ({ name, price, features, action, buttonText }) => {
  return (
    <div className="py-14 px-10 border-1 border-[#D4D0D0] w-96 rounded-xl bg-[#028487]">
      <div>
        <h4 className="font-normal text-base leading-[100%] tracking-[0] mb-5 text-white">
          {name}
        </h4>
        <h4 className="font-semibold text-2xl leading-[100%] tracking-[0] text-white">
          Starter{" "}
        </h4>
      </div>
      <div>
        <h4 className="font-semibold text-4xl leading-[100%] tracking-[0] text-white my-10">
          €{price}{" "}
          <span className="font-normal text-base leading-[100%] tracking-[0]">
            /monthly
          </span>
        </h4>
      </div>
      <div className="mb-6">
        <h4 className="my-6 text-white">Features:</h4>
        <ul className="list-none">
          {features.map((text, index) => (
            <CheckList key={index} text={text} />
          ))}
        </ul>
      </div>
      <div>
        <PlainButton title={buttonText || "Try for free"} onClick={action} />
      </div>
    </div>
  );
};

export default GreenPaymentCard;
