// LeadDetailsSidebar.tsx
import { motion, AnimatePresence } from "framer-motion";
import { GrClose } from "react-icons/gr";
import { Call, Sms } from "iconsax-reactjs";
import { TbBuildingSkyscraper } from "react-icons/tb";
import { FaLinkedinIn, FaXTwitter } from "react-icons/fa6";
import { VscBrowser } from "react-icons/vsc";
import { useEffect, useState } from "react";
import { Lead } from "../../pages/Leads";

interface LeadDetailsSidebarProps {
  lead: Lead | null;
  onClose: () => void;
  onAddToDeals?: (lead: Lead) => void;
  addingToDeals?: boolean;
}

const formatNumberWithCommas = (num: number | undefined): string => {
  if (!num) return "Not specified";
  return num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",");
};

const TypingText = ({ text, delay = 0 }: { text: string; delay?: number }) => {
  const [displayedText, setDisplayedText] = useState("");

  useEffect(() => {
    if (!text) return;

    setDisplayedText("");
    let i = 0;
    const typingInterval = setInterval(() => {
      if (i < text.length) {
        setDisplayedText(text.substring(0, i + 1));
        i++;
      } else {
        clearInterval(typingInterval);
      }
    }, 20); // Adjust typing speed here

    return () => clearInterval(typingInterval);
  }, [text]);

  return (
    <motion.span
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ delay: delay * 0.05 }}
    >
      {displayedText}
    </motion.span>
  );
};

const LeadDetailsSidebar = ({
  lead,
  onClose,
  onAddToDeals,
  addingToDeals = false,
}: LeadDetailsSidebarProps) => {
  const [showContent, setShowContent] = useState(false);

  useEffect(() => {
    if (lead) {
      setShowContent(true);
    } else {
      setShowContent(false);
    }
  }, [lead]);

  if (!lead) return null;

  return (
    <AnimatePresence>
      {showContent && (
        <>
          {/* Overlay */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.5 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black z-40"
            onClick={onClose}
          />

          {/* Sidebar */}
          <motion.div
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "tween", ease: "easeInOut" }}
            className="fixed top-0 right-0 h-full w-full max-w-md bg-white shadow-xl z-50 overflow-y-auto"
          >
            <div className="p-6">
              {/* Header */}
              <div className="flex justify-between items-start mb-6">
                <div className="flex items-center">
                  <img
                    src={lead.photo_url}
                    alt={lead.full_name}
                    className="w-16 h-16 rounded-full object-cover"
                  />
                  <div className="ml-4">
                    <h2 className="text-2xl font-semibold">
                      <TypingText text={lead.full_name} />
                    </h2>
                    <p className="text-gray-600">
                      <TypingText text={lead.title} delay={5} />
                    </p>
                    {lead.score && (
                      <div className="mt-1">
                        <span className="inline-block px-2 py-1 text-xs font-medium rounded bg-blue-100 text-blue-800">
                          <TypingText
                            text={`Score: ${lead.score}/100`}
                            delay={10}
                          />
                        </span>
                      </div>
                    )}
                  </div>
                </div>
                <button
                  onClick={onClose}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <GrClose className="w-6 h-6" />
                </button>
              </div>

              {/* Main Content */}
              <div className="space-y-6">
                {/* Basic Info */}
                <div className="bg-gray-50 p-4 rounded-lg">
                  <h3 className="font-medium text-lg mb-3">
                    Basic Information
                  </h3>
                  <div className="space-y-3">
                    <div className="flex items-center">
                      <TbBuildingSkyscraper className="w-5 h-5 text-gray-500 mr-3" />
                      <div>
                        <p className="text-sm text-gray-500">Company</p>
                        <p className="font-medium">
                          <TypingText
                            text={lead.organization?.name || "Unknown"}
                            delay={20}
                          />
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center">
                      <svg
                        className="w-5 h-5 text-gray-500 mr-3"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"
                        />
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"
                        />
                      </svg>
                      <div>
                        <p className="text-sm text-gray-500">Location</p>
                        <p className="font-medium">
                          <TypingText
                            text={[lead.city, lead.state, lead.country]
                              .filter(Boolean)
                              .join(", ")}
                            delay={25}
                          />
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center">
                      <svg
                        className="w-5 h-5 text-gray-500 mr-3"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
                        />
                      </svg>
                      <div>
                        <p className="text-sm text-gray-500">Department</p>
                        <p className="font-medium">
                          <TypingText
                            text={
                              lead.departments?.join(", ") || "Not specified"
                            }
                            delay={30}
                          />
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Contact Info */}
                <div className="bg-gray-50 p-4 rounded-lg">
                  <h3 className="font-medium text-lg mb-3">Contact Details</h3>
                  <div className="space-y-3">
                    <div className="flex items-center">
                      <Sms size="20" color="#6B7280" className="mr-3" />
                      <div>
                        <p className="text-sm text-gray-500">Email</p>
                        <p className="font-medium">
                          <TypingText
                            text={lead.email || "Not available"}
                            delay={40}
                          />
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center">
                      <Call size="20" color="#6B7280" className="mr-3" />
                      <div>
                        <p className="text-sm text-gray-500">Phone</p>
                        <p className="font-medium">
                          <TypingText
                            text={lead.phone || "Not available"}
                            delay={45}
                          />
                        </p>
                      </div>
                    </div>
                    {lead.linkedin_url && (
                      <div className="flex items-center">
                        <FaLinkedinIn className="w-5 h-5 text-[#0073ae] mr-3" />
                        <div>
                          <p className="text-sm text-gray-500">LinkedIn</p>
                          <a
                            href={lead.linkedin_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="font-medium text-blue-600 hover:underline"
                          >
                            <TypingText text="View Profile" delay={50} />
                          </a>
                        </div>
                      </div>
                    )}
                    {lead.twitter_url && (
                      <div className="flex items-center">
                        <FaXTwitter className="w-5 h-5 text-black mr-3" />
                        <div>
                          <p className="text-sm text-gray-500">Twitter</p>
                          <a
                            href={lead.twitter_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="font-medium text-blue-600 hover:underline"
                          >
                            <TypingText text="View Profile" delay={55} />
                          </a>
                        </div>
                      </div>
                    )}
                    {lead.organization?.website_url && (
                      <div className="flex items-center">
                        <VscBrowser className="w-5 h-5 text-gray-500 mr-3" />
                        <div>
                          <p className="text-sm text-gray-500">
                            Company Website
                          </p>
                          <a
                            href={lead.organization.website_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="font-medium text-blue-600 hover:underline"
                          >
                            <TypingText text="Visit Website" delay={60} />
                          </a>
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {/* Company Info */}
                {lead.organization && (
                  <div className="bg-gray-50 p-4 rounded-lg">
                    <h3 className="font-medium text-lg mb-3">Company Info</h3>
                    <div className="space-y-3">
                      <div>
                        <p className="text-sm text-gray-500">Industry</p>
                        <p className="font-medium">
                          <TypingText
                            text={lead.organization.industry || "Not specified"}
                            delay={70}
                          />
                        </p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-500">Employees</p>
                        <p className="font-medium">
                          <TypingText
                            text={formatNumberWithCommas(
                              lead.organization.estimated_num_employees
                            )}
                            delay={75}
                          />
                        </p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-500">Country</p>
                        <p className="font-medium">
                          <TypingText
                            text={lead.organization.country || "Not specified"}
                            delay={80}
                          />
                        </p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-500">Job postings</p>
                        <p className="font-medium">
                          <TypingText text={"#"} delay={80} />
                        </p>
                      </div>
                    </div>
                  </div>
                )}

                {/* AI Insights */}
                <div className="bg-gray-50 p-4 rounded-lg">
                  <h3 className="font-medium text-lg mb-3">AI Insights</h3>
                  <div className="space-y-3">
                    <div>
                      <p className="text-sm text-gray-500">Category</p>
                      <p className="font-medium capitalize">
                        <TypingText text={lead.category} delay={90} />
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">Reason for Match</p>
                      <p className="font-medium">
                        <TypingText text={lead.reason} delay={95} />
                      </p>
                    </div>
                  </div>
                </div>

                {/* Call to Action */}
                <div className="flex space-x-3">
                  <button
                    className="flex-1 bg-gradient-to-r from-blue-500 to-teal-400 text-white py-2 px-4 rounded-lg font-medium flex items-center justify-center"
                    onClick={() => onAddToDeals?.(lead)}
                    disabled={addingToDeals}
                  >
                    {addingToDeals ? (
                      <span className="inline-flex h-5 w-5 animate-spin rounded-full border-2 border-white/40 border-t-white" />
                    ) : (
                      <TypingText text="Add to Deals" delay={100} />
                    )}
                  </button>
                  <button className="flex-1 border border-gray-300 text-gray-700 py-2 px-4 rounded-lg font-medium">
                    <TypingText text="Send Email" delay={105} />
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};

export default LeadDetailsSidebar;
