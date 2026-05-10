import axios from "axios";
import { useParams } from "react-router-dom";
import { useEffect, useState } from "react";
import Swal from "sweetalert2";

export const UserSequence: React.FC = () => {
  const { id } = useParams();
  const [isAuthenticating, setIsAuthenticating] = useState(true);
  const [authError, setAuthError] = useState<string | null>(null);

  useEffect(() => {
    handleAuth();
  }, []);

  const handleAuth = async () => {
    setIsAuthenticating(true);
    setAuthError(null);

    try {
      if (id) {
        const response = await axios.post(
          `${import.meta.env.VITE_BASE_URL}/users/autologin`,
          { userId: id }
        );

        if (response.status === 200 && response.data?.data?.token) {
          localStorage.setItem("token", response.data.data.token);
          localStorage.setItem("refreshToken", response.data.data.refreshToken);
          localStorage.setItem("user", JSON.stringify(response.data.data.user));
          await handlePayment(29); // Proceed to payment after successful auth
        } else {
          throw new Error("Authentication failed");
        }
      } else {
        throw new Error("Missing user ID");
      }
    } catch (error: any) {
      console.error("Error during authentication:", error);
      setAuthError(error.message || "Error during authentication");
      showErrorAlert(
        "Authentication Error",
        error.message || "Error during authentication",
        handleAuth
      );
    } finally {
      setIsAuthenticating(false);
    }
  };

  let progressInterval: NodeJS.Timeout;
  const handlePayment = async (amount: number) => {
    Swal.fire({
      title: "Processing Payment",
      html: `
        <div>
          <p>Initializing payment of $${amount}...</p>
          <div class="progress-bar" style="margin-top: 10px; height: 10px; background: #f0f0f0; border-radius: 5px;">
            <div class="progress" style="height: 100%; width: 0%; background: #4CAF50; border-radius: 5px; transition: width 0.3s;"></div>
          </div>
        </div>
      `,
      allowOutsideClick: false,
      showConfirmButton: false,
      willOpen: () => {
        Swal.showLoading();
        // Animate progress bar
        progressInterval = setInterval(() => {
          const progressBar = document.querySelector(
            ".progress"
          ) as HTMLElement;
          if (progressBar) {
            const width = parseInt(progressBar.style.width) || 0;
            if (width < 90) {
              progressBar.style.width = `${width + 10}%`;
            }
          }
        }, 300);
      },
    });

    try {
      const token = localStorage.getItem("token");
      if (!token) throw new Error("No authentication token found");

      const response = await axios.post(
        `${import.meta.env.VITE_BASE_URL}/users/pay`,
        { plan: amount },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      await Swal.fire({
        icon: "success",
        title: "Payment Ready",
        text: "Redirecting to payment gateway...",
        showConfirmButton: false,
        timer: 1500,
      });
      await new Promise((resolve) => setTimeout(resolve, 1500));
      if (response.data.session?.url) {
        window.location.href = response.data.session.url;
      }
    } catch (error: any) {
      console.error("Payment error:", error);
      await Swal.fire({
        title: "Payment Error",
        text: error.message || "Failed to initialize payment",
        icon: "error",
        showCancelButton: true,
        confirmButtonText: "Try Again",
        cancelButtonText: "Cancel",
        allowOutsideClick: false,
      }).then((result) => {
        if (result.isConfirmed) {
          handlePayment(amount);
        }
      });
    } finally {
      clearInterval(progressInterval); // Clean up interval
    }
  };

  const showErrorAlert = (
    title: string,
    message: string,
    retryAction: () => void
  ) => {
    Swal.fire({
      title,
      text: message,
      icon: "error",
      showCancelButton: true,
      confirmButtonText: "Retry",
      cancelButtonText: "Cancel",
      allowOutsideClick: false,
    }).then((result) => {
      if (result.isConfirmed) {
        retryAction();
      }
    });
  };

  if (isAuthenticating) {
    return (
      <div className="flex flex-col items-center justify-center h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500 mb-4"></div>
        <p className="text-lg">Authenticating your session...</p>
      </div>
    );
  }

  if (authError) {
    return (
      <div className="flex flex-col items-center justify-center h-screen">
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
          {authError}
        </div>
        <button
          onClick={handleAuth}
          className={`mr-8 bg-gradient-to-b from-[#1F96DD] to-[#19BDD2] text-white font-bold py-2 px-4 sm:py-3 sm:px-6 rounded-xl lg:rounded-2xl transition whitespace-nowrap mt-6 text-sm sm:text-base border border-transparent`}
        >
          Retry
        </button>
      </div>
    );
  }

  return <div className="hidden"></div>;
};
