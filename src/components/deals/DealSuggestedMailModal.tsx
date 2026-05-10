import { AnimatePresence, motion } from "framer-motion";
import { FiCopy } from "react-icons/fi";

type DealSuggestedMailModalProps = {
  isOpen: boolean;
  loading: boolean;
  saving: boolean;
  canSave: boolean;
  leadName: string;
  stageName: string;
  subject: string;
  mail: string;
  logoSrc: string;
  onClose: () => void;
  onCopy: () => void;
  onSave: () => void;
  onSubjectChange: (value: string) => void;
  onMailChange: (value: string) => void;
};

const DealSuggestedMailModal = ({
  isOpen,
  loading,
  saving,
  canSave,
  leadName,
  stageName,
  subject,
  mail,
  logoSrc,
  onClose,
  onCopy,
  onSave,
  onSubjectChange,
  onMailChange,
}: DealSuggestedMailModalProps) => (
  <AnimatePresence>
    {isOpen && (
      <>
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 0.45 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 bg-black"
          onClick={onClose}
        />
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 16 }}
          className="fixed inset-0 z-[60] flex items-center justify-center p-4"
        >
          <div className="w-full max-w-2xl rounded-2xl border border-gray-200 bg-white shadow-xl">
            <div className="flex items-start justify-between border-b border-gray-200 px-5 py-4">
              <div>
                <h3 className="text-lg font-semibold text-gray-900">Suggested Mail</h3>
                <p className="text-sm text-gray-600">
                  {leadName || "Lead"} {stageName ? `• ${stageName}` : ""}
                </p>
              </div>
              <div className="flex items-center gap-2">
                {!loading && (
                  <button
                    type="button"
                    onClick={onCopy}
                    className="inline-flex items-center gap-2 rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
                  >
                    <FiCopy className="h-4 w-4" />
                    Copy
                  </button>
                )}
                {!loading && (
                  <button
                    type="button"
                    onClick={onSave}
                    disabled={!canSave || saving}
                    className="inline-flex items-center gap-2 rounded-lg border border-slate-900 bg-slate-900 px-3 py-2 text-sm font-medium text-white hover:bg-slate-800 disabled:cursor-not-allowed disabled:border-slate-300 disabled:bg-slate-200 disabled:text-slate-500"
                  >
                    {saving ? "Saving..." : "Save"}
                  </button>
                )}
                <button
                  type="button"
                  onClick={onClose}
                  className="text-sm text-gray-500 hover:text-gray-700"
                >
                  Close
                </button>
              </div>
            </div>

            {loading ? (
              <div className="flex min-h-72 flex-col items-center justify-center gap-3 px-5 py-8">
                <motion.img
                  src={logoSrc}
                  alt="Generating suggested mail"
                  className="h-24 w-24"
                  animate={{ rotate: 360 }}
                  transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                />
                <p className="text-sm text-gray-600">Generating suggested mail...</p>
              </div>
            ) : (
              <div className="space-y-4 px-5 py-4">
                <div>
                  <p className="mb-1 text-sm font-medium text-gray-700">Subject</p>
                  <input
                    value={subject}
                    onChange={(event) => onSubjectChange(event.target.value)}
                    className="w-full rounded-lg border border-gray-200 bg-gray-50 px-3 py-2 text-sm text-gray-800 focus:outline-none focus:ring-2 focus:ring-slate-400"
                    placeholder="Mail subject"
                  />
                </div>
                <div>
                  <p className="mb-1 text-sm font-medium text-gray-700">Mail</p>
                  <textarea
                    value={mail}
                    onChange={(event) => onMailChange(event.target.value)}
                    className="min-h-64 w-full whitespace-pre-wrap rounded-lg border border-gray-200 bg-gray-50 px-3 py-3 text-sm text-gray-800 focus:outline-none focus:ring-2 focus:ring-slate-400"
                    placeholder="Suggested mail"
                  />
                </div>
              </div>
            )}
          </div>
        </motion.div>
      </>
    )}
  </AnimatePresence>
);

export default DealSuggestedMailModal;
