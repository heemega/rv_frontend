import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
// import AuthRightSection from "../components/auth/AuthRightSection";
import SignUpForm from "../components/auth/SignUpForm";
import SignUpAiLoading from "../components/auth/SignUpAiLoading";
import SignUpProfileDetails from "../components/auth/SignUpProfileDetails";

import SignUpBP from "../components/auth/SignUpBP";
import SignUpEmail from "../components/auth/SignUpEmail";
import axios from "axios";
import { motion, AnimatePresence } from "framer-motion";
import Swal from "sweetalert2";
import AuthRightSmall from "../components/auth/AuthRightSmall";
import { SignUpICP } from "../components/auth/SignUpICP";

export interface CustomerProfile {
  firstName?: string;
  lastName?: string;
  companyName?: string;
  role?: string;
  website?: string;
  country?: string;
  city?: string;
  email?: string;
  password?: string;
  confirmPassword?: string;
  phoneNumber?: string;
  // picture:Buffer | string | null;
  address?: string;
  industry?: string;
  google?: string;
  microsoft?: string;
  territories?: string[] | [];
  ideal_customer_profile?: ICP;
  buyer_persona?: BP;
  termsAccepted?: boolean;
}

export interface ICP {
  industry: string;
  company_size: string;
  revenue: string;
  tech_stack: string;
  growth_stage: string;
  pain_points: string;
  buying_triggers: string;
  decision_making_process: string;
}

export interface BP {
  name: string;
  role: string;
  gender: string;
  department: string;
  age_range: string;
  locations: string;
  person_seniorities: string;
  responsibilities: string;
  income_level: string;
  business_model: string;
  challenges: string;
  goals: string;
  buying_power: string;
  objections: string;
  preferred_communication_channel: string;
  motivation: string;
  buying_trigger: string;
}

export interface AIResponse {
  ideal_customer_profile: ICP;
  buyer_persona: BP;
}

const enrichCustomerProfile = async (
  formData: CustomerProfile
): Promise<AIResponse | null> => {
  try {
    let aiInsights = null;
    do {
      const response = await axios.post(
        `https://dev.leadrep.ai/v1/ai/customer-pref`,
        formData
      );
      aiInsights = response.data;
      console.log(aiInsights);
    } while (aiInsights === null);
    return aiInsights;
  } catch (error) {
    console.error("Error enriching customer profile:", error);
    return null;
  }
};

const SignUp: React.FC = () => {
  const [formData, setFormData] = useState<CustomerProfile | null>(null);
  const [step, setStep] = useState<number>(1);
  const [idealCustomerProfile, setIdealCustomerProfile] = useState<ICP | null>(
    null
  );
  const [buyerPersona, setBuyerPersona] = useState<BP | null>(null);

  const [direction, setDirection] = useState<"forward" | "backward">("forward");
  const navigate = useNavigate();
  const handleNextStep = async (data?: any) => {
    setDirection("forward");

    if (step === 1 && data) {
      setFormData((prev) => ({ ...prev, ...data }));
      setStep(2);
      const enrichedProfile = await enrichCustomerProfile(data);
      if (enrichedProfile) {
        setIdealCustomerProfile(enrichedProfile.ideal_customer_profile);
        setBuyerPersona(enrichedProfile.buyer_persona);
        setStep(3);
      } else {
        setStep(1);
        Swal.fire({
          title: "Info",
          text: "Something went wrong, please submit the form again.",
          icon: "info",
          confirmButtonColor: "#07ABAA",
        });
      }
    } else if (step === 3) {
      setIdealCustomerProfile(data);
      setStep(step + 1);
    } else if (step === 4) {
      setBuyerPersona(data);
      setStep(step + 1);
    } else if (step === 5) {
      setFormData(data);
      setStep((prevStep) => prevStep + 1);
    } else if (step === 6) {
      setFormData(data);
      try {
        const response = await axios.post(
          `${import.meta.env.VITE_BASE_URL}/users/register`,
          {
            user: formData,
            icp: idealCustomerProfile,
            bp: buyerPersona,
          }
        );
        if (response.data.status === "success") {
          // Store user data regardless of token presence
          if (formData?.google || formData?.microsoft) {
            localStorage.setItem(
              "user",
              JSON.stringify(response.data.data.user)
            );

            localStorage.setItem("token", response.data.data.token);
            localStorage.setItem(
              "refreshToken",
              response.data.data.refreshToken
            );
            await Swal.fire({
              title: "Success",
              text: "Registration Successful",
              icon: "success",
              confirmButtonColor: "#07ABAA",
            });
            navigate("/leads");
          } else {
            await Swal.fire({
              title: "Success",
              text: "Registration Successful. Please sign in to continue.",
              icon: "success",
              confirmButtonColor: "#07ABAA",
            });
            navigate("/signin");
          }
        }
      } catch (error: any) {
        console.error("Error during sign-up:", error);
        Swal.fire({
          title: "Error",
          text:
            error.response?.data?.message ||
            "Registration failed. Please try again.",
          icon: "error",
          confirmButtonColor: "#07ABAA",
        });
      }
    } else {
      setStep((prevStep) => prevStep + 1);
    }
  };

  const handleBackStep = () => {
    setDirection("backward");
    if (step === 3) {
      setStep((prevStep) => prevStep - 2);
    } else {
      setStep((prevStep) => prevStep - 1);
    }
  };

  const handleRetry = async () => {
    setDirection("forward");
    setStep(2);
    if (formData) {
      const enrichedProfile = await enrichCustomerProfile(formData);

      if (enrichedProfile) {
        setIdealCustomerProfile(enrichedProfile.ideal_customer_profile);
        setBuyerPersona(enrichedProfile.buyer_persona);
        setStep(3);
      }
    }
  };

  const variants = {
    enter: (direction: string) => ({
      x: direction === "forward" ? 300 : -300,
      opacity: 0,
    }),
    center: {
      x: 0,
      opacity: 1,
      transition: {
        duration: 0.3,
        ease: "easeOut",
      },
    },
    exit: (direction: string) => ({
      x: direction === "forward" ? -300 : 300,
      opacity: 0,
      transition: {
        duration: 0.3,
        ease: "easeIn",
      },
    }),
  };

  const renderStep = () => {
    switch (step) {
      case 1:
        return <SignUpForm onNext={handleNextStep} data={formData} />;
      case 2:
        return <SignUpAiLoading />;
      case 3:
        return (
          <SignUpICP
            onNext={handleNextStep}
            data={idealCustomerProfile}
            onBack={handleBackStep}
            onRetry={handleRetry}
            companyName={formData?.companyName || "Your Company"}
          />
        );
      case 4:
        return (
          <SignUpBP
            onNext={handleNextStep}
            data={buyerPersona}
            onBack={handleBackStep}
            onRetry={handleRetry}
            companyName={formData?.companyName || "Your Company"}
            // country={formData?.country}
          />
        );
      case 5:
        return (
          <SignUpEmail
            onNext={handleNextStep}
            onBack={handleBackStep}
            data={formData}
          />
        );
      case 6:
        return (
          <SignUpProfileDetails
            onNext={handleNextStep}
            data={formData}
            onBack={handleBackStep}
          />
        );
      default:
        return <SignUpForm onNext={handleNextStep} data={formData} />;
    }
  };

  return (
    <div className="flex flex-col md:flex-row min-h-screen">
      <div className="flex-[2] flex justify-center items-center w-full px-4">
        <AnimatePresence custom={direction} mode="wait">
          <motion.div
            key={step}
            custom={direction}
            variants={variants}
            initial="enter"
            animate="center"
            exit="exit"
            className="w-full"
          >
            {renderStep()}
          </motion.div>
        </AnimatePresence>
      </div>
      <div className="flex-[1] hidden md:flex md:p-5 md:h-screen">
        {/* <AuthRightSection /> */}
        <AuthRightSmall />
      </div>
    </div>
  );
};

export default SignUp;
