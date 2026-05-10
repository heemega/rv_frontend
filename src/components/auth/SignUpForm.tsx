import React, { useEffect, useState } from "react";
import Input from "../reusables/Input";
import Button from "../reusables/Button";
import { countries } from "countries-list";
import DropDown from "../reusables/DropDown";
import { motion } from "framer-motion";
import Swal from "sweetalert2";
import { CustomerProfile } from "../../pages/SignUp";

interface SignUpFormProps {
  onNext: (formData: CustomerProfile) => void;
  data: CustomerProfile | null;
}

const SignUpForm: React.FC<SignUpFormProps> = ({ onNext, data }) => {
  const countryNames = Object.values(countries)
    .map((country) => country.name)
    .sort((a, b) => a.localeCompare(b));
  useEffect(() => {
    const userCountryCode = Intl.DateTimeFormat()
      .resolvedOptions()
      .locale.split("-")[1];
    if (userCountryCode && userCountryCode in countries) {
      const userCountry: string = String(
        countries[userCountryCode as keyof typeof countries]?.name
      );
      if (userCountry) {
        setFormData((prev) => ({ ...prev, country: userCountry }));
      }
    } else {
      setFormData((prev) => ({ ...prev, country: "" }));
    }
  }, []);
  const [formData, setFormData] = useState<CustomerProfile>({
    firstName: data?.firstName || "",
    lastName: data?.lastName || "",
    companyName: data?.companyName || "",
    role: data?.role || "",
    website: data?.website || "https://",
    country: data?.country || "",
  });

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    // Normalize website input
    let website = formData.website?.trim() || "https://";

    // Remove duplicate "https://"
    while (website.indexOf("https://https://") === 0) {
      website = website.replace("https://https://", "https://");
    }

    // Ensure it starts with https://
    if (website.startsWith("http://")) {
      website = website.replace("http://", "https://");
    }

    // Regex to validate the website format
    const websiteRegex =
      /^https:\/\/(?!.*:\/\/)([a-zA-Z0-9-]+\.)+[a-zA-Z]{2,}(\/[^\s]*)?$/;

    let value = "";
    // !formData.firstName
    //   ? (value = "First name")
    //   : !formData.lastName
    //   ? (value = "Last name")
    !formData.companyName
      ? (value = "Company name")
      : !formData.role
      ? (value = "role")
      : !formData.country
      ? (value = "country")
      : website === "https://"
      ? (value = "A valid website")
      : !websiteRegex.test(website)
      ? (value = "A valid website format (e.g. https://example.com)")
      : (value = "");

    if (value !== "") {
      Swal.mixin({
        toast: true,
        position: "top",
        showConfirmButton: false,
        timer: 3000,
        timerProgressBar: true,
        didOpen: (toast) => {
          toast.onmouseenter = Swal.stopTimer;
          toast.onmouseleave = Swal.resumeTimer;
        },
      }).fire({
        icon: "warning",
        title: `${value} is required or incorrect`,
      });
      return;
    }

    // Update the formData with normalized website
    onNext({ ...formData, website });
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.5 }}
    >
      <h3 className="mb-4">Enter Basic Information</h3>
      <p className="mb-6">We will create your ideal customer profile.</p>

      <form onSubmit={handleSubmit}>
        {/* <div className="flex flex-col md:flex-row gap-4 md:gap-5">
          <div className="flex-1">
            <Input
              title="First name"
              type="text"
              placeholder="Enter First name"
              name="firstName"
              value={formData.firstName}
              onChange={handleChange}
              required
            />
          </div>
          <div className="flex-1">
            <Input
              title="Last name"
              type="text"
              placeholder="Enter Last name"
              name="lastName"
              value={formData.lastName}
              onChange={handleChange}
              required
            />
          </div>
        </div> */}
        <Input
          title="Company name"
          type="text"
          placeholder="Enter Company name"
          name="companyName"
          value={formData.companyName}
          onChange={handleChange}
          required
        />
        <Input
          title="Role or Title"
          type="text"
          placeholder="Enter Role"
          name="role"
          value={formData.role}
          onChange={handleChange}
          required
        />
        <Input
          title="Website Link"
          type="text"
          placeholder="Enter website link"
          name="website"
          value={formData.website}
          onChange={handleChange}
          required
        />
        <DropDown
          title="Country"
          data={countryNames}
          placeholder="Select Country"
          name="country"
          value={formData.country || ""}
          onChange={handleChange}
        />
        <motion.div
          className="my-5"
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
        >
          <Button title="Next" type="submit" />
        </motion.div>
      </form>
    </motion.div>
  );
};

export default SignUpForm;
