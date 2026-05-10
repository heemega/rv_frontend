import React, {useState, useEffect, useMemo} from "react";
import {LeadCard} from "../../components/LeadCard";
import MonthNavigator from "./MonthNavigator";
import Sidebar from "../../components/Sidebar.tsx";
import {Header} from "../../components/Header.tsx";
import {motion} from "framer-motion";
import logo from "/leadRep-logo.png";
import image from "../../assets/images/avatar.png";
import LeadDetailsSidebar from "../../components/leads/LeadDetailsSidebar.tsx";
import {FaSearch} from "react-icons/fa";
import {Lead} from "../Leads.tsx";
import {formatLeadLocation} from "../../utils/locationParts.ts";


const formatMonthYear = (date: Date) =>
    date.toLocaleString("default", { month: "short", year: "numeric" });


interface LeadsResponse {
    leads: Lead[];
    hasMore: boolean;
}

function fetchLeadsByMonth(month: Date, number: number): Promise<LeadsResponse> {
    console.log("Fetching leads for month:", month, "and number:", number);
    return new Promise(resolve => {
        setTimeout(() => {
            const leads: Lead[] = [];
            const now = new Date();
            const nowMinus3Months = new Date(now.getFullYear(), now.getMonth() - 3, now.getDate());
            if (nowMinus3Months < month) {
                for (let i = 0; i < 300; i++) {
                    leads.push({
                        city: "",
                        country: "",
                        departments: [],
                        facebook_url: "",
                        github_url: "",
                        headline: "",
                        owner_id: "",
                        score: 0,
                        state: "",
                        id: (number + i + 1).toString(),
                        first_name: `firstName ${number + i + 1}`,
                        last_name: "Doe",
                        external_id: `EXT${number + i + 1}`,
                        full_name: `Lead Fullname ${number + i + 1}`,
                        linkedin_url: `https://linkedin.com/in/lead${number + i + 1}`,
                        twitter_url: `https://twitter.com/lead${number + i + 1}`,
                        title: "Manager",
                        organization: {
                            name: "Company Inc.",
                            website_url: `https://company.com/${number + i + 1}`
                        },
                        email: `lead${number + i}@ya.fr`,
                        phone: "123-456-7890",
                        category: "Sales",
                        reason: "This is a reason for the lead.",
                        photo_url: ""
                    });
                }
            }


            resolve({leads, hasMore: number + 10 < 50});
        }, 500);
    });
}

const MonthlyLeads: React.FC = () => {
    const [month, setMonth] = useState<Date>(new Date());
    const [leads, setLeads] = useState<Lead[]>([]);
    const [, setHasMore] = useState<boolean>(true);
    const [searchValue, setSearchValue] = useState("");
    const [loading, setLoading] = useState<boolean>(false);
    const [selectedLead, setSelectedLead] = useState<Lead | null>(null);

    useEffect(() => {
        setLoading(true);
        fetchLeadsByMonth(month, 0).then((data: LeadsResponse) => {
            console.log("Fetched leads:", data.leads);
            setLeads(data.leads);
            setHasMore(data.hasMore);
            setLoading(false);
        });
    }, [month]);

    // const loadMoreLeads = () => {
    //     fetchLeadsByMonth(month, leads.length).then((data: LeadsResponse) => {
    //         setLeads(prev => [...prev, ...data.leads]);
    //         setHasMore(data.hasMore);
    //     });
    // };

    const handleExport = () => {
        if (leads.length === 0) return;
        const fieldNames = Object.keys(leads[0]);
        const csvRows = [
            fieldNames.join(","), // header
            ...leads.map(lead =>
                fieldNames.map(field => {
                    const value = lead[field as keyof typeof lead];
                    // Escape quotes and commas
                    if (typeof value === "string" && (value.includes(",") || value.includes('"'))) {
                        return `"${value.replace(/"/g, '""')}"`;
                    }
                    return value ?? "";
                }).join(",")
            )
        ];
        const csvContent = "data:text/csv;charset=utf-8," + csvRows.join("\n");
        const encodedUri = encodeURI(csvContent);
        const link = document.createElement("a");
        link.setAttribute("href", encodedUri);
        link.setAttribute("download", `leads_${formatMonthYear(month)}.csv`);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    const filters = useMemo(
        () => ({
            search: searchValue,
            limit: 10,
        }),
        [searchValue]
    );

    const filteredLeads = useMemo(() => {
        if (!filters.search) return leads;
        const searchLower = filters.search.toLowerCase();
        return leads.filter(
            (lead) =>
                (lead.full_name?.toLowerCase() ?? "").includes(searchLower) ||
                (lead.email?.toLowerCase() ?? "").includes(searchLower)
        );
    }, [leads, filters]);

    const monthlyLeadsContent =
        <div className="bg-white rounded-2xl h-full flex flex-col">
            {/* Header Section */}
            <div className="px-5 py-6 border-b border-gray-200">
                <div className="mt-6 flex items-center justify-between gap-4">
                    {/* Left cluster: keep search at original width, place toggle right next to it */}
                    <div className="flex items-center gap-2">
                        <div className="relative max-w-sm w-full">
                            <FaSearch className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                            <input
                                placeholder="filter leads by name, email or company"
                                value={searchValue}
                                onChange={(e) => setSearchValue(e.target.value)}
                                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-base ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 md:text-sm pl-10"
                            />
                        </div>
                    </div>

                    <div className="flex items-center gap-x-4">
                        <MonthNavigator value={month} onChange={setMonth} minYear={2024} />
                        <button
                            className="px-4 py-2 bg-gradient-to-r from-blue-500 to-teal-400 hover:from-blue-600 hover:to-teal-500 text-white rounded"
                            onClick={handleExport}
                        >
                            {`Export ${formatMonthYear(month)} Leads`}
                        </button>
                    </div>

                </div>
            </div>

            {/* Main Content Area */}
            {loading ? (
                <div className="flex h-full justify-center items-center my-5 relative">
                    <motion.img
                        src={logo}
                        alt="ai loading"
                        className="w-64 h-64"
                        animate={{rotate: 360}}
                        transition={{
                            duration: 2,
                            repeat: Infinity,
                            ease: "linear",
                        }}
                    />
                </div>
            ) : (
                <div className="flex-1 overflow-y-auto">
                    {leads.length === 0 ? (
                        <div className="flex flex-col items-center justify-center py-16 text-center space-y-4">
                            <p className="text-lg font-semibold text-gray-700">
                                { "No leads generated for this month yet. Please check back later."}
                            </p>
                        </div>
                    ) : (
                        <div className="px-5 py-4">
                            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                                {filteredLeads.map((lead) => (
                                    <LeadCard
                                        key={lead.id}
                                        name={lead.full_name}
                                        location={formatLeadLocation(lead)}
                                        title={lead.title}
                                        company={lead.organization?.name || "Unknown"}
                                        email={lead.email || "NA"}
                                        phone={lead.phone}
                                        website={lead.organization?.website_url}
                                        category={lead.category}
                                        reason={lead.reason}
                                        linkedin={lead.linkedin_url}
                                        twitter={lead.twitter_url}
                                        photo={lead.photo_url || image}
                                        lead={lead}
                                        onClick={() => setSelectedLead(lead)}
                                    />
                                ))}
                            </div>
                        </div>
                    )}
                </div>
            )}

            {/* Scrolling Disclaimer */}
            <div className="px-5 py-3 bg-gray-100 border-t border-gray-200 overflow-hidden">
                <motion.div
                    className="text-xs text-gray-500"
                    initial={{x: "100%"}}
                    animate={{x: "-100%"}}
                    transition={{
                        repeat: Infinity,
                        duration: 20,
                        ease: "linear",
                    }}
                    style={{whiteSpace: "nowrap"}}
                >
                    The leads provided are intended for professional B2B communication
                    only. To respect privacy and comply with GDPR, do not contact
                    individuals for personal purposes or add them to newsletters without
                    their clear consent.
                </motion.div>
            </div>
            {selectedLead && (
                <LeadDetailsSidebar
                    lead={selectedLead}
                    onClose={() => setSelectedLead(null)}
                />
            )}
        </div>

    return (
        <div className="flex h-screen">
            {/* Sidebar */}
            <div>
                <Sidebar/>
            </div>

            {/* Main Content */}
            <div className="flex flex-col flex-grow bg-[#E4E7EC] overflow-hidden">
                <Header/>
                <div className="flex-grow p-3 overflow-hidden">
                    <div className="bg-white rounded-2xl h-full flex flex-col">
                        {monthlyLeadsContent}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default MonthlyLeads;