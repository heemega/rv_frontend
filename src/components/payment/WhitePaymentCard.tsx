import React from "react";
import { CheckList } from "../reusables/CheckList";
import Button from "../reusables/Button";

export const WhitePaymentCard: React.FC<{
  name: string;
  price: string;
  features: string[];
  buttonText?: string;
  action?: () => void;
}> = ({ name, price, features, buttonText, action }) => {
  return (
    <div className="p-10 border-1 border-[#D4D0D0] w-96 rounded-xl">
      <div>
        <p className="font-normal text-base leading-[100%] tracking-[0] mb-5">
          {name}
        </p>
        <h4 className="font-semibold text-2xl leading-[100%] tracking-[0] text-[#101928]">
          Starter{" "}
        </h4>
      </div>
      <div>
        <h4 className="font-semibold text-4xl leading-[100%] tracking-[0] text-[#101928] my-10">
          €{price}{" "}
          <span className="font-normal text-base leading-[100%] tracking-[0]">
            /monthly
          </span>
        </h4>
      </div>
      <div className="mb-4">
        <h4 className="my-4 text-[#101928]">Features:</h4>
        <ul className="list-none">
          {features.map((text, index) => (
            <CheckList key={index} text={text} />
          ))}
        </ul>
      </div>
      <div>
        <Button title={buttonText ||"Try for free"} onClick={action}/>
      </div>
    </div>
  );
};

export default WhitePaymentCard;
