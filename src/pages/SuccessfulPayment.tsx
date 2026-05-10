import { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import axios from "axios";
import { motion } from "framer-motion";
import Swal from "sweetalert2";

export const SuccessfulPayment = () => {
  const [searchParams] = useSearchParams();
  const sessionId = searchParams.get("session_id");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    const verifyPayment = async () => {
      try {
        const token = localStorage.getItem("token");
        const response = await axios.post(
          `${import.meta.env.VITE_BASE_URL}/users/verify-payment`,
          { sessionId },
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        if (response.status === 200) {
          localStorage.setItem("user", JSON.stringify(response.data.data.user));
          Swal.fire({
            title: "Payment Successful!",
            text: "Your payment has been verified successfully",
            icon: "success",
            showConfirmButton: false,
            timer: 3000,
            background: "#ffffff",
            backdrop: `
              rgba(0,0,0,0.4)
              url("/images/nyan-cat.gif")
              left top
              no-repeat
            `,
          });
          setTimeout(() => {
            navigate("/dashboard");
          }, 3000);
        } else {
          setError("Payment verification failed");
          showErrorAlert();
        }
      } catch (err) {
        setError("Error verifying payment");
        showErrorAlert();
      } finally {
        setLoading(false);
      }
    };

    const showErrorAlert = () => {
      Swal.fire({
        title: "Payment Error",
        text: error || "There was an issue verifying your payment",
        icon: "error",
        confirmButtonText: "Back to Payment",
        confirmButtonColor: "#3085d6",
        background: "#ffffff",
      }).then((result) => {
        if (result.isConfirmed) {
          navigate("/pay");
        }
      });
    };

    if (sessionId) {
      verifyPayment();
    } else {
      setError("No session ID found");
      showErrorAlert();
      setLoading(false);
    }
  }, [sessionId, navigate, error]);

  if (loading) {
    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="flex items-center justify-center min-h-screen bg-gray-50"
      >
        <motion.div
          initial={{ scale: 0.8 }}
          animate={{ scale: 1 }}
          transition={{ repeat: Infinity, repeatType: "reverse", duration: 1 }}
          className="text-center p-6 bg-white rounded-lg shadow-md max-w-md mx-4"
        >
          <div className="flex justify-center mb-4">
            <div className="w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
          </div>
          <h3 className="text-lg font-medium text-gray-900">
            Verifying your payment...
          </h3>
          <p className="mt-2 text-sm text-gray-600">
            This may take a few moments
          </p>
        </motion.div>
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="flex items-center justify-center min-h-screen bg-gray-50"
    >
      {/* This empty div is needed for the alerts to show properly */}
      <div></div>
    </motion.div>
  );
};
