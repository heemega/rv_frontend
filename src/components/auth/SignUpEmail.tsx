import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import Input from "../reusables/Input";
import Button from "../reusables/Button";
import microsoft from "../../assets/images/microsoft.png";
import { IoArrowBackSharp } from "react-icons/io5";
import { CustomerProfile } from "../../pages/SignUp";
import Swal from "sweetalert2";
import { GoogleLogin } from "@react-oauth/google";
import { useMsal } from "@azure/msal-react";
import { Link } from "react-router-dom";

interface SignUpEmailProps {
  onNext: (formData: CustomerProfile) => void;
  onBack: () => void;
  data: CustomerProfile | null;
}

const SignUpEmail: React.FC<SignUpEmailProps> = ({ onNext, onBack, data }) => {
  const [formData, setFormData] = useState<CustomerProfile>({
    ...data,
    email: "",
    password: "",
    confirmPassword: "",
    google: "",
    microsoft: "",
    termsAccepted: false,
  });

  const checkTermsAccepted = () => {
    if (!formData.termsAccepted) {
      Swal.fire({
        icon: "error",
        title: "Terms Not Accepted",
        text: "You must accept the Terms & Conditions to proceed",
      });
      return false;
    }
    return true;
  };

  useEffect(() => {
    if (
      (formData.google !== "" || formData.microsoft !== "") &&
      formData.termsAccepted
    ) {
      onNext(formData);
    }
  }, [formData.google, formData.microsoft, formData.termsAccepted]);

  const { instance } = useMsal();

  const handleMicrosoftSignUp = () => {
    if (!checkTermsAccepted()) return;

    instance
      .loginPopup({
        scopes: ["openid", "profile", "email"],
      })
      .then((response) => {
        setFormData((prev) => ({
          ...prev,
          microsoft: response.idToken,
          google: "",
          email: "",
        }));
      })
      .catch((error) => {
        console.error("Microsoft login failed:", error);
        Swal.fire({
          icon: "error",
          title: "Microsoft Login Failed",
          text: error.message,
        });
      });
  };

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e?: React.FormEvent) => {
    e?.preventDefault();

    if (!checkTermsAccepted()) return;

    if (formData.google === "") {
      let value = "";

      if (formData.password !== formData.confirmPassword) {
        value = "Password mismatch";
      } else if (!formData.email) {
        value = "Please enter a valid email";
      } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
        value = "Invalid email format";
      } else if (!formData.password || !formData.confirmPassword) {
        value = "Password fields cannot be empty";
      }

      if (value !== "") {
        Swal.mixin({
          toast: true,
          position: "top",
          showConfirmButton: false,
          timer: 3000,
          timerProgressBar: true,
        }).fire({
          icon: "error",
          title: value,
        });
        return;
      }
    }
    onNext(formData);
  };

  const handleGoogleSuccess = (credentialResponse: any) => {
    if (!formData.termsAccepted) {
      Swal.fire({
        icon: "error",
        title: "Terms Not Accepted",
        text: "You must accept the Terms & Conditions to proceed",
      });
      return;
    }

    setFormData((prev) => ({
      ...prev,
      google: credentialResponse.credential,
      microsoft: "",
      email: "",
    }));
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.5 }}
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
          Complete Registration
        </h1>
      </div>
      <form onSubmit={handleSubmit}>
        <Input
          title="Email"
          type="text"
          placeholder="Enter your email"
          name="email"
          value={formData.email}
          onChange={handleChange}
          required
        />
        <Input
          title="Password"
          type="password"
          placeholder="Enter your password"
          name="password"
          value={formData.password}
          onChange={handleChange}
          required
        />
        <Input
          title="Confirm Password"
          type="password"
          placeholder="Confirm your password"
          name="confirmPassword"
          value={formData.confirmPassword}
          onChange={handleChange}
          required
        />
        <div className="flex items-center my-4">
          <input
            type="checkbox"
            id="terms"
            name="terms"
            className="mr-2"
            required
            checked={formData.termsAccepted || false}
            onChange={(e) =>
              setFormData((prev) => ({
                ...prev,
                termsAccepted: e.target.checked,
              }))
            }
          />
          <label htmlFor="terms" className="text-sm">
            Yes, I agree to the{" "}
            <Link
              to="/terms"
              className="text-mansa-light underline"
              target="_blank"
              rel="noopener noreferrer"
            >
              Terms & Conditions
            </Link>
            ,{" "}
            <Link
              to="/data-privacy"
              className="text-mansa-light underline"
              target="_blank"
              rel="noopener noreferrer"
            >
              Data Privacy
            </Link>{" "}
            &{" "}
            <Link
              to="/dpa"
              className="text-mansa-light underline"
              target="_blank"
              rel="noopener noreferrer"
            >
              DPA
            </Link>
          </label>
        </div>
        <motion.div
          className="my-5"
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
        >
          <Button title="Next" type="submit" />
        </motion.div>
      </form>
      <div className="flex justify-center">
        <p className="">or</p>
      </div>
      <motion.div
        className="my-5"
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
      >
        <div className="flex justify-center">
          <GoogleLogin
            onSuccess={handleGoogleSuccess}
            onError={() => {
              console.log("Login Failed");
            }}
            size="large"
          />
        </div>
      </motion.div>
      <div className="flex justify-center">
        <p className="">or</p>
      </div>
      <motion.div
        className="my-5"
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
      >
        <button
          className="border-[#E8E8E8] border-1 text-[#121212] w-full font-bold py-3 px-6 rounded-full transition whitespace-nowrap flex justify-center items-center gap-2"
          onClick={handleMicrosoftSignUp}
        >
          Sign Up with Microsoft
          <img src={microsoft} alt="microsoft" className="h-6 w-6" />
        </button>
      </motion.div>
    </motion.div>
  );
};

export default SignUpEmail;
