import axios from "axios";
import { motion } from "framer-motion";
import { useState, useEffect, useMemo, useCallback } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import Swal from "sweetalert2";
import logo from "/leadRep-logo.png";
import Layout from "../../components/Layout.tsx";
import image from "../../assets/images/avatar.png";
import { ContactCard } from "../../components/ContactCard.tsx";
import { FaSearch } from "react-icons/fa";

export interface Contact {
    contact_id: string;
    user_id: string;
    user_account_id: string;
    source_contact_id: string;
    full_name?: string;
    email?: string;
    phone?: string;
    is_complete: boolean;
    validation_required: boolean;
    is_skipped: boolean;
    first_name?: string;
    last_name?: string;
    is_enriched?: boolean;
    warmlead?: string;
}

export const Contacts = () => {
    const [contacts, setContacts] = useState<Contact[]>([]);
    const [searchValue, setSearchValue] = useState("");
    const [viewMode, setViewMode] = useState<"grid" | "table">("table");
    const [isComplete, setIsComplete] = useState(false);
    const navigate = useNavigate();
    const [loading, setLoading] = useState<boolean>(false);
    const location = useLocation();
    const [syncStatus, setSyncStatus] = useState<null | "success" | "error">(
        null
    );
    const [syncMessage, setSyncMessage] = useState<string>("");

    useEffect(() => {
        const params = new URLSearchParams(location.search);
        if (params.get("sync") === "success") {
            setSyncStatus("success");
            setSyncMessage("Sync successfully triggered.");
        } else if (params.get("sync") === "error") {
            setSyncStatus("error");
            setSyncMessage(params.get("reason") || "Sync failed.");
        }
    }, [location.search]);

    const getContacts = useCallback(async () => {
        try {
            setLoading(true);

            const token = localStorage.getItem("token");
            if (!token) {
                navigate("/signin");
                return;
            }

            const response = await axios.get(
                `${import.meta.env.VITE_BASE_URL}/contacts`,
                { headers: {
                    Authorization: `Bearer ${token}`,
                        'Cache-Control': 'no-cache'
                } }
            );

            const contactsData = response.data?.data || [];
            setContacts(contactsData);
            // TODO check if lead generations is over
            setIsComplete(true);
        } catch (error) {
            console.error("Error fetching contacts:", error);
            setLoading(false);
            // @ts-expect-error runtime status may exist
            if (error?.response?.status === 401) {
                navigate("/signin");
            }
        } finally {
            Swal.close();
            setLoading(false);
        }
    }, [navigate]);

    useEffect(() => {
        const userData = localStorage.getItem("user");
        if (!userData) {
            navigate("/signin");
            return;
        }
        getContacts().catch((err) => {
            console.error("Unhandled error in getContacts:", err);
        });
    }, [getContacts, navigate]);

    useEffect(() => {
        if (isComplete) return;

        const interval = setInterval(() => {
            getContacts().catch((err) => {
                console.error("Unhandled error in getContacts:", err);
            });
        }, 60000);

        return () => clearInterval(interval);
    }, [isComplete, getContacts]);

    const filters = useMemo(
        () => ({
            search: searchValue,
            limit: 10,
        }),
        [searchValue]
    );

    const filteredContacts = useMemo(() => {
        if (!filters.search) return contacts;
        const searchLower = filters.search.toLowerCase();
        return contacts.filter(
            (contact) =>
                (contact.full_name?.toLowerCase() ?? "").includes(searchLower) ||
                (contact.email?.toLowerCase() ?? "").includes(searchLower)
        );
    }, [contacts, filters]);

    const HeaderBar = (
        <div className="px-4 md:px-6 pt-6">
            <div className="flex items-center justify-between">
                <h1 className="text-2xl font-semibold text-foreground">
                    {filteredContacts?.length || 0} Contacts
                </h1>
            </div>

            <div className="mt-6 flex items-center justify-between gap-4">
                {/* Left cluster: keep search at original width, place toggle right next to it */}
                <div className="flex items-center gap-2">
                    <div className="relative max-w-sm w-full">
                        <FaSearch className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                        <input
                            placeholder="Search for contacts"
                            value={searchValue}
                            onChange={(e) => setSearchValue(e.target.value)}
                            className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-base ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 md:text-sm pl-10"
                        />
                    </div>

                    {/* Toggle pill (Grid/List) positioned directly next to the search */}
                    <button
                        type="button"
                        aria-label="Toggle view"
                        onClick={() => setViewMode((m) => (m === "grid" ? "table" : "grid"))}
                        className="relative w-32 h-10 rounded-full bg-[#e6f1f3] flex items-center px-1 transition-colors"
                    >
                        <span
                            className={`absolute h-8 w-[48%] rounded-full bg-white shadow-sm transform transition-transform ${
                                viewMode === "table" ? "translate-x-[95%]" : "translate-x-0"
                            }`}
                        />
                        <span
                            className={`w-1/2 text-center text-sm font-medium transition-colors ${
                                viewMode === "grid" ? "text-gray-700" : "text-gray-500"
                            }`}
                        >
                            Grid
                        </span>
                        <span
                            className={`w-1/2 text-center text-sm font-medium transition-colors ${
                                viewMode === "table" ? "text-gray-700" : "text-gray-500"
                            }`}
                        >
                            List
                        </span>
                    </button>
                </div>

                {/* Import (pill-shaped for consistency) */}
                <button
                    onClick={() => navigate("/contacts/import")}
                    className="h-10 rounded-full bg-gradient-to-r from-blue-500 to-teal-400 px-6 flex items-center justify-center text-sm font-medium text-white hover:from-blue-600 hover:to-teal-500 transition-colors"
                >
                    Import
                </button>
            </div>
        </div>
    );

    const contactContents = (
        <div className="bg-white rounded-2xl h-full flex flex-col">
            {syncStatus && (
                <div
                    className={`p-4 text-center ${
                        syncStatus === "success" ? "text-green-600" : "text-red-600"
                    }`}
                >
                    {syncMessage}
                </div>
            )}

            {/* Main Content Area */}
            {loading ? (
                <div className="flex h-full justify-center items-center my-5 relative">
                    <motion.img
                        src={logo}
                        alt="ai loading"
                        className="w-64 h-64"
                        animate={{ rotate: 360 }}
                        transition={{
                            duration: 2,
                            repeat: Infinity,
                            ease: "linear",
                        }}
                    />
                </div>
            ) : (
                <div className="flex-1 overflow-y-auto">
                    {/* Header (search + toggle + import) */}
                    {HeaderBar}

                    <div className="px-5 py-4">
                        {viewMode === "grid" ? (
                            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                                {filteredContacts.map((contact) => (
                                    <ContactCard
                                        key={contact.contact_id}
                                        name={contact.full_name || "No name"}
                                        email={contact.email || "No email"}
                                        phone={contact.phone || "No Phone"}
                                        // TODO: UPDATE ONCE ENRICHMENT IS DONE
                                        title="Enrichement ongoing..."
                                        company="N/A"
                                        website="N/A"
                                        category="N/A"
                                        reason="N/A"
                                        linkedin="https://linkedin.com/in/leadrep"
                                        twitter="https://twitter.com/leadrep"
                                        photo={image}
                                        enriched={contact.phone === "+22997137737" || false}
                                    />
                                ))}
                            </div>
                        ) : (
                            // Table view (no pagination for now)
                            <div className="overflow-x-auto">
                                <div className="rounded-2xl shadow bg-white">
                                    <table className="min-w-full divide-y divide-gray-200">
                                        <thead className="bg-gray-50 sticky top-0 z-10">
                                        <tr>
                                            <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider rounded-tl-2xl">
                                                Name
                                            </th>
                                            <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                                                Email
                                            </th>
                                            <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                                                Phone Number
                                            </th>
                                        </tr>
                                        </thead>
                                        <tbody className="bg-white divide-y divide-gray-100">
                                        {filteredContacts.map((c) => (
                                            <tr key={c.contact_id} className="bg-gray-50">
                                                {/* Name with checkbox + avatar */}
                                                <td className="px-6 py-4">
                                                    <div className="flex items-center gap-3">
                                                        <input hidden={true}
                                                            type="checkbox"
                                                            className="h-4 w-4 accent-teal-600"
                                                        />
                                                        <img
                                                            src={image}
                                                            alt="avatar"
                                                            className="h-8 w-8 rounded-full object-cover"
                                                        />
                                                        <span className="text-sm text-gray-800">
                                                                {c.full_name || "No name"}
                                                            </span>
                                                    </div>
                                                </td>

                                                <td className="px-6 py-4 text-sm text-gray-800">
                                                    {c.email || "No email"}
                                                </td>
                                                <td className="px-6 py-4 text-sm text-gray-800">
                                                    {c.phone || "No phone"}
                                                </td>
                                            </tr>
                                        ))}
                                        {filteredContacts.length === 0 && (
                                            <tr>
                                                <td
                                                    colSpan={6}
                                                    className="text-center p-6 text-gray-400"
                                                >
                                                    No contacts found.
                                                </td>
                                            </tr>
                                        )}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            )}
        </div>
    );

    return (
        <Layout>
            <div className="bg-white rounded-2xl h-full flex flex-col">
                {contactContents}
            </div>
        </Layout>
    );
};
