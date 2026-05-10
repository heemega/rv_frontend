import React, { useMemo, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import Input from "../components/reusables/Input";
import Button from "../components/reusables/Button";
import axios from "axios";
import Swal from "sweetalert2";

const ResetPassword: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const token = useMemo(() => searchParams.get("token") || "", [searchParams]);

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const submitReset = async () => {
    if (!token) {
      Swal.fire({
        icon: "error",
        title: "Invalid link",
        text: "This password reset link is invalid or has expired.",
        confirmButtonColor: "#07ABAA",
      });
      return;
    }

    if (password.length < 8) {
      Swal.fire({
        icon: "warning",
        title: "Weak password",
        text: "Password must be at least 8 characters long.",
        confirmButtonColor: "#07ABAA",
      });
      return;
    }

    if (password !== confirmPassword) {
      Swal.fire({
        icon: "warning",
        title: "Passwords do not match",
        text: "Please make sure both password fields are identical.",
        confirmButtonColor: "#07ABAA",
      });
      return;
    }

    setIsSubmitting(true);

    try {
      const response = await axios.post(
        `${import.meta.env.VITE_BASE_URL}/users/reset-password`,
        {
          token,
          password,
        }
      );

      Swal.fire({
        icon: "success",
        title: "Password updated",
        text: response?.data?.message || "Your password has been reset successfully.",
        confirmButtonColor: "#07ABAA",
      }).then(() => navigate("/signin"));
    } catch (error: any) {
      Swal.fire({
        icon: "error",
        title: "Unable to reset password",
        text:
          error?.response?.data?.message ||
          "We could not reset your password. Please request a new link and try again.",
        confirmButtonColor: "#07ABAA",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isSubmitting) {
      return;
    }
    await submitReset();
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#f4f5f7] px-4">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-lg p-8">
        <h1 className="text-2xl font-semibold text-center mb-2">Reset password</h1>
        <p className="text-sm text-gray-600 text-center mb-6">
          Choose a new password for your account.
        </p>
        <form onSubmit={handleSubmit}>
          <Input
            title="New password"
            type="password"
            placeholder="Enter a new password"
            value={password}
            name="password"
            onChange={(event) => setPassword(event.target.value)}
            required
          />
          <Input
            title="Confirm password"
            type="password"
            placeholder="Re-enter your new password"
            value={confirmPassword}
            name="confirmPassword"
            onChange={(event) => setConfirmPassword(event.target.value)}
            required
          />
          <div className="mt-6">
            <Button
              title={isSubmitting ? "Updating..." : "Update password"}
              type="submit"
              className={isSubmitting ? "opacity-70 cursor-not-allowed" : ""}
            />
          </div>
        </form>
        <p className="text-center text-sm text-gray-500 mt-4">
          Remembered your password?{" "}
          <button
            type="button"
            className="text-mansa-light hover:underline"
            onClick={() => navigate("/signin")}
          >
            Sign in
          </button>
        </p>
      </div>
    </div>
  );
};

export default ResetPassword;
