import React, { useState } from "react";
import Button from "../reusables/Button";
import profile from "../../assets/images/avatar.png";
import PlainButton from "../reusables/PlainButton";
import Input from "../reusables/Input";
import { motion } from "framer-motion";
import { CustomerProfile } from "../../pages/SignUp";
import DropDown from "../reusables/DropDown";
import { IoArrowBackSharp } from "react-icons/io5";
import { countries } from "countries-list";
import Swal from "sweetalert2";

const industries = [
  "Agriculture",
  "Automotive",
  "Construction",
  "Education",
  "Energy",
  "Finance",
  "Healthcare",
  "Hospitality",
  "Manufacturing",
  "Real Estate",
  "Retail",
  "Technology",
  "Telecommunications",
  "Transportation",
  "E-commerce",
  "Entertainment",
];

const SignUpProfileDetails: React.FC<{
  onNext: (formData: CustomerProfile) => void;
  onBack: () => void;
  data: CustomerProfile | null;
}> = ({ onNext, onBack, data }) => {
  const [formData, setFormData] = React.useState<CustomerProfile | null>(data);
  const countryNames = Object.values(countries)
    .map((country) => country.name)
    .sort((a, b) => a.localeCompare(b));

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value } as CustomerProfile));
  };
  const [territoryInput, setTerritoryInput] = useState("");
  const handleTerritoryInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    setTerritoryInput(e.target.value);
  };
  const addTerritory = (territory: string) => {
    setFormData(
      (prev) =>
        ({
          ...prev,
          territories: [...new Set([...(prev?.territories || []), territory])],
        } as CustomerProfile)
    );
    setTerritoryInput("");
  };
  const removeTerritory = (territory: string) => {
    setFormData(
      (prev) =>
        ({
          ...prev,
          territories: prev?.territories?.filter((e) => e !== territory),
        } as CustomerProfile)
    );
  };
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (formData?.firstName === "" || formData?.lastName === "") {
      Swal.fire({
        title: "Error",
        text: "First name and Last name are required.",
        icon: "error",
        confirmButtonText: "OK",
      });
      return;
    }
    if (formData) {
      onNext(formData);
    }
  };
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.3 }}
      className="w-full max-w-4xl mx-auto"
    >
      <motion.div
        className="drop-shadow-xl shadow-xl p-4 md:p-8 lg:p-10 rounded-2xl mb-6"
        initial={{ y: 20 }}
        animate={{ y: 0 }}
        transition={{ duration: 0.4 }}
      >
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
          <h1 className="text-2xl md:text-3xl font-bold mb-4 flex-1">
            Profile Details
          </h1>
        </div>

        <div className="flex flex-col sm:flex-row gap-5 mb-6">
          <motion.div
            className="w-24 h-24 sm:w-32 sm:h-32 flex-shrink-0"
            whileHover={{ scale: 1.05 }}
          >
            <img
              src={profile}
              alt="profile"
              className="w-24 h-24 rounded-2xl object-cover"
            />
          </motion.div>

          <div>
            <div className="flex flex-col sm:flex-row gap-3 mb-2.5">
              <motion.div
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                <Button title="Upload new photo" className="w-full sm:w-auto" />
              </motion.div>
              <motion.div
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                <PlainButton title="Reset" className="w-full sm:w-auto" />
              </motion.div>
            </div>
            <p className="text-sm text-gray-600">
              Allowed PNG, JPG, or GIF. Max size: 1MB
            </p>
          </div>
        </div>

        <div className="">
          <div className="flex space-x-2">
            <div className="flex-1">
              <Input
                title="First name"
                type="text"
                placeholder="First name"
                name="firstName"
                value={formData?.firstName || ""}
                onChange={handleChange}
                required
              />
            </div>
            <div className="flex-1">
              <Input
                title="Last name"
                type="text"
                placeholder="Last name"
                name="lastName"
                onChange={handleChange}
                value={formData?.lastName || ""}
                required
              />
            </div>
          </div>
          <div className="flex space-x-2">
            {!formData?.microsoft && !formData?.google ? (
              <div className="flex-1">
                <Input
                  title="Email"
                  type="email"
                  placeholder="Email"
                  name="email"
                  onChange={handleChange}
                  value={formData?.email || ""}
                  required
                />
              </div>
            ) : null}
            <div className="flex-1">
              <Input
                title="Phone Number"
                type="text"
                placeholder="Phone Number"
                name="phoneNumber"
                onChange={handleChange}
                value={formData?.phoneNumber || ""}
              />
            </div>
          </div>
          <div className="flex space-x-2">
            <div className="flex-1">
              <Input
                title="Organization"
                type="text"
                placeholder="Company name"
                name="companyName"
                onChange={handleChange}
                value={formData?.companyName || ""}
                required
              />
            </div>
            <div className="flex-1">
              <DropDown
                title={"Industry"}
                data={industries}
                name={"industry"}
                value={formData?.industry || ""}
                onChange={handleChange}
              />
            </div>
          </div>
          <div className="flex space-x-2">
            <div className="flex-1">
              <Input
                title="Role"
                type="text"
                placeholder="Role"
                name="role"
                onChange={handleChange}
                value={formData?.role}
              />
            </div>
            <div className="flex-1">
              <Input
                title="Website"
                type="text"
                placeholder="Website"
                name="website"
                onChange={handleChange}
                value={formData?.website}
                required
              />
            </div>
          </div>
          <div className="flex space-x-2">
            <div className="flex-1">
              <Input
                title="Address"
                type="text"
                placeholder="Address"
                name="address"
                onChange={handleChange}
                value={formData?.address}
              />
            </div>
            <div className="flex-1">
              <Input
                title="City"
                type="text"
                placeholder="City"
                name="city"
                onChange={handleChange}
                value={formData?.city}
              />
            </div>
            <div className="flex-1">
              <DropDown
                title="Country"
                data={countryNames}
                placeholder="Select Country"
                required
                name="country"
                value={formData?.country || ""}
                onChange={handleChange}
              />
            </div>
          </div>
        </div>
        <div className="mb-4">
          <label htmlFor="to" className="block text-sm font-medium">
            Territories
          </label>
          <div className="flex flex-wrap items-center border border-[#EAECF0] p-2 rounded">
            {formData?.territories?.map((territory, index) => (
              <div
                key={index}
                className="flex items-center bg-mansa-light text-white px-2 py-1 rounded mr-2 mb-2"
              >
                <span className="text-sm">{territory}</span>
                <button
                  type="button"
                  className="ml-2 text-xs text-white hover:text-red-500"
                  onClick={() => removeTerritory(territory)}
                >
                  ✕
                </button>
              </div>
            ))}
            <input
              type="text"
              id="territories"
              name="territories"
              value={territoryInput}
              onChange={handleTerritoryInput}
              onKeyDown={(e) => {
                if (
                  (e.key === "Enter" || e.key === "Tab") &&
                  territoryInput.trim().length > 0
                ) {
                  e.preventDefault();
                  addTerritory(territoryInput.trim());
                }
              }}
              onBlur={() => {
                if (territoryInput.trim().length > 0) {
                  addTerritory(territoryInput.trim());
                }
              }}
              className="flex-grow outline-none text-sm px-2"
              placeholder="Add territories (Tab or Enter to separate)"
            />
          </div>
        </div>
      </motion.div>

      <motion.div
        className="w-full flex justify-end"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.2 }}
      >
        <motion.div
          className="w-full md:w-2/5"
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
        >
          <Button title="Finish" onClick={handleSubmit} />
        </motion.div>
      </motion.div>
    </motion.div>
  );
};

export default SignUpProfileDetails;
