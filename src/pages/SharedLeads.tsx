import axios from "axios";
import { motion } from "framer-motion";
import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { LeadCard } from "../components/LeadCard";
import LeadCardMobile from "../components/LeadCardMobile";
import { HiOutlineLockClosed, HiOutlineEye } from "react-icons/hi";
import { FiAlertCircle, FiClock } from "react-icons/fi";
import image from "../assets/images/avatar.png";
import logo from "/leadRep-logo.png";
import LeadDetailsSidebar from "../components/leads/LeadDetailsSidebar";
import { Lead } from "./Leads";
import {formatLeadLocation} from "../utils/locationParts.ts";

interface SharedLeadsData {
    leads: Lead[];
    expiresAt: string;
    isReadOnly: boolean;
}

export const SharedLeads = () => {
    const { token } = useParams<{ token: string }>();
    const navigate = useNavigate();
    const [leads, setLeads] = useState<Lead[]>([]);
    const [loading, setLoading] = useState<boolean>(true);
    const [error, setError] = useState<string | null>(null);
    const [expiresAt, setExpiresAt] = useState<string | null>(null);
    const [selectedLead, setSelectedLead] = useState<Lead | null>(null);
    const [isLoggedIn, setIsLoggedIn] = useState<boolean>(false);

    // Check if user is logged in
    useEffect(() => {
        const userData = localStorage.getItem("user");
        setIsLoggedIn(!!userData);
    }, []);

    // Fetch shared leads
    useEffect(() => {
        const fetchSharedLeads = async () => {
            if (!token) {
                setError("Invalid share link");
                setLoading(false);
                return;
            }

            try {
                setLoading(true);
                setError(null);

                const response = await axios.get(
                    `${import.meta.env.VITE_BASE_URL}/shared/leads/${token}`
                );

                const data: SharedLeadsData = response.data.data;
                setLeads(data.leads || []);
                setExpiresAt(data.expiresAt);
            } catch (error: any) {
                console.error("Error fetching shared leads:", error);

                if (error.response?.status === 404) {
                    setError("This shared link was not found or has been revoked.");
                } else if (error.response?.status === 410) {
                    setError("This shared link has expired.");
                } else {
                    setError("Failed to load shared leads. Please check the link and try again."
                    );
                }
            } finally {
                setLoading(false);
            }
        };

        fetchSharedLeads();
    }, [token]);

    // Format expiration date
    const getExpirationText = () => {
        if (!expiresAt) return null;

        const expDate = new Date(expiresAt);
        const now = new Date();
        const diffTime = expDate.getTime() - now.getTime();
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

        if (diffDays < 0) return "Expired";
        if (diffDays === 0) return "Expires today";
        if (diffDays === 1) return "Expires in 1 day";
        return `Expires in ${diffDays} days`;
    };

    // Render error state
    if (error) {
        return (
            <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center p-4">
                <div className="max-w-md w-full bg-white rounded-2xl shadow-xl p-8 text-center">
                    <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
                        <FiAlertCircle className="w-8 h-8 text-red-600" />
                    </div>
                    <h2 className="text-2xl font-bold text-gray-800 mb-2">
                        Unable to Load Leads
                    </h2>
                    <p className="text-gray-600 mb-6">{error}</p>
                    <button
                        onClick={() => navigate(isLoggedIn ? "/leads" : "/get-started")}
                        className="w-full py-3 bg-gradient-to-r from-blue-500 to-teal-400 text-white rounded-lg font-medium hover:from-blue-600 hover:to-teal-500 transition-all"
                    >
                        {isLoggedIn ? "Go to My Leads" : "Get Started with LeadRep"}
                    </button>
                </div>
            </div>
        );
    }

    // Render loading state
    if (loading) {
        return (
            <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center">
                <motion.img
                    src={logo}
                    alt="Loading"
                    className="w-64 h-64"
                    animate={{ rotate: 360 }}
                    transition={{
                        duration: 2,
                        repeat: Infinity,
                        ease: "linear",
                    }}
                />
            </div>
        );
    }

    // Main render
    return (
        <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
            {/* Header */}
            <div className="bg-white border-b border-gray-200 sticky top-0 z-10 shadow-sm">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex items-center justify-between h-16">
                        {/* Logo */}
                        <div className="flex items-center gap-3">
                            <img src={logo} alt="LeadRep" className="h-10 w-10" />
                            <div>
                                <h1 className="text-lg font-bold text-gray-800">
                                    Shared Leads
                                </h1>
                                <p className="text-xs text-gray-500">Read-only view</p>
                            </div>
                        </div>

                        {/* Actions */}
                        <div className="flex items-center gap-3">
                            {expiresAt && (
                                <div className="hidden sm:flex items-center gap-2 text-sm text-gray-600 bg-gray-100 px-3 py-1.5 rounded-lg">
                                    <FiClock className="w-4 h-4" />
                                    <span>{getExpirationText()}</span>
                                </div>
                            )}
                            {!isLoggedIn ? (
                                <button
                                    onClick={() => navigate("/get-started")}
                                    className="px-4 py-2 bg-gradient-to-r from-blue-500 to-teal-400 text-white rounded-lg font-medium hover:from-blue-600 hover:to-teal-500 transition-all text-sm"
                                >
                                    Get Started
                                </button>
                            ) : (
                                <button
                                    onClick={() => navigate("/leads")}
                                    className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg font-medium hover:bg-gray-200 transition-all text-sm"
                                >
                                    My Leads
                                </button>
                            )}
                        </div>
                    </div>
                </div>
            </div>

            {/* Content */}
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                {/* Info Banner */}
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6 flex items-start gap-3">
                    <div className="flex-shrink-0">
                        <HiOutlineLockClosed className="w-5 h-5 text-blue-600 mt-0.5" />
                    </div>
                    <div className="flex-1">
                        <h3 className="text-sm font-medium text-blue-900 mb-1">
                            Read-Only Access
                        </h3>
                        <p className="text-sm text-blue-700">
                            You're viewing {leads.length} shared lead{leads.length !== 1 ? "s" : ""}.
                            This is a read-only view and some contact details may be masked.
                            {!isLoggedIn && " Sign up to unlock full features and generate your own leads."}
                        </p>
                    </div>
                </div>

                {/* Stats */}
                <div className="mb-6">
                    <div className="flex items-center gap-2 text-gray-600">
                        <HiOutlineEye className="w-5 h-5" />
                        <span className="text-sm font-medium">
              {leads.length} Lead{leads.length !== 1 ? "s" : ""} Shared
            </span>
                    </div>
                </div>

                {/* Leads Grid */}
                {leads.length === 0 ? (
                    <div className="bg-white rounded-2xl shadow-sm p-12 text-center">
                        <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                            <HiOutlineEye className="w-8 h-8 text-gray-400" />
                        </div>
                        <h3 className="text-lg font-semibold text-gray-700 mb-2">
                            No Leads Found
                        </h3>
                        <p className="text-gray-500">
                            This shared link doesn't contain any leads.
                        </p>
                    </div>
                ) : (
                    <div className="bg-white rounded-2xl shadow-sm p-6">
                        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                            {leads.map((lead) => (
                                <div key={lead.id} className="w-full">
                                    {/* Mobile card */}
                                    <div className="md:hidden">
                                        <LeadCardMobile
                                            name={lead.full_name}
                                            title={lead.title}
                                            location={formatLeadLocation(lead)}
                                            company={lead.organization?.name || "Unknown"}
                                            email={lead.email || "NA"}
                                            phone={lead.phone || lead.organization?.phone}
                                            website={lead.organization?.website_url}
                                            category={lead.category}
                                            reason={lead.reason}
                                            linkedin={lead.linkedin_url}
                                            twitter={lead.twitter_url}
                                            photo={lead.photo_url || image}

                                            lead={lead}
                                            onClick={() => setSelectedLead(lead)}
                                            readOnly={true}
                                        />
                                    </div>
                                    {/* Desktop/Tablet card */}
                                    <div className="hidden md:block">
                                        <LeadCard
                                            name={lead.full_name}
                                            title={lead.title}
                                            location={formatLeadLocation(lead)}
                                            company={lead.organization?.name || "Unknown"}
                                            email={lead.email || "NA"}
                                            phone={lead.phone || lead.organization?.phone}
                                            website={lead.organization?.website_url}
                                            category={lead.category}
                                            reason={lead.reason}
                                            linkedin={lead.linkedin_url}
                                            twitter={lead.twitter_url}
                                            photo={lead.photo_url || image}
                                            lead={lead}
                                            onClick={() => setSelectedLead(lead)}
                                            readOnly={true}
                                        />
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {/* CTA Banner */}
                {!isLoggedIn && leads.length > 0 && (
                    <div className="mt-8 bg-gradient-to-r from-blue-500 to-teal-400 rounded-2xl shadow-lg p-8 text-center text-white">
                        <h2 className="text-2xl font-bold mb-2">
                            Want to Generate Your Own Leads?
                        </h2>
                        <p className="text-blue-50 mb-6 max-w-2xl mx-auto">
                            Join LeadRep to access AI-powered lead generation, get personalized
                            recommendations, and grow your business faster.
                        </p>
                        <div className="flex flex-col sm:flex-row gap-3 justify-center">
                            <button
                                onClick={() => navigate("/signup")}
                                className="px-6 py-3 bg-white text-blue-600 rounded-lg font-semibold hover:bg-gray-100 transition-all"
                            >
                                Sign Up Free
                            </button>
                            <button
                                onClick={() => navigate("/signin")}
                                className="px-6 py-3 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 transition-all border-2 border-white"
                            >
                                Sign In
                            </button>
                        </div>
                    </div>
                )}
            </div>

            {/* Footer */}
            <div className="bg-white border-t border-gray-200 mt-12">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
                    <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
                        <div className="flex items-center gap-2">
                            <img src={logo} alt="LeadRep" className="h-8 w-8" />
                            <span className="text-sm text-gray-600">
                                © {new Date().getFullYear()} LeadRep. All rights reserved.
                            </span>
                        </div>
                        <div className="flex items-center gap-4 text-sm text-gray-600">
                            <button
                                onClick={() => navigate("/terms")}
                                className="hover:text-blue-600 transition-colors"
                            >
                                Terms
                            </button>
                            <button
                                onClick={() => navigate("/data-privacy")}
                                className="hover:text-blue-600 transition-colors"
                            >
                                Privacy
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            {/* Lead Details Sidebar */}
            {selectedLead && (
                <LeadDetailsSidebar
                    lead={selectedLead}
                    onClose={() => setSelectedLead(null)}
                />
            )}

            {/* Scrolling Disclaimer */}
            <div className="fixed bottom-0 left-0 right-0 bg-gray-100 border-t border-gray-200 overflow-hidden py-2">
                <style>
                    {`
                    .scrolling-disclaimer {
                        display: inline-block;
                        white-space: nowrap;
                        animation: scroll-left 20s linear infinite;
                    }
                    @keyframes scroll-left {
                        0% {
                            transform: translateX(100%);
                        }
                        100% {
                            transform: translateX(-100%);
                        }
                    }
                `}
                </style>
                <span className="scrolling-disclaimer text-xs text-gray-500">
                    The leads provided are intended for professional B2B communication
                    only. To respect privacy and comply with GDPR, do not contact
                    individuals for personal purposes or add them to newsletters without
                    their clear consent.
                </span>
            </div>
        </div>
    );
};
