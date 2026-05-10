import { FaRegCheckCircle } from "react-icons/fa";

export const CheckList: React.FC<{ text: string }> = ({ text }) => {
  return (
    <li className="flex items-start space-x-3 mb-4">
      <FaRegCheckCircle className="w-5 h-5 text-[#028487] flex-shrink-0 mt-1" />
      <span className="text-base sm:text-lg text-[#101928]">{text}</span>
    </li>
  );
};
