import React from "react";
import logo from "../../assets/images/leadRep-full.png";
import image from "../../assets/images/auth.jpg";
import { IconType } from "react-icons";
import { VscChecklist } from "react-icons/vsc";
import { IoIosPeople } from "react-icons/io";
import { FaRegClock } from "react-icons/fa6";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";

const listItem = [
  {
    icon: VscChecklist,
    text: "Stay organized without effort",
  },
  {
    icon: IoIosPeople,
    text: "Focus on building stronger customer relationships",
  },
  {
    icon: FaRegClock,
    text: "Save time with automation.",
  },
];

interface ListProps {
  icon: IconType;
  text: string;
  index: number;
}

const List: React.FC<ListProps> = ({ icon: Icon, text, index }) => {
  return (
    <motion.div
      className="flex items-center mb-4"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.1, duration: 0.3 }}
    >
      <div className="mr-5">
        <Icon className="w-6 h-6 text-white" />
      </div>
      <span className="text-sm md:text-base">{text}</span>
    </motion.div>
  );
};

const AuthRightSection: React.FC = () => {
  const navigate = useNavigate();
  return (
    <div className="h-full w-full bg-gradient-to-r from-[#028487] to-mansa-dark rounded-xl border-mansa-light border-4 text-white flex flex-col justify-between overflow-hidden">
      {/* Logo Section */}
      <motion.div
        className="px-4 md:px-8 pt-6 md:pt-8"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.2 }}
      >
        <img
          src={logo}
          alt="leadRep-logo"
          className="h-8 md:h-10 cursor-pointer"
          onClick={() => navigate("/")}
        />
      </motion.div>

      {/* Header Section */}
      <motion.div
        className="px-4 md:px-8"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
      >
        <h1 className="text-3xl md:text-3xl font-semibold leading-tight">
          Discover our AI Powered Customer Relations Automation
        </h1>
        <span className="mt-2 text-white">
          No credit card required enjoy a 7 day free trial
        </span>
      </motion.div>

      {/* Features Section */}
      <motion.div
        className="px-4 md:px-8"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.4 }}
      >
        <div className="p-[2px] bg-gradient-to-r from-mansa-light to-gold w-full md:w-4/5 lg:w-3/5 rounded-xl">
          <motion.div
            className="bg-mansa-light py-6 px-4 md:py-8 md:px-6 rounded-xl"
            initial={{ scale: 0.9 }}
            animate={{ scale: 1 }}
            transition={{ type: "spring", stiffness: 200 }}
          >
            {listItem.map((item, index) => (
              <List
                key={index}
                icon={item.icon}
                text={item.text}
                index={index}
              />
            ))}
          </motion.div>
        </div>
      </motion.div>

      {/* Footer Image Section */}
      <motion.div
        className="flex justify-end w-full"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.5 }}
      >
        <img
          src={image}
          alt="foot-image"
          className="w-1/2 rounded-br-xl object-cover h-40 md:h-auto"
        />
      </motion.div>
    </div>
  );
};

export default AuthRightSection;
