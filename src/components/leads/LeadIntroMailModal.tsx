import { motion, AnimatePresence } from "framer-motion";
import google from "../../assets/images/google.png";
import {maskEmail, maskFullName} from "../../utils/mask.ts";

type LeadIntroMailModalProps = {
  isOpen: boolean;
  leadName: string;
  leadEmail: string;
  loadingLogoSrc: string;
  subject: string;
  body: string;
  loading: boolean;
  sending: boolean;
  onClose: () => void;
  onSubjectChange: (value: string) => void;
  onBodyChange: (value: string) => void;
  maskPII?: boolean;
  onSend: () => void;
};

const LeadIntroMailModal = ({
  isOpen,
  leadName,
  leadEmail,
  loadingLogoSrc,
  subject,
  body,
  loading,
  sending,
  onClose,
  onSubjectChange,
  onBodyChange,
  maskPII = false,
  onSend,
}: LeadIntroMailModalProps) => (
  <AnimatePresence>
    {isOpen && (
      <>
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 0.45 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 bg-black z-50"
          onClick={onClose}
        />
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 16 }}
          className="fixed z-[60] inset-0 flex items-center justify-center p-4"
        >
          <div className="w-full max-w-2xl rounded-2xl bg-white shadow-xl border border-gray-200">
            <div className="px-5 py-4 border-b border-gray-200 flex items-center justify-between">
              <div>
                <h3 className="text-lg font-semibold text-gray-900">Intro Email</h3>
                <p className="text-sm text-gray-600">
                  {maskPII ? maskFullName(leadName) : leadName} {maskPII ? maskEmail(leadEmail) : leadEmail}
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="text-gray-500 hover:text-gray-700 text-sm"
              >
                Close
              </button>
            </div>

            {loading ? (
              <div className="px-5 py-8 flex flex-col items-center justify-center gap-3 min-h-72">
                <motion.img
                  src={loadingLogoSrc}
                  alt="Generating intro email"
                  className="w-24 h-24"
                  animate={{ rotate: 360 }}
                  transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                />
                <p className="text-sm text-gray-600">Generating intro email...</p>
              </div>
            ) : (
              <div className="px-5 py-4 space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Subject
                  </label>
                  <input
                    value={subject}
                    onChange={(event) => onSubjectChange(event.target.value)}
                    className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="Email subject"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Body
                  </label>
                  <textarea
                    value={body}
                    onChange={(event) => onBodyChange(event.target.value)}
                    className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm h-64 resize-y focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="Write intro email body"
                  />
                </div>
              </div>
            )}

            <div className="px-5 py-4 border-t border-gray-200 flex items-center justify-between gap-3">
              <p className="text-xs text-gray-500">
                {loading ? "Generating intro email..." : "You can edit before sending."}
              </p>
              <button
                type="button"
                onClick={onSend}
                disabled={loading || sending || !subject.trim() || !body.trim()}
                className="px-4 py-2 rounded-lg bg-white text-gray-700 text-sm font-medium border border-gray-300 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed inline-flex items-center gap-2"
              >
                <img
                  src={google}
                  alt="Google"
                  className="w-4 h-4 object-contain flex-shrink-0"
                />
                {sending ? "Sending..." : "Send with Gmail"}
              </button>
            </div>
          </div>
        </motion.div>
      </>
    )}
  </AnimatePresence>
);

export default LeadIntroMailModal;
