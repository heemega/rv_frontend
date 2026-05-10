import React, { useState, useEffect } from "react";
import { IconType } from "react-icons";
import { PiBuildingsBold, PiGlobeHemisphereEast } from "react-icons/pi";
import { FaArrowsRotate } from "react-icons/fa6";
import { IoArrowBackSharp } from "react-icons/io5";
import { BP } from "../../pages/SignUp";
import {
  MdOutlineWork,
  MdAttachMoney,
  MdBusinessCenter,
} from "react-icons/md";
import { IoPersonSharp, IoLocationSharp } from "react-icons/io5";
import { FaChartLine, FaLinkedin, FaBullseye } from "react-icons/fa";
import { GiProgression, GiMoneyStack } from "react-icons/gi";
import { AiOutlineSolution } from "react-icons/ai";
import PlainButton from "../reusables/PlainButton";
import Button from "../reusables/Button";
import { motion } from "framer-motion";
import { EditableInfoInput } from "../reusables/EditableInfoInput";
import { EditableInfoTextarea } from "../reusables/EditableInfoTextarea";
// import { getCountryImage } from "./CountryImages";
import male from "../../assets/images/buyerPersonaImages/male.jpeg";
import female from "../../assets/images/buyerPersonaImages/female.jpeg";

interface InfoProps {
  icon: IconType;
  title: string;
  value?: string;
  index?: number;
  editable?: boolean;
  onChange?: (value: string) => void;
  name: string;
}

const SignUpBP: React.FC<{
  onNext: (data: BP | null) => void;
  onBack: () => void;
  onRetry: () => void;
  data: BP | null;
  companyName: string;
  // country: string | undefined;
}> = ({ onNext, onBack, onRetry, data, companyName }) => {
  const [formData, setFormData] = useState<BP | null>(data);
  const [bpData, setBpData] = useState<InfoProps[]>([]);
  const [otherBpData, setOtherBpData] = useState<InfoProps[]>([]);
  const [isEditing, setIsEditing] = useState(false);
  // const image = getCountryImage(country, data?.gender);

  const handleEditToggle = () => {
    setIsEditing(!isEditing);
  };

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setFormData(
      (prev) =>
        ({
          ...prev,
          [name]: value,
        } as unknown as BP)
    );
  };

  useEffect(() => {
    if (formData) {
      setBpData([
        {
          icon: IoPersonSharp,
          title: "Name",
          value: formData?.name,
          index: 2,
          name: "name",
        },
        {
          icon: IoPersonSharp,
          title: "Age",
          value: formData?.age_range,
          index: 3,
          name: "age_range",
        },
        {
          icon: MdOutlineWork,
          title: "Job Title/Role",
          value: formData?.role,
          index: 0,
          name: "role",
        },
        {
          icon: PiBuildingsBold,
          title: "Department",
          value: formData?.department,
          index: 1,
          name: "department",
        },

        {
          icon: MdBusinessCenter,
          title: "Person seniority",
          value: formData?.person_seniorities,
          index: 4,
          name: "occupation",
        },
        {
          icon: PiGlobeHemisphereEast,
          title: "Business Model",
          value: formData?.business_model,
          index: 9,
          name: "business_model",
        },

        {
          icon: MdAttachMoney,
          title: "Income Level",
          value: formData?.income_level,
          index: 8,
          name: "income_level",
        },
        {
          icon: IoLocationSharp,
          title: "Location",
          value: formData?.locations,
          index: 5,
          name: "locations",
        },
      ]);

      setOtherBpData([
        {
          icon: MdBusinessCenter,
          title: "Responsibility",
          value: formData?.responsibilities,
          index: 7,
          name: "responsibilities",
        },

        {
          icon: AiOutlineSolution,
          title: "Challenges",
          value: formData?.challenges,
          index: 10,
          name: "challenges",
        },
        {
          icon: FaBullseye,
          title: "Goals",
          value: formData?.goals,
          index: 11,
          name: "goals",
        },
        {
          icon: GiMoneyStack,
          title: "Buying Power",
          value: formData?.buying_power,
          index: 12,
          name: "buying_power",
        },
        {
          icon: MdAttachMoney,
          title: "Objections",
          value: formData?.objections,
          index: 13,
          name: "objections",
        },
        {
          icon: FaLinkedin,
          title: "Preferred Communication Channels",
          value: formData?.preferred_communication_channel,
          index: 14,
          name: "preferred_communication_channel",
        },
        {
          icon: FaChartLine,
          title: "Motivations & KPIs",
          value: formData?.motivation,
          index: 15,
          name: "motivation",
        },
        {
          icon: GiProgression,
          title: "Buying Triggers",
          value: formData?.buying_trigger,
          index: 16,
          name: "buying_trigger",
        },
      ]);
    }
  }, [formData]);

  const handleNext = async () => {
    onNext(formData);
  };

  return (
    <motion.div
      className="p-2 md:p-1"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.3 }}
    >
      {!isEditing ? (
        <>
          <div className="flex">
            <motion.div
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              className="mr-5"
            >
              <IoArrowBackSharp
                className="text-highlight w-8 h-8 hover:text-red-400 cursor-pointer"
                onClick={onBack}
              />
            </motion.div>
            <h1 className="text-2xl md:text-3xl font-bold mb-2 flex-1">
              Buyer Persona
            </h1>
          </div>
          <p className="mb-2 text-gray-700">
            Based on the information available on {companyName} website, here is
            a profile structured around key Ideal Customer Profile (ICP) and
            Buyer Persona
          </p>
        </>
      ) : null}

      <div
        className="w-full bg-gray-100 p-4 md:p-2 rounded-2xl"
        // style={{ maxHeight: "60vh", overflowY: "auto" }}
      >
        <div className="flex flex-col md:flex-row gap-6 mb-5">
          <motion.div
            className="flex-shrink-0"
            initial={{ scale: 0.9 }}
            animate={{ scale: 1 }}
            transition={{ type: "spring", stiffness: 200 }}
          >
            <img
              src={data?.gender.toLocaleLowerCase() === "male" ? male : female}
              alt="Buyer Persona Illustration"
              className="rounded-lg w-full h-auto md:h-60 object-cover"
            />
          </motion.div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {bpData.map((info, index) => (
              <EditableInfoInput
                key={index}
                icon={info.icon}
                title={info.title}
                value={info.value}
                index={index}
                editable={isEditing}
                onChange={handleChange}
                name={info.name}
              />
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {otherBpData.map((info, index) => (
            <EditableInfoTextarea
              key={index}
              icon={info.icon}
              title={info.title}
              value={info.value}
              index={index}
              editable={isEditing}
              onChange={handleChange}
              name={info.name}
            />
          ))}
        </div>
      </div>

      <div className="flex gap-5 my-5 items-center">
        <PlainButton
          title={isEditing ? "Save" : "Edit"}
          onClick={handleEditToggle}
        />
        <div className="hover:rotate-180 transition-transform duration-300 cursor-pointer">
          <FaArrowsRotate
            className="w-8 h-8 text-highlight"
            onClick={onRetry}
          />
        </div>
        <Button title={"Next"} onClick={handleNext} />
      </div>
    </motion.div>
  );
};

export default SignUpBP;
