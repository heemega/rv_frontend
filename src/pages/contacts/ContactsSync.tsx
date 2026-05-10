import { GrClose } from "react-icons/gr";
import { motion, AnimatePresence } from "framer-motion";
import axios from "axios";
import {FaFileLines} from "react-icons/fa6";
import {FaLinkedin, FaUsers} from "react-icons/fa";
type Props = {
  open: boolean
  onOpenChange: (open: boolean) => void;
};

const ContactsSyncPopup = ({ open, onOpenChange }: Props) => {

  const handleGmailSync = async () => {
    const token = localStorage.getItem("token");
    try {
      const response = await axios.get(`${import.meta.env.VITE_BASE_URL}/contacts/google/consent`, {
        headers: {
          Authorization: `Bearer ${token}`, // Send your JWT token
        },
        withCredentials: true, // Important for session cookies (though JWT is primary here)
      });

      const authUrl  = response.data.authorizeUrl || response.data.authUrl || response.data.redirectUrl;
      window.location.href = authUrl;

    } catch (err) {
      if (err && typeof err === "object" && "response" in err) {
        const axiosErr = err as { response?: { data?: any }; message?: string };
        console.error("Error initiating Google OAuth:", axiosErr.response?.data || axiosErr.message);
      } else if (err instanceof Error) {
        console.error("Error initiating Google OAuth:", err.message);
      } else {
        console.error("Unknown error:", err);
      }
    }
  };

  const handleClose = () => {
    onOpenChange(false);
  };

  if (!open) return null;


  return (
      <AnimatePresence>
        <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center"
            role="dialog"
            aria-modal="true"
            aria-labelledby="contacts-sync-modal-title"
        >
          {/* Blurred Backdrop */}
          <motion.div
              className="absolute inset-0 bg-black bg-opacity-30 backdrop-blur-sm"
              onClick={handleClose}
          />

          {/* Modal Content */}
          <motion.div
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 20, opacity: 0 }}
              transition={{ type: "spring", damping: 25 }}
              className="relative bg-white rounded-xl shadow-2xl w-full max-w-4xl mx-4 overflow-hidden"
          >
            <div className="flex justify-between items-center border-b border-teal-400 p-6 sticky top-0 bg-white z-10">
              <h3 className="text-xl font-semibold text-gray-800">
                Choose an Import Method
              </h3>
              <button
                  onClick={handleClose}
                  className="text-gray-400 hover:text-red-500 transition-colors"
                  aria-label="Close modal"
              >
                <GrClose className="h-6 w-6" />
              </button>
            </div>

            <div className="p-6">
              <div className="bg-teal-50 border-l-4 border-teal-500 p-4 mb-6">
                <div className="flex items-start">
                  <div className="text-teal-600 text-sm">
                    <strong>AI Suggestions:</strong> We recommend syncing your email contacts to quickly populate your CRM with frequently used connections.
                  </div>
                </div>
              </div>

              <p className="text-center text-gray-600 mb-8">
                Import your contacts seamlessly with AI-powered suggestions.
              </p>

              <div className="grid grid-cols-1 md:grid-cols-4 gap-8 py-8">
                {/* CSV Upload - Disabled */}
                <div className="text-center opacity-50">
                  <div className="w-16 h-16 mx-auto mb-4 bg-teal-100 rounded-lg flex items-center justify-center">
                    <FaFileLines className="w-8 h-8 text-teal-600" />
                  </div>
                  <h3 className="text-lg font-semibold mb-2">CSV Upload</h3>
                  <p className="text-sm text-gray-600 mb-6">
                    Upload a CSV file containing your contacts.
                  </p>
                  <button disabled className="bg-gray-300 text-gray-500 cursor-not-allowed">
                    Choose File
                  </button>
                </div>

                {/* Gmail Sync - Active */}
                <div className="text-center">
                  <div className="w-16 h-16 mx-auto mb-4 bg-teal-100 rounded-lg flex items-center justify-center">
                    <FaUsers className="w-8 h-8 text-teal-600" />
                  </div>
                  <h3 className="text-lg font-semibold mb-2">Google Contacts</h3>
                  <p className="text-sm text-gray-600 mb-6">
                    Automatically sync contacts from your Google account.
                  </p>
                  <button
                      onClick={handleGmailSync}
                      className="bg-teal-600 hover:bg-teal-700 text-white px-8"
                  >
                    Sync Now
                  </button>
                </div>

                {/* Outlook Sync - Active */}
                <div className="text-center">
                  <div className="w-16 h-16 mx-auto mb-4 bg-teal-100 rounded-lg flex items-center justify-center">
                    <FaUsers className="w-8 h-8 text-teal-600" />
                  </div>
                  <h3 className="text-lg font-semibold mb-2">Outlook Contacts</h3>
                  <p className="text-sm text-gray-600 mb-6">
                    Automatically sync contacts from your Outlook account.
                  </p>
                  <button disabled className="bg-gray-300 text-gray-500 cursor-not-allowed"
                      // onClick={handleOutlookSync}
                      // className="bg-teal-600 hover:bg-teal-700 text-white px-8"
                  >
                    Sync Now
                  </button>
                </div>

                {/* LinkedIn - Disabled */}
                <div className="text-center opacity-50">
                  <div className="w-16 h-16 mx-auto mb-4 bg-teal-100 rounded-lg flex items-center justify-center">
                    <FaLinkedin className="w-8 h-8 text-teal-600" />
                  </div>
                  <h3 className="text-lg font-semibold mb-2">LinkedIn</h3>
                  <p className="text-sm text-gray-600 mb-6">
                    Seamlessly integrate your LinkedIn connections.
                  </p>
                  <button disabled className="bg-gray-300 text-gray-500 cursor-not-allowed">
                    Sync Now
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        </motion.div>
      </AnimatePresence>
  );
};

export default ContactsSyncPopup;
