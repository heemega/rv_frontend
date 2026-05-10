// src/pages/contacts/ImportContacts.tsx
import React from "react";
import axios from "axios";
import {FaLinkedin, FaSalesforce, FaHubspot, FaMicrosoft, FaFileCsv, FaWhatsapp} from "react-icons/fa";
import Sidebar from "../../components/Sidebar.tsx";
import {Header} from "../../components/Header.tsx";
import Swal from "sweetalert2";


import googleLogo from "../../assets/logos/google.svg";

export const ImportContacts: React.FC = () => {
    const handleGmailSync = async () => {
        const token = localStorage.getItem("token");
        try {
            const response = await axios.get(
                `${import.meta.env.VITE_BASE_URL}/contacts/google/consent`,
                {
                    headers: {
                        Authorization: `Bearer ${token}`,
                        'Cache-Control': 'no-cache'
                    },
                    withCredentials: true,
                }
            );

            const authUrl =
                response.data.authorizeUrl ||
                response.data.authUrl ||
                response.data.redirectUrl;

            if (authUrl) {
                window.location.href = authUrl;
            } else {
                console.error("Authorization URL not found in response.");
            }
        } catch (err) {
            if (err && typeof err === "object" && "response" in err) {
                const axiosErr = err as { response?: { data?: any }; message?: string };
                console.error(
                    "Error initiating Google OAuth:",
                    axiosErr.response?.data || axiosErr.message
                );
            } else if (err instanceof Error) {
                console.error("Error initiating Google OAuth:", err.message);
            } else {
                console.error("Unknown error:", err);
            }
        }
    };

    const handleComingSoon = () => {
        Swal.fire({
            icon: "info",
            title: "Available soon",
            text: "This integration is coming soon.", // optional subtitle
            confirmButtonText: "OK",
            confirmButtonColor: "#14b8a6",
        });
    };
    const importContacts = (
        <div className="p-6 md:p-10">
            <div className="mb-8 rounded-lg bg-teal-50 border border-teal-200 p-4 text-sm text-teal-900">
                <strong className="mr-2">AI Suggestions:</strong>
                We recommend syncing your email contacts to quickly populate your CRM
                with frequently used connections.
            </div>

            <div className="text-center mb-10">
                <h1 className="text-3xl font-semibold text-gray-900">
                    Choose an Import Method
                </h1>
                <p className="mt-2 text-gray-600">
                    Import your contacts seamlessly with AI-powered suggestions.
                </p>
            </div>

            {/* Single 3-column grid for all providers */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">

                {/* Google Contacts */}
                <div className="rounded-xl border border-gray-200 p-6 text-center shadow-sm bg-white">
                    <div className="mx-auto mb-4 h-12 w-12 rounded-lg bg-teal-600/10 flex items-center justify-center">
                        <img src={googleLogo} alt="Google" className="h-7 w-7" />

                    </div>
                    <h3 className="text-lg font-semibold mb-2">Google Contacts</h3>
                    <p className="text-sm text-gray-600 mb-6">
                        Connect your Google contacts.
                    </p>
                    <button
                        onClick={handleGmailSync}
                        className="inline-flex items-center justify-center px-5 py-2.5 rounded-md bg-gradient-to-r from-blue-500 to-teal-400 text-white hover:bg-teal-700 transition"
                    >
                        Sync Now
                    </button>
                </div>


                {/* Outlook */}
                <div className="rounded-xl border border-gray-200 p-6 text-center shadow-sm bg-white">
                    <div className="mx-auto mb-4 h-12 w-12 rounded-lg bg-teal-600/10 flex items-center justify-center">
                        <FaMicrosoft className="h-7 w-7 text-[#0078D4]" />
                    </div>
                    <h3 className="text-lg font-semibold mb-2">Outlook Contacts</h3>
                    <p className="text-sm text-gray-600 mb-6">
                        Connect your Outlook contacts.
                    </p>
                    <button
                        onClick={handleComingSoon}
                        className="inline-flex items-center justify-center px-5 py-2.5 rounded-md bg-gradient-to-r from-blue-500 to-teal-400 text-white hover:bg-teal-700 transition"
                    >
                        Sync Now
                    </button>
                </div>

                {/* WhatsApp */}
                <div className="rounded-xl border border-gray-200 p-6 text-center shadow-sm bg-white">
                    <div className="mx-auto mb-4 h-12 w-12 rounded-lg bg-teal-600/10 flex items-center justify-center">
                        <FaWhatsapp className="h-7 w-7 text-[#25D366]" />
                    </div>
                    <h3 className="text-lg font-semibold mb-2">WhatsApp</h3>
                    <p className="text-sm text-gray-600 mb-6">
                        Connect your WhatsApp contacts.
                    </p>
                    <button
                        onClick={handleComingSoon}
                        className="inline-flex items-center justify-center px-5 py-2.5 rounded-md bg-gradient-to-r from-blue-500 to-teal-400 text-white hover:bg-teal-700 transition"
                    >
                        Sync Now
                    </button>
                </div>


                {/* LinkedIn */}
                <div className="rounded-xl border border-gray-200 p-6 text-center shadow-sm bg-white">
                    <div className="mx-auto mb-4 h-12 w-12 rounded-lg bg-teal-600/10 flex items-center justify-center">
                        <FaLinkedin className="h-7 w-7 text-[#0A66C2]" />
                    </div>
                    <h3 className="text-lg font-semibold mb-2">LinkedIn</h3>
                    <p className="text-sm text-gray-600 mb-6">
                        Import your LinkedIn contacts.
                    </p>
                    <button
                        onClick={handleComingSoon}
                        className="inline-flex items-center justify-center px-5 py-2.5 rounded-md bg-gradient-to-r from-blue-500 to-teal-400 text-white hover:bg-teal-700 transition"
                        title="Coming soon"
                    >
                        Sync Now
                    </button>
                </div>

                {/* Salesforce */}
                <div className="rounded-xl border border-gray-200 p-6 text-center shadow-sm bg-white">
                    <div className="mx-auto mb-4 h-12 w-12 rounded-lg bg-teal-600/10 flex items-center justify-center">
                        <FaSalesforce className="h-7 w-7 text-[#00A1E0]" />
                    </div>
                    <h3 className="text-lg font-semibold mb-2">Salesforce</h3>
                    <p className="text-sm text-gray-600 mb-6">
                        Connect your Salesforce contacts.
                    </p>
                    <button
                        onClick={handleComingSoon}
                        className="inline-flex items-center justify-center px-5 py-2.5 rounded-md bg-gradient-to-r from-blue-500 to-teal-400 text-white hover:bg-teal-700 transition"
                    >
                        Sync Now
                    </button>
                </div>

                {/* HubSpot */}
                <div className="rounded-xl border border-gray-200 p-6 text-center shadow-sm bg-white">
                    <div className="mx-auto mb-4 h-12 w-12 rounded-lg bg-teal-600/10 flex items-center justify-center">
                        <FaHubspot className="h-7 w-7 text-[#FF7A59]" />
                    </div>
                    <h3 className="text-lg font-semibold mb-2">HubSpot</h3>
                    <p className="text-sm text-gray-600 mb-6">
                        Connect your HubSpot contacts.
                    </p>
                    <button
                        onClick={handleComingSoon}
                        className="inline-flex items-center justify-center px-5 py-2.5 rounded-md bg-gradient-to-r from-blue-500 to-teal-400 text-white hover:bg-teal-700 transition"
                    >
                        Sync Now
                    </button>
                </div>


                {/* CSV Upload */}
                <div className="rounded-xl border border-gray-200 p-6 text-center shadow-sm bg-white">
                    <div className="mx-auto mb-4 h-12 w-12 rounded-lg bg-teal-600/10 flex items-center justify-center">
                        <FaFileCsv className="h-7 w-7 text-[#21A366]" />
                    </div>
                    <h3 className="text-lg font-semibold mb-2">CSV Upload</h3>
                    <p className="text-sm text-gray-600 mb-6">
                        Upload a CSV file containing your contacts.
                    </p>
                    <label className="inline-flex items-center justify-center px-5 py-2.5 rounded-md bg-gradient-to-r from-blue-500 to-teal-400 text-white cursor-pointer hover:bg-teal-700 transition">
                        Choose File
                        <input
                            type="file"
                            accept=".csv,text/csv"
                            className="hidden"
                            onChange={() => {
                                alert("CSV upload coming soon.");
                            }}
                        />
                    </label>
                </div>
            </div>



            {/* Progress bar and CTA intentionally hidden for now */}

            {/* Import Progress */}
            {/*<div className="mt-12">
                <h2 className="text-base md:text-lg font-semibold text-gray-900 mb-4">
                    Import Progress
                </h2>
                <div className="w-full h-2 rounded-full bg-gray-200">
                    <div
                        className="h-2 rounded-full bg-teal-600 transition-all"
                        style={{ width: "50%" }}
                    />
                </div>
                <div className="mt-3 text-sm text-gray-700">50% Complete</div>
            </div> */}



            {/* Continue button */}
            {/*
            <div className="mt-8 flex justify-center">
                <a
                    href="/contacts/review"
                    className="px-6 py-2.5 rounded-md bg-teal-600 text-white hover:bg-teal-700 transition"
                >
                    Continue to Review Contact
                </a>
            </div>
            */}

        </div>
    );

    return (
        <div className="flex h-screen">
            <div>
                <Sidebar/>
            </div>
            <div className="flex flex-col flex-grow bg-[#E4E7EC] overflow-hidden">
                <Header/>
                <div className="flex-grow min-h-0 p-3 overflow-auto">
                    <div className="bg-white rounded-2xl h-full min-h-0 overflow-y-auto flex flex-col">
                        {importContacts}
                    </div>
                </div>
            </div>
        </div>
    )
};