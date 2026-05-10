import React, { useState, useEffect } from "react";
import icp from "../../assets/images/icp.jpg";
import { IconType } from "react-icons";
import { PiBuildingsBold } from "react-icons/pi";
import { FaArrowsRotate } from "react-icons/fa6";
import { IoArrowBackSharp } from "react-icons/io5";
import {
  MdGroups2,
  MdBuild,
  MdReportProblem,
  MdEventNote,
  MdGavel,
} from "react-icons/md";
import { FaMoneyBillWave, FaChartLine } from "react-icons/fa";
import PlainButton from "../reusables/PlainButton";
import Button from "../reusables/Button";
import { ICP } from "../../pages/SignUp";
import { motion } from "framer-motion";
import { EditableInfoInput } from "../reusables/EditableInfoInput";
import { EditableInfoTextarea } from "../reusables/EditableInfoTextarea";

interface InfoProps {
  icon: IconType;
  title: string;
  value?: string;
  index?: number;
  editable?: boolean;
  onChange?: (value: string) => void;
  name: string;
}
export const SignUpICP: React.FC<{
  onNext: (data: ICP | null) => void;
  onBack: () => void;
  onRetry: () => void;
  data: ICP | null;
  companyName: string;
}> = ({ onNext, onBack, onRetry, data, companyName }) => {
  const [formData, setFormData] = useState<ICP | null>(data);
  const [icpData, setIcpData] = useState<InfoProps[]>([]);
  const [otherIcpData, setOtherIcpData] = useState<InfoProps[]>([]);
  const [isEditing, setIsEditing] = useState(false);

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
        } as unknown as ICP)
    );
  };

  useEffect(() => {
    if (formData) {
      setIcpData([
        {
          icon: PiBuildingsBold,
          title: "Industry",
          value: formData.industry,
          name: "industry",
        },
        {
          icon: MdGroups2,
          title: "Company size",
          value: formData.company_size,
          name: "company_size",
        },
        {
          icon: FaMoneyBillWave,
          title: "Revenue",
          value: formData.revenue,
          name: "revenue",
        },
        {
          icon: FaChartLine,
          title: "Growth stage",
          value: formData.growth_stage,
          name: "growth_stage",
        },
      ]);

      setOtherIcpData([
        {
          icon: MdBuild,
          title: "Tech Stack",
          value: formData.tech_stack,
          name: "tech_stack",
        },
        {
          icon: MdReportProblem,
          title: "Pain Points",
          value: formData.pain_points,
          name: "pain_points",
        },
        {
          icon: MdEventNote,
          title: "Buying Triggers",
          value: formData.buying_triggers,
          name: "buying_triggers",
        },
        {
          icon: MdGavel,
          title: "Decision-Making Process",
          value: formData.decision_making_process,
          name: "decision_making_process",
        },
      ]);
    }
  }, [formData]);

  const handleNext = () => {
    onNext(formData);
  };

  return (
    <motion.div
      className="p-2 md:p-1"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.3 }}
    >
      <div className="flex">
        <motion.div
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.9 }}
          className="mr-5"
        >
          <IoArrowBackSharp
            className="text-highlight h-8 w-8 hover:text-red-400 cursor-pointer"
            onClick={onBack}
          />
        </motion.div>
        <h1 className="text-2xl md:text-3xl font-bold mb-4 flex-1">ICP</h1>
      </div>

      <p className="mb-6 text-gray-700">
        Based on the information available on {companyName} website, here is a
        profile structured around key Ideal Customer Profile (ICP) and Buyer
        Persona.
      </p>

      <div
        className="w-full bg-gray-100 p-4 md:p-5 rounded-2xl"
        // style={{ maxHeight: "65vh", overflowY: "auto" }}
      >
        <div className="flex flex-col md:flex-row gap-6">
          <motion.div
            className="flex-shrink-0"
            initial={{ scale: 0.9 }}
            animate={{ scale: 1 }}
            transition={{ type: "spring", stiffness: 200 }}
          >
            <img
              src={icp}
              alt="Ideal Customer Profile Illustration"
              className="rounded-lg w-full h-auto md:h-60 object-cover"
            />
          </motion.div>

          <div className="flex-grow grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6">
            {icpData.map((info, index) => (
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

        <div className="mt-6">
          {otherIcpData.length > 0 && (
            <>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-4 md:gap-6">
                {otherIcpData.map((info, index) => (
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
            </>
          )}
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

export default SignUpICP;
