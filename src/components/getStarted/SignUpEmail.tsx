import React, { useState } from "react";
import { FiUser, FiMail, FiBriefcase, FiLock } from "react-icons/fi";
import image from "../../assets/images/auth.jpg";
import { useLocation, useNavigate } from "react-router-dom";
import Swal from "sweetalert2";
import axios from "axios";
import { motion } from "framer-motion";
import logo from "/leadRep-logo.png";
import { GoogleLogin } from "@react-oauth/google";
import { useMsal } from "@azure/msal-react";
import microsoft from "../../assets/images/microsoft.png";
import { jwtDecode } from "jwt-decode";
import { pushToDataLayer } from "../../utils/gtm.ts";

function Field({
  label,
  placeholder,
  type = "text",
  icon: Icon,
  name,
  value,
  required,
  onChange,
}: {
  label: string;
  placeholder: string;
  type?: string;
  icon: React.ComponentType<{ className?: string }>;
  name: string;
  value: string;
  required: boolean;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
}) {
  return (
    <label className="block">
      <span className="block text-sm font-medium text-slate-700">
        {label}
        {required ? <span className="text-red-400">*</span> : null}
      </span>
      <div className="mt-1.5 relative">
        <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-slate-400">
          <Icon className="h-4 w-4" />
        </div>
        <input
          id={name}
          name={name}
          type={type}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-9 pr-3 text-slate-900 placeholder-slate-400 shadow-sm focus:outline-none focus:ring-2 focus:ring-sky-400 focus:border-sky-400"
        />
      </div>
    </label>
  );
}

export default function SignUpMarketing() {
  const [oauthLoading, setOauthLoading] = useState(false);
  const { instance } = useMsal();
  const [loading, setLoading] = useState(false);
  const [nopassword, setNopassword] = useState(false);
  const location = useLocation();
  const signUpData = location.state?.signUpData;
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    firstName: signUpData?.user?.firstName || "",
    lastName: signUpData?.user?.lastName || "",
    email: "",
    password: "",
    companyName: signUpData.user.companyName || "",
    website: signUpData.user.website || "",
    google: "",
    microsoft: "",
  });
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };
  const handleGoogleSuccess = (credentialResponse: any) => {
    const fetchGoogleUserDetails = async (credential: string) => {
      try {
        setNopassword(true);
        const response = await axios.post(
          `https://oauth2.googleapis.com/tokeninfo?id_token=${credential}`
        );

        const { email, given_name, family_name, picture } = response.data;
        setFormData((prev) => ({
          ...prev,
          email: email || "",
          firstName: given_name || "",
          lastName: family_name || "",
          picture: picture || "",
          companyName: formData.companyName
            ? formData.companyName
            : email.split("@")[1].split(".")[0] !== "gmail"
            ? email.split("@")[1].split(".")[0]
            : "",
          google: credential,
        }));

        pushToDataLayer("oauth_authenticated", {
          method: "google",
          success: true
        });

        Swal.fire({
          icon: "success",
          title: "Google Sign-In Successful",
          text: "Your details have been pre-filled. Please complete the form to continue.",
        });
      } catch (error) {
        console.error("Error fetching Google user details:", error);
        pushToDataLayer("oauth_authenticated", {
          method: "google",
          success: false
        });

        Swal.fire({
          icon: "error",
          title: "Google Sign-In Failed",
          text: "Unable to fetch user details. Please try again.",
        });
      }
    };

    fetchGoogleUserDetails(credentialResponse?.credential);
  };

  const handleMicrosoftSignUp = () => {
    setOauthLoading(true);
    instance
      .loginPopup({ scopes: ["openid", "profile", "email"] })
      .then((response) => {
        setNopassword(true);

        // Decode the idToken to extract user information
        const decodedToken: any = jwtDecode(response.idToken);

        // Example: Access specific user information
        const last = decodedToken.name.split(",").join(" ").split(" ")[0];
        const first = decodedToken.name.split(",").join(" ").split(" ").at(-1);
        setFormData((prev) => ({
          ...prev,
          email: decodedToken.email || decodedToken.preferred_username,
          firstName: first,
          lastName: last,
          microsoft: response.idToken,
          companyName: formData.companyName
            ? formData.companyName
            : ["outlook", "hotmail", "live", "microsoft"].some((domain) =>
                decodedToken.preferred_username
                  .split("@")[1]
                  .split(".")[0]
                  .includes(domain)
              )
            ? ""
            : decodedToken.preferred_username.split("@")[1].split(".")[0],
        }));

        pushToDataLayer("oauth_authenticated", {
          method: "microsoft",
          success: true
        });

        Swal.fire({
          icon: "success",
          title: "Microsoft Sign-In Successful",
          text: "Your details have been pre-filled. Please complete the form to continue.",
        });
      })
      .catch((err) => {
        console.error("Microsoft login failed", err);
        pushToDataLayer("oauth_authenticated", {
          method: "microsoft",
          success: false
        });

      })
      .finally(() => setOauthLoading(false));
  };
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const missingField = Object.entries(formData).find(
      ([key, value]) =>
        key !== "website" &&
        key !== "google" &&
        key !== "microsoft" &&
        key !== "password" &&
        value === ""
    );
    if (missingField) {
      Swal.fire({
        icon: "error",
        title: "Missing Field",
        text: `Please fill out the ${missingField[0]}`,
      });
      return;
    }
    try {
      pushToDataLayer("signup_submitted", {
        method: "email",
        source: "leads_preview_cta"
      });
      setLoading(true);
      const response = await axios.post(
        `${import.meta.env.VITE_BASE_URL}/users/register`,
        {
          user: formData,
          icp: signUpData.insights.ideal_customer_profile,
          bp: signUpData.insights.buyer_persona,
        }
      );
      if (response.data.status === "success") {
        // Store user data regardless of token presence
        if (formData?.google || formData?.microsoft) {
          localStorage.setItem("user", JSON.stringify(response.data.data.user));

          localStorage.setItem("token", response.data.data.token);
          localStorage.setItem("refreshToken", response.data.data.refreshToken);
          await Swal.fire({
            title: "Success",
            text: "Registration Successful",
            icon: "success",
            confirmButtonColor: "#07ABAA",
          });
          navigate("/dashboard");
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
      setLoading(false);
      console.error("Error during registration:", error.message);
      Swal.fire({
        icon: "error",
        title: "Registration Failed",
        text: "Please try again later.",
      });
    }
  };
  if (loading) {
    return (
      <div className="flex h-screen justify-center items-center bg-white">
        <motion.img
          src={logo}
          alt="ai loading"
          className="w-64 h-64"
          animate={{ rotate: 360 }}
          transition={{
            duration: 2,
            repeat: Infinity,
            ease: "linear",
          }}
        />
      </div>
    );
  }
  return (
    <div className="bg-white p-4">
      <div className="flex flex-col md:flex-row items-center gap-4 md:gap-10 h-full">
        {/* Left: Sign up card */}
        <div className="mx-auto w-full h-full max-w-md flex items-center justify-center">
          <div className="rounded-3xl bg-white shadow-sm ring-1 ring-slate-100 px-6 sm:px-8 py-6">
            {/* avatar */}
            <div className="mx-auto mb-4 grid place-items-center">
              <div className="grid h-14 w-14 place-items-center rounded-full bg-slate-100 text-slate-500">
                <FiUser className="h-6 w-6" />
              </div>
            </div>

            <h2 className="text-center text-xl sm:text-2xl font-semibold text-slate-900">
              Create Your Account
            </h2>
            <p className="mt-1 text-center text-sm text-slate-500">
              Join 10,000+ businesses growing with AI
            </p>

            <hr className="my-5 border-slate-200" />

            <form className="grid gap-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Field
                  label="First name"
                  placeholder="Enter first name"
                  name="firstName"
                  icon={FiUser}
                  value={formData.firstName}
                  required={true}
                  onChange={handleInputChange}
                />
                <Field
                  label="Last name"
                  placeholder="Enter last name"
                  name="lastName"
                  icon={FiUser}
                  value={formData.lastName}
                  required={true}
                  onChange={handleInputChange}
                />
              </div>

              {!nopassword && (
                <Field
                  label="Email address"
                  placeholder="Enter business email"
                  name="email"
                  icon={FiMail}
                  type="email"
                  value={formData.email}
                  required={true}
                  onChange={handleInputChange}
                />
              )}

              <Field
                label="Company name"
                placeholder="Company name"
                name="companyName"
                icon={FiBriefcase}
                value={formData.companyName}
                required={true}
                onChange={handleInputChange}
              />

              {!nopassword && (
                <Field
                  label="Password"
                  placeholder="Enter password"
                  name="password"
                  icon={FiLock}
                  type="password"
                  value={formData.password}
                  required={true}
                  onChange={handleInputChange}
                />
              )}

              <button
                type="button"
                className="mt-2 inline-flex w-full items-center justify-center rounded-xl bg-gradient-to-b from-[#1F96DD] to-[#19BDD2] px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-sky-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-sky-400"
                onClick={handleSubmit}
              >
                Get started
              </button>
            </form>
            <div className="my-5">
              <div className="flex items-center gap-3">
                <div className="h-px bg-slate-200 flex-1" />
                <span className="text-slate-400 text-xs">or</span>
                <div className="h-px bg-slate-200 flex-1" />
              </div>

              {!nopassword && (
                <div className="mt-4 flex flex-col sm:flex-row sm:space-x-2 space-y-2 sm:space-y-0">
                  {/* Google */}
                  <div className="flex justify-center">
                    <GoogleLogin
                      onSuccess={handleGoogleSuccess}
                      onError={() => console.log("Google login failed")}
                      size="large"
                    />
                  </div>

                  {/* Microsoft / Outlook */}
                  <button
                    type="button"
                    onClick={handleMicrosoftSignUp}
                    disabled={oauthLoading}
                    className="border border-slate-200 text-slate-900 w-full text-base font-medium py-1 px-2 rounded transition whitespace-nowrap flex justify-center items-center gap-2 hover:bg-slate-50"
                  >
                    <span>Sign up with Microsoft</span>
                    <img src={microsoft} alt="Microsoft" className="h-5 w-5" />
                  </button>
                </div>
              )}
            </div>

            <p className="mt-4 text-center text-xs text-slate-500">
              Already have an account?{" "}
              <a
                href="signin"
                className="font-semibold text-[#1F93DE] hover:underline"
              >
                Login
              </a>
            </p>
          </div>
        </div>

        {/* Right: Teal promo block */}
        <div className="w-full h-full hidden md:block">
          <div className="h-full rounded-[28px] bg-gradient-to-b from-[#1F93DE] to-[#18BFD1] p-6 sm:p-8 lg:p-10 shadow-xl">
            <h4 className="text-white text-3xl sm:text-4xl lg:text-5xl font-semibold leading-tight tracking-tight">
              Discover our AI Powered
              <br /> Customer relations
              <br /> automation
            </h4>
            <span className="block mt-3 text-teal-50/90 text-sm">
              No credit card required enjoy a 7 day free trial
            </span>

            <div className="mt-6 overflow-hidden rounded-2xl ring-2 ring-teal-800/50">
              {/* Replace with your own image asset */}
              <img
                src={image}
                alt="Happy person on video call"
                className="h-full w-full object-cover aspect-[16/11]"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
