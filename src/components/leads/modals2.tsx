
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
            `Check out these ${leads.length} lead${leads.length !== 1 ? 's' : ''} I found: ${shareLink}`
        );
        window.open(`https://wa.me/?text=${message}`, "_blank");
    };

    const shareViaLinkedIn = () => {
        // LinkedIn doesn't support direct message sharing with pre-filled text via URL
        // We'll open LinkedIn messaging and the user can paste the link
        window.open(`https://www.linkedin.com/messaging/`, "_blank");

        // Copy link to clipboard for easy pasting
        navigator.clipboard.writeText(shareLink).then(() => {
            Swal.fire({
                title: "Link Copied!",
                text: "LinkedIn messaging opened. Paste the link in your message.",
                icon: "success",
                timer: 3000,
            });
        }).catch(() => {
            Swal.fire({
                title: "LinkedIn Opened",
                text: "Please copy the link manually and paste it in your LinkedIn message.",
                icon: "info",
                timer: 3000,
            });
        });
    };

    const shareViaEmail = async () => {
        const subject = encodeURIComponent("Shared Leads from LeadRep");
        const body = encodeURIComponent(
            `Hi,\n\nI wanted to share these ${leads.length} lead${leads.length !== 1 ? 's' : ''} with you:\n\n${shareLink}\n\nThis link will expire in 7 days.\n\nBest regards`
        );

        const mailtoLink = `mailto:?subject=${subject}&body=${body}`;

        // Try to open mailto link
        const mailtoWindow = window.open(mailtoLink, '_blank');

        // Check if mailto failed (some browsers block it or no email client is set)
        setTimeout(() => {
            // If window didn't open or was blocked, show alternative options
            if (!mailtoWindow || mailtoWindow.closed || typeof mailtoWindow.closed === 'undefined') {
                showEmailAlternatives();
            }
        }, 500);
    };

    const showEmailAlternatives = () => {
        const emailBody = `Hi,\n\nI wanted to share these ${leads.length} lead${leads.length !== 1 ? 's' : ''} with you:\n\n${shareLink}\n\nThis link will expire in 7 days.\n\nBest regards`;

        Swal.fire({
            title: "Share via Email",
            html: `
        <div class="text-left space-y-4">
          <p class="text-sm text-gray-600 mb-4">Choose how you'd like to share via email:</p>
          
          <div class="space-y-3">
            <button id="gmail-btn" class="w-full px-4 py-3 bg-red-50 hover:bg-red-100 text-red-700 rounded-lg font-medium transition-colors flex items-center justify-center gap-2">
              <svg class="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
                <path d="M24 5.457v13.909c0 .904-.732 1.636-1.636 1.636h-3.819V11.73L12 16.64l-6.545-4.91v9.273H1.636A1.636 1.636 0 0 1 0 19.366V5.457c0-2.023 2.309-3.178 3.927-1.964L12 9.545l8.073-6.052C21.69 2.28 24 3.434 24 5.457z"/>
              </svg>
              Open in Gmail
            </button>
            
            <button id="outlook-btn" class="w-full px-4 py-3 bg-blue-50 hover:bg-blue-100 text-blue-700 rounded-lg font-medium transition-colors flex items-center justify-center gap-2">
              <svg class="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
                <path d="M7.88 12.04q0 .45-.11.87-.1.41-.33.74-.22.33-.58.52-.37.2-.87.2t-.85-.2q-.35-.21-.57-.55-.22-.33-.33-.75-.1-.42-.1-.86t.1-.87q.1-.43.34-.76.22-.34.59-.54.36-.2.87-.2t.86.2q.35.21.57.55.22.34.31.77.1.43.1.88zM24 12v9.38q0 .46-.33.8-.33.32-.8.32H7.13q-.46 0-.8-.33-.32-.33-.32-.8V18H1q-.41 0-.7-.3-.3-.29-.3-.7V7q0-.41.3-.7Q.58 6 1 6h6.5V2.59q0-.48.33-.8.33-.32.8-.32h7q.47 0 .8.33.32.33.32.8V7h6.07q.47 0 .8.33.32.32.32.8v3.85h-6.07q-.47 0-.8.33-.32.32-.32.8V18h6.07q.46 0 .8.33.32.32.32.8z"/>
              </svg>
              Open in Outlook
            </button>
            
            <button id="yahoo-btn" class="w-full px-4 py-3 bg-purple-50 hover:bg-purple-100 text-purple-700 rounded-lg font-medium transition-colors flex items-center justify-center gap-2">
              <svg class="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
                <path d="M12.004 0C5.375 0 0 5.373 0 12c0 6.628 5.375 12 12.004 12 6.628 0 11.996-5.372 11.996-12 0-6.627-5.368-12-11.996-12zm5.946 14.42h-2.548l-3.402-5.104-3.403 5.104H6.058l4.677-7.005L6.426 3.58h2.548l3.33 4.984 3.33-4.984h2.548l-4.308 6.435 4.356 6.405z"/>
              </svg>
              Open in Yahoo Mail
            </button>
            
            <div class="relative my-4">
              <div class="absolute inset-0 flex items-center">
                <div class="w-full border-t border-gray-300"></div>
              </div>
              <div class="relative flex justify-center text-sm">
                <span class="px-2 bg-white text-gray-500">Or copy the message</span>
              </div>
            </div>
            
            <button id="copy-message-btn" class="w-full px-4 py-3 bg-gray-50 hover:bg-gray-100 text-gray-700 rounded-lg font-medium transition-colors flex items-center justify-center gap-2">
              <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z"/>
              </svg>
              Copy Message to Clipboard
            </button>
          </div>
        </div>
      `,
            showConfirmButton: false,
            showCloseButton: true,
            width: '500px',
            didOpen: () => {
                // Gmail
                document.getElementById('gmail-btn')?.addEventListener('click', () => {
                    const gmailUrl = `https://mail.google.com/mail/?view=cm&fs=1&su=${encodeURIComponent('Shared Leads from LeadRep')}&body=${encodeURIComponent(emailBody)}`;
                    window.open(gmailUrl, '_blank');
                    Swal.close();
                });

                // Outlook
                document.getElementById('outlook-btn')?.addEventListener('click', () => {
                    const outlookUrl = `https://outlook.live.com/mail/0/deeplink/compose?subject=${encodeURIComponent('Shared Leads from LeadRep')}&body=${encodeURIComponent(emailBody)}`;
                    window.open(outlookUrl, '_blank');
                    Swal.close();
                });

                // Yahoo
                document.getElementById('yahoo-btn')?.addEventListener('click', () => {
                    const yahooUrl = `https://compose.mail.yahoo.com/?subject=${encodeURIComponent('Shared Leads from LeadRep')}&body=${encodeURIComponent(emailBody)}`;
                    window.open(yahooUrl, '_blank');
                    Swal.close();
                });

                // Copy message
                document.getElementById('copy-message-btn')?.addEventListener('click', () => {
                    navigator.clipboard.writeText(emailBody).then(() => {
                        Swal.fire({
                            title: "Message Copied!",
                            text: "The email message has been copied to your clipboard. You can now paste it into any email client.",
                            icon: "success",
                            timer: 2500,
                        });
                    });
                });
            }
        });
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