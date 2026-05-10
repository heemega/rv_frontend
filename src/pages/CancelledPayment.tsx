import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { PaymentModal } from "../components/reusables/PaymentModal";

export const CanceledPayment = () => {
  const [showModal, setShowModal] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const timer = setTimeout(() => {
      navigate("/pay");
    }, 5000);

    return () => clearTimeout(timer);
  }, [navigate]);

  return (
    <div className="flex items-center justify-center min-h-screen bg-gray-50">
      <PaymentModal isOpen={showModal} onClose={() => setShowModal(false)}>
        <div className="text-center p-6">
          <div className="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-red-100">
            <svg
              className="h-6 w-6 text-red-600"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          </div>
          <h3 className="mt-3 text-lg font-medium text-gray-900">
            Payment Canceled
          </h3>
          <div className="mt-2">
            <p className="text-sm text-gray-500">
              Your payment was not completed. You'll be redirected back to the
              payment page shortly.
            </p>
          </div>
          <div className="mt-4">
            <button
              type="button"
              className="inline-flex justify-center px-4 py-2 text-sm font-medium text-mansa-light hover:text-white bg-blue-100 border border-transparent rounded-md hover:bg-mansa-light focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-mansa-dark"
              onClick={() => navigate("/pay")}
            >
              Go Back Now
            </button>
          </div>
        </div>
      </PaymentModal>
    </div>
  );
};
