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
      <span>{text}</span>
    </motion.div>
  );
};

const AuthRightSection: React.FC = () => {
  const navigate = useNavigate();
  return (
    <div className="h-full w-full bg-gradient-to-b from-[#1F96DD] to-[#19BDD2] rounded-xl text-white flex flex-col justify-between overflow-hidden">
      <motion.div
        className="px-6 md:px-10 pt-8 md:pt-10"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.2 }}
      >
        <img
          src={logo}
          alt="leadRep-logo"
          className="h-8 md:h-10"
          onClick={() => navigate("/")}
        />
      </motion.div>

      <motion.div
        className="px-6 md:px-10"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
      >
        <h1 className="w-full md:w-4/5 text-5xl font-semibold md:text-4xl leading-tight">
          Discover our AI Powered Customer relations automation
        </h1>
        <span className="mt-2 text-white">
          No credit card required enjoy a 7 day free trial
        </span>
      </motion.div>

      <motion.div
        className="px-6 md:px-10"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.4 }}
      >
        <div className="p-[1px] bg-white  w-full md:w-3/5 rounded-xl">
          <motion.div
            className="bg-gradient-to-b from-[#1F96DD] to-[#19BDD2] py-6 md:py-10 px-4 md:px-5 rounded-xl"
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

      <motion.div
        className="flex justify-end w-full"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.5 }}
      >
        <img
          src={image}
          alt="foot-image"
          className="w-1/2 rounded-br-xl object-cover h-32 md:h-auto"
        />
      </motion.div>
    </div>
  );
};

export default AuthRightSection;
