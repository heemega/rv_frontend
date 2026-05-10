import { motion, AnimatePresence } from "framer-motion";
import { useState } from "react";
import { GrClose } from "react-icons/gr";
import { FaWhatsapp, FaLinkedin, FaEnvelope, FaCheck } from "react-icons/fa";
import { HiOutlineLink } from "react-icons/hi";
import axios from "axios";
import Swal from "sweetalert2";

interface ShareLeadsModalProps {
    isOpen: boolean;
    onClose: () => void;
    leads: any[]; // The currently displayed leads
}

const ShareLeadsModal = ({ isOpen, onClose, leads }: ShareLeadsModalProps) => {
    const [shareLink, setShareLink] = useState<string>("");
    const [loading, setLoading] = useState<boolean>(false);
    const [copied, setCopied] = useState<boolean>(false);

    const generateShareLink = async () => {
        try {
            setLoading(true);
            const token = localStorage.getItem("token");

            if (!token) {
                Swal.fire({
                    title: "Authentication Required",
                    text: "Please sign in to share leads",
                    icon: "warning",
                });
                return;
            }

            const response = await axios.post(
                `${import.meta.env.VITE_BASE_URL}/users/leads/share`,
                {
                    leads: leads.map((lead) => lead.id), // Send lead IDs
                },
                {
                    headers: { Authorization: `Bearer ${token}` },
                }
            );

            const { token: shareToken } = response.data.data;
            const fullUrl = `${window.location.origin}/shared-leads/${shareToken}`;
            setShareLink(fullUrl);
        } catch (error: any) {
            console.error("Error generating share link:", error);
            Swal.fire({
                title: "Error",
                text: error.response?.data?.message || "Failed to generate share link",
                icon: "error",
            });
        } finally {
            setLoading(false);
        }
    };

    const copyToClipboard = async () => {
        try {
            await navigator.clipboard.writeText(shareLink);
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        } catch (error) {
            console.error("Failed to copy:", error);
            Swal.fire({
                title: "Copy Failed",
                text: "Please manually copy the link",
                icon: "error",
            });
        }
    };

    const shareViaWhatsApp = () => {
        const message = encodeURIComponent(
            `Check out these leads I found: ${shareLink}`
        );
        window.open(`https://wa.me/?text=${message}`, "_blank");
    };

    const shareViaLinkedIn = () => {
        const url = encodeURIComponent(shareLink);
        window.open(
            `https://www.linkedin.com/sharing/share-offsite/?url=${url}`,
            "_blank"
        );
    };

    const shareViaEmail = () => {
        const subject = encodeURIComponent("Shared Leads from LeadRep");
        const body = encodeURIComponent(
            `Hi,\n\nI wanted to share these leads with you:\n\n${shareLink}\n\nBest regards`
        );
        window.location.href = `mailto:?subject=${subject}&body=${body}`;
    };

    const handleOpen = () => {
        if (!shareLink) {
            generateShareLink();
        }
    };

    return (
        <AnimatePresence>
            {isOpen && (
                <>
                    {/* Overlay */}
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 0.5 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 bg-black z-50"
                        onClick={onClose}
                    />

                    {/* Modal */}
                    <motion.div
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.95 }}
                        transition={{ duration: 0.2 }}
                        className="fixed top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-full max-w-md bg-white rounded-2xl shadow-2xl z-50 p-6"
                        onAnimationComplete={() => {
                            if (isOpen) handleOpen();
                        }}
                    >
                        {/* Header */}
                        <div className="flex justify-between items-center mb-6">
                            <h2 className="text-2xl font-semibold text-gray-800">
                                Share Leads
                            </h2>
                            <button
                                onClick={onClose}
                                className="text-gray-400 hover:text-gray-600 transition-colors"
                            >
                                <GrClose className="w-5 h-5" />
                            </button>
                        </div>

                        {/* Content */}
                        <div className="space-y-6">
                            {/* Info */}
                            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                                <p className="text-sm text-blue-800">
                                    <strong>{leads.length}</strong> lead{leads.length !== 1 ? "s" : ""} will be
                                    shared. The link will expire in <strong>7 days</strong>.
                                </p>
                            </div>

                            {/* Loading State */}
                            {loading && (
                                <div className="flex justify-center items-center py-8">
                                    <motion.div
                                        className="w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full"
                                        animate={{ rotate: 360 }}
                                        transition={{
                                            duration: 1,
                                            repeat: Infinity,
                                            ease: "linear",
                                        }}
                                    />
                                </div>
                            )}

                            {/* Share Link Display */}
                            {!loading && shareLink && (
                                <>
                                    <div className="space-y-3">
                                        <label className="text-sm font-medium text-gray-700">
                                            Shareable Link
                                        </label>
                                        <div className="flex items-center gap-2">
                                            <input
                                                type="text"
                                                value={shareLink}
                                                readOnly
                                                className="flex-1 px-4 py-2 border border-gray-300 rounded-lg bg-gray-50 text-sm text-gray-600 focus:outline-none"
                                            />
                                            <button
                                                onClick={copyToClipboard}
                                                className="px-4 py-2 bg-gradient-to-r from-blue-500 to-teal-400 text-white rounded-lg font-medium hover:from-blue-600 hover:to-teal-500 transition-all flex items-center gap-2"
                                            >
                                                {copied ? (
                                                    <>
                                                        <FaCheck className="w-4 h-4" />
                                                        Copied
                                                    </>
                                                ) : (
                                                    <>
                                                        <HiOutlineLink className="w-4 h-4" />
                                                        Copy
                                                    </>
                                                )}
                                            </button>
                                        </div>
                                    </div>

                                    {/* Social Share Buttons */}
                                    <div className="space-y-3">
                                        <label className="text-sm font-medium text-gray-700">
                                            Share via
                                        </label>
                                        <div className="grid grid-cols-3 gap-3">
                                            {/* WhatsApp */}
                                            <button
                                                onClick={shareViaWhatsApp}
                                                className="flex flex-col items-center gap-2 p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors group"
                                            >
                                                <div className="w-12 h-12 bg-green-500 rounded-full flex items-center justify-center group-hover:bg-green-600 transition-colors">
                                                    <FaWhatsapp className="w-6 h-6 text-white" />
                                                </div>
                                                <span className="text-xs font-medium text-gray-700">
                          WhatsApp
                        </span>
                                            </button>

                                            {/* LinkedIn */}
                                            <button
                                                onClick={shareViaLinkedIn}
                                                className="flex flex-col items-center gap-2 p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors group"
                                            >
                                                <div className="w-12 h-12 bg-blue-600 rounded-full flex items-center justify-center group-hover:bg-blue-700 transition-colors">
                                                    <FaLinkedin className="w-6 h-6 text-white" />
                                                </div>
                                                <span className="text-xs font-medium text-gray-700">
                          LinkedIn
                        </span>
                                            </button>

                                            {/* Email */}
                                            <button
                                                onClick={shareViaEmail}
                                                className="flex flex-col items-center gap-2 p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors group"
                                            >
                                                <div className="w-12 h-12 bg-gray-600 rounded-full flex items-center justify-center group-hover:bg-gray-700 transition-colors">
                                                    <FaEnvelope className="w-6 h-6 text-white" />
                                                </div>
                                                <span className="text-xs font-medium text-gray-700">
                          Email
                        </span>
                                            </button>
                                        </div>
                                    </div>
                                </>
                            )}

                            {/* Close Button */}
                            <div className="pt-4">
                                <button
                                    onClick={onClose}
                                    className="w-full py-2 border border-gray-300 text-gray-700 rounded-lg font-medium hover:bg-gray-50 transition-colors"
                                >
                                    Close
                                </button>
                            </div>
                        </div>
                    </motion.div>
                </>
            )}
        </AnimatePresence>
    );
};

export default ShareLeadsModal;