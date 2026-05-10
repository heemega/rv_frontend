import React, { useState } from "react";
import Input from "../reusables/Input";
import Button from "../reusables/Button";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import axios from "axios";
import microsoft from "../../assets/images/microsoft.png";
import { GoogleLogin } from "@react-oauth/google";
import { useMsal } from "@azure/msal-react";
import Swal from "sweetalert2";
import { PaymentModal } from "../reusables/PaymentModal";
import api from "../../services/api";

const SignInTab: React.FC = () => {
  const navigate = useNavigate();
  const { instance } = useMsal();

  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });
  const [isForgotPasswordOpen, setIsForgotPasswordOpen] = useState(false);
  const [forgotEmail, setForgotEmail] = useState("");
  const [isForgotSubmitting, setIsForgotSubmitting] = useState(false);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const openForgotPassword = () => {
    setForgotEmail(formData.email);
    setIsForgotPasswordOpen(true);
  };

  const closeForgotPassword = () => {
    setIsForgotPasswordOpen(false);
    setForgotEmail("");
  };

  const handleForgotPasswordSubmit = async () => {
    if (!forgotEmail) {
      Swal.fire({
        icon: "warning",
        title: "Email required",
        text: "Please enter the email associated with your account",
        confirmButtonColor: "#07ABAA",
      });
      return;
    }

    setIsForgotSubmitting(true);

    try {
      const response = await api.post(`/users/forgot-password`, {
        email: forgotEmail,
      });

      Swal.fire({
        icon: "success",
        title: "Check your email",
        text:
          response?.data?.message ||
          "If an account exists, we have sent password reset instructions.",
        confirmButtonColor: "#07ABAA",
      });
      closeForgotPassword();
    } catch (error: any) {
      Swal.fire({
        icon: "error",
        title: "Unable to send reset link",
        text:
          error?.response?.data?.message ||
          "Something went wrong. Please try again later.",
        confirmButtonColor: "#07ABAA",
      });
    } finally {
      setIsForgotSubmitting(false);
    }
  };

  const handleMicrosoftSignIn = () => {
    instance
      .loginPopup({
        scopes: ["openid", "profile", "email"],
      })
      .then(async (response) => {
        try {
          const apiResponse = await axios.post(
            `${import.meta.env.VITE_BASE_URL}/users/login`,
            { microsoft: response.idToken }
          );
          if (apiResponse.data?.data?.token) {
            localStorage.setItem("token", apiResponse.data.data.token);
            localStorage.setItem(
              "refreshToken",
              apiResponse.data.data.refreshToken
            );
            localStorage.setItem(
              "user",
              JSON.stringify(apiResponse.data.data.user)
            );
            navigate("/leads");
          }
        } catch (error: any) {
          Swal.fire({
            title: "Error",
            text: error?.response?.data?.message || "Microsoft login failed",
            icon: "error",
            confirmButtonColor: "#07ABAA",
          });
        }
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

  const handleSubmit = async () => {
    try {
      const response = await axios.post(
        `${import.meta.env.VITE_BASE_URL}/users/login`,
        {
          email: formData.email,
          password: formData.password,
        }
      );
      if (response.status === 200 && response.data?.data?.token) {
        localStorage.setItem("token", response.data.data.token);
        localStorage.setItem("refreshToken", response.data.data.refreshToken);
        localStorage.setItem("user", JSON.stringify(response.data.data.user));
        navigate("/dashboard");
      }
    } catch (error: any) {
      Swal.fire({
        title: "Login Error",
        text: error?.response?.data?.message || "Invalid credentials",
        icon: "error",
        confirmButtonColor: "#07ABAA",
      });
    }
  };

  // Animation variants
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
        when: "beforeChildren",
      },
    },
  };

  const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: {
      y: 0,
      opacity: 1,
      transition: {
        type: "spring",
        stiffness: 100,
        damping: 10,
      },
    },
  };

  return (
    <motion.div
      className="w-full md:w-3/5 px-4 md:px-0"
      initial="hidden"
      animate="visible"
      variants={containerVariants}
    >
      <motion.h1 className="text-3xl md:text-4xl my-2" variants={itemVariants}>
        Welcome back
      </motion.h1>
      <motion.p className="text-sm md:text-base" variants={itemVariants}>
        You talk we organise
      </motion.p>

      <motion.form
        className="my-4"
        onSubmit={(e) => e.preventDefault()}
        variants={itemVariants}
      >
        <motion.div variants={itemVariants}>
          <Input
            title={"Email"}
            type="email"
            placeholder="Enter your email address"
            value={formData.email}
            name="email"
            onChange={handleInputChange}
          />
        </motion.div>

        <motion.div variants={itemVariants}>
          <Input
            title={"Password"}
            type="password"
            placeholder="Enter your password"
            value={formData.password}
            name="password"
            onChange={handleInputChange}
          />
        </motion.div>

        <motion.div className="text-right text-sm mt-2" variants={itemVariants}>
          <button
            type="button"
            className="text-mansa-light hover:underline font-medium"
            onClick={openForgotPassword}
          >
            Forgot password?
          </button>
        </motion.div>

        <motion.div className="my-5" variants={itemVariants}>
          <Button title="Login" onClick={handleSubmit} />
        </motion.div>

        <motion.p
          className="w-full text-center text-sm md:text-base"
          variants={itemVariants}
        >
          Don't have an account?{" "}
          <Link to="/signup" className="text-mansa-light hover:underline">
            Sign up
          </Link>
        </motion.p>
      </motion.form>

      <motion.div
        className="my-5"
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
        variants={itemVariants}
      >
        <div className="flex justify-center">
          <GoogleLogin
            onSuccess={async (credentialResponse) => {
              try {
                const apiResponse = await axios.post(
                  `${import.meta.env.VITE_BASE_URL}/users/login`,
                  { google: credentialResponse.credential }
                );
                if (apiResponse.data?.data?.token) {
                  localStorage.setItem("token", apiResponse.data.data.token);
                  localStorage.setItem(
                    "refreshToken",
                    apiResponse.data.data.refreshToken
                  );
                  localStorage.setItem(
                    "user",
                    JSON.stringify(apiResponse.data.data.user)
                  );
                  navigate("/dashboard");
                }
              } catch (error: any) {
                Swal.fire({
                  title: "Google Login Error",
                  text: error?.response?.data?.message || "Login failed",
                  icon: "error",
                  confirmButtonColor: "#07ABAA",
                });
              }
            }}
            onError={() => {
              Swal.fire({
                icon: "error",
                title: "Google Login Failed",
                text: "Please try again",
              });
            }}
            size="large"
          />
        </div>
      </motion.div>

      <motion.div className="flex justify-center" variants={itemVariants}>
        <p className="text-sm md:text-base">or</p>
      </motion.div>

      <motion.div
        className="my-5"
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
        variants={itemVariants}
      >
        <button
          type="button"
          className="border-[#E8E8E8] border-1 text-[#121212] w-full font-bold py-3 px-6 rounded-full transition whitespace-nowrap flex justify-center items-center gap-2 hover:bg-gray-50"
          onClick={handleMicrosoftSignIn}
        >
          Sign in with Microsoft
          <img src={microsoft} alt="Microsoft" className="h-6 w-6" />
        </button>
      </motion.div>

      <PaymentModal isOpen={isForgotPasswordOpen} onClose={closeForgotPassword}>
        <div className="bg-white p-6">
          <h2 className="text-xl font-semibold mb-1">Reset your password</h2>
          <p className="text-sm text-gray-600 mb-4">
            Enter the email associated with your account and we&apos;ll send you
            a link to create a new password.
          </p>
          <Input
            title="Email"
            type="email"
            placeholder="Enter your email address"
            value={forgotEmail}
            name="forgotEmail"
            onChange={(event) => setForgotEmail(event.target.value)}
          />
          <div className="flex justify-end gap-3 mt-6">
            <button
              type="button"
              className="px-4 py-2 rounded-full text-sm font-semibold text-gray-600 hover:bg-gray-100"
              onClick={closeForgotPassword}
            >
              Cancel
            </button>
            <button
              type="button"
              className="px-5 py-2 rounded-full text-sm font-semibold text-white bg-mansa-light hover:bg-[#028487] disabled:opacity-60 disabled:cursor-not-allowed"
              onClick={handleForgotPasswordSubmit}
              disabled={isForgotSubmitting}
            >
              {isForgotSubmitting ? "Sending..." : "Send reset link"}
            </button>
          </div>
        </div>
      </PaymentModal>
    </motion.div>
  );
};

export default SignInTab;
