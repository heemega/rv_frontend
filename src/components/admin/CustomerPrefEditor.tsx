import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { PiBuildingsBold } from "react-icons/pi";
import {
    MdAttachMoney,
    MdBuild,
    MdBusinessCenter,
    MdEventNote,
    MdGavel,
    MdGroups2,
    MdOutlineWork,
    MdReportProblem,
} from "react-icons/md";
import {
    FaBullseye,
    FaChartLine,
    FaLinkedin,
    FaMoneyBillWave,
} from "react-icons/fa";
import { AiOutlineSolution } from "react-icons/ai";
import { GiMoneyStack, GiProgression } from "react-icons/gi";
import { IoPersonSharp, IoLocationSharp } from "react-icons/io5";
import { EditableInfoInput } from "../reusables/EditableInfoInput";
import { EditableInfoTextarea } from "../reusables/EditableInfoTextarea";
import { IconType } from "react-icons";

type MultiValue = string | string[] | undefined;

type CustomerPreferences = {
    ICP?: {
        industry?: string;
        company_size?: MultiValue;
        revenue?: MultiValue;
        growth_stage?: string;
        tech_stack?: string;
        pain_points?: string;
        buying_triggers?: string;
        decision_making_process?: string;
    };
    BP?: {
        name?: string;
        age_range?: string;
        role?: string;
        department?: string;
        person_seniorities?: MultiValue;
        income_level?: string;
        locations?: string;
        responsibilities?: string;
        challenges?: string;
        goals?: string;
        buying_power?: string;
        objections?: string;
        preferred_communication_channel?: string;
        motivation?: string;
        buying_trigger?: string;
    };
};

type Props = {
    customerPref: CustomerPreferences;
    onChange: (data: CustomerPreferences) => void;
    onSubmit: (e: React.FormEvent) => void;
    saving?: boolean;
};

const NONE_VALUE = "__none";

const SENIORITY_OPTIONS = [
    { value: NONE_VALUE, label: "None" },
    { value: "owner", label: "Owner" },
    { value: "founder", label: "Founder" },
    { value: "c_suite", label: "C-Suite" },
    { value: "partner", label: "Partner" },
    { value: "vp", label: "Vice President" },
    { value: "head", label: "Head" },
    { value: "director", label: "Director" },
    { value: "manager", label: "Manager" },
    { value: "senior", label: "Senior" },
    { value: "entry", label: "Entry" },
    { value: "intern", label: "Intern" },
];

const COMPANY_SIZE_OPTIONS = [
    { value: NONE_VALUE, label: "None" },
    { value: "1-10", label: "1-10 employees" },
    { value: "11-50", label: "11-50 employees" },
    { value: "51-200", label: "51-200 employees" },
    { value: "201-500", label: "201-500 employees" },
    { value: "501-1,000", label: "501-1,000 employees" },
    { value: "1,001-5,000", label: "1,001-5,000 employees" },
    { value: "5,001-10,000", label: "5,001-10,000 employees" },
    { value: "10,001+", label: "10,001+ employees" },
];

const REVENUE_OPTIONS = [
    { value: NONE_VALUE, label: "None" },
    { value: "Less than $1M", label: "Less than $1M" },
    { value: "$1M-$10M", label: "$1M - $10M" },
    { value: "$10M-$50M", label: "$10M - $50M" },
    { value: "$50M-$100M", label: "$50M - $100M" },
    { value: "$100M-$250M", label: "$100M - $250M" },
    { value: "$250M-$500M", label: "$250M - $500M" },
    { value: "$500M-$1B", label: "$500M - $1B" },
    { value: "$1B-$10B", label: "$1B - $10B" },
    { value: "$10B+", label: "$10B+" },
];

const normalizeMultiValue = (value: MultiValue): string[] => {
    if (!value || value === NONE_VALUE) return [];
    if (Array.isArray(value)) return value.filter(Boolean);
    if (typeof value === "string") {
        return value
            .split(",")
            .map((part) => part.trim())
            .filter(Boolean);
    }
    return [];
};

const CustomerPrefEditor = ({ customerPref, onChange, onSubmit, saving }: Props) => {
    const [activeTab, setActiveTab] = useState<"icp" | "buyerPersona">("buyerPersona");
    const [formData, setFormData] = useState<CustomerPreferences>(customerPref);

    const handleChange = (
        e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
    ) => {
        const { name, value } = e.target;

        setFormData((prev) => {
            const newData = { ...prev };

            if (activeTab === "icp") {
                newData.ICP = {
                    ...newData.ICP,
                    [name]: value,
                };
            } else {
                newData.BP = {
                    ...newData.BP,
                    [name]: value,
                };
            }

            onChange(newData);
            return newData;
        });
    };

    const handleMultiSelectChange = (
        section: "ICP" | "BP",
        name: string,
        selections: string[]
    ) => {
        setFormData((prev) => {
            const next = { ...prev };
            if (section === "ICP") {
                next.ICP = {
                    ...next.ICP,
                    [name]: selections.length ? selections : [],
                };
            } else {
                next.BP = {
                    ...next.BP,
                    [name]: selections.length ? selections : [],
                };
            }
            onChange(next);
            return next;
        });
    };

    const MultiSelectField: React.FC<{
        icon: IconType;
        title: string;
        name: string;
        value: MultiValue;
        options: { value: string; label: string }[];
        index?: number;
        section: "ICP" | "BP";
    }> = ({ icon: Icon, title, name, value, options, index = 0, section }) => {
        const selectedValues = useMemo(() => normalizeMultiValue(value), [value]);
        const noneSelected = selectedValues.length === 0;
        const labelMap = useMemo(
            () => new Map(options.map((option) => [option.value, option.label])),
            [options]
        );

        const toggleOption = (optionValue: string) => {
            const current = normalizeMultiValue(value);
            let next: string[];

            if (optionValue === NONE_VALUE) {
                next = [];
            } else if (current.includes(optionValue)) {
                next = current.filter((entry) => entry !== optionValue);
            } else {
                next = [...current.filter((entry) => entry !== NONE_VALUE), optionValue];
            }

            handleMultiSelectChange(section, name, next);
        };

        const isChecked = (optionValue: string) =>
            optionValue === NONE_VALUE
                ? noneSelected
                : selectedValues.includes(optionValue);

        return (
            <motion.div
                initial={false}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05, duration: 0.3 }}
                className="rounded-xl border border-slate-200 bg-white shadow-sm"
            >
                <div className="flex items-center gap-2 border-b border-slate-100 px-4 py-3 bg-slate-50/70 rounded-t-xl">
                    <Icon className="w-5 h-5 text-teal-500" aria-label={title} />
                    <span className="text-sm font-semibold text-slate-700 uppercase tracking-wide">
                        {title}
                    </span>
                </div>
                <div className="px-4 py-3">
                    <div className="max-h-36 overflow-y-auto custom-scroll space-y-2 pr-1">
                        {options.map((option) => {
                            const checkboxId = `${name}-${option.value || "none"}`;
                            const checked = isChecked(option.value);
                            return (
                                <label
                                    key={option.value || "none"}
                                    htmlFor={checkboxId}
                                    className={`flex items-start gap-3 rounded-lg border border-transparent px-3 py-2 text-sm transition-colors ${checked ? "bg-teal-50 border-teal-100" : "hover:bg-slate-50"
                                        }`}
                                >
                                    <input
                                        id={checkboxId}
                                        type="checkbox"
                                        className="mt-1 h-4 w-4 rounded border-slate-300 text-teal-500 focus:ring-teal-400"
                                        checked={checked}
                                        onChange={() => toggleOption(option.value)}
                                    />
                                    <span className="text-slate-600">{option.label}</span>
                                </label>
                            );
                        })}
                    </div>
                    <div className="mt-3 flex flex-wrap gap-2 min-h-[1.25rem]">
                        {!noneSelected ? (
                            selectedValues.map((entry) => (
                                <span
                                    key={entry}
                                    className="inline-flex items-center rounded-full bg-gradient-to-r from-teal-500/10 to-cyan-500/10 px-3 py-1 text-xs font-medium text-teal-600"
                                >
                                    {labelMap.get(entry) ?? entry}
                                </span>
                            ))
                        ) : (
                            <span className="text-xs text-slate-400">No preference selected</span>
                        )}
                    </div>
                </div>
            </motion.div>
        );
    };

    const icpFields = [
        {
            icon: PiBuildingsBold,
            title: "Industry",
            value: formData.ICP?.industry,
            name: "industry",
        },
        {
            icon: FaChartLine,
            title: "Growth Stage",
            value: formData.ICP?.growth_stage,
            name: "growth_stage",
        },
    ];

    const icpAdditionalFields = [
        {
            icon: MdBuild,
            title: "Tech Stack",
            value: formData.ICP?.tech_stack,
            name: "tech_stack",
        },
        {
            icon: MdReportProblem,
            title: "Pain Points",
            value: formData.ICP?.pain_points,
            name: "pain_points",
        },
        {
            icon: MdEventNote,
            title: "Buying Triggers",
            value: formData.ICP?.buying_triggers,
            name: "buying_triggers",
        },
        {
            icon: MdGavel,
            title: "Decision-Making Process",
            value: formData.ICP?.decision_making_process,
            name: "decision_making_process",
        },
    ];

    const bpFields = [
        {
            icon: IoPersonSharp,
            title: "Name",
            value: formData.BP?.name,
            name: "name",
        },
        {
            icon: IoPersonSharp,
            title: "Age Range",
            value: formData.BP?.age_range,
            name: "age_range",
        },
        {
            icon: MdOutlineWork,
            title: "Job Title/Role",
            value: formData.BP?.role,
            name: "role",
        },
        {
            icon: PiBuildingsBold,
            title: "Department",
            value: formData.BP?.department,
            name: "department",
        },
        {
            icon: MdAttachMoney,
            title: "Income Level",
            value: formData.BP?.income_level,
            name: "income_level",
        },
        {
            icon: IoLocationSharp,
            title: "Location",
            value: formData.BP?.locations,
            name: "locations",
        },
    ];

    const bpAdditionalFields = [
        {
            icon: MdBusinessCenter,
            title: "Responsibilities",
            value: formData.BP?.responsibilities,
            name: "responsibilities",
        },
        {
            icon: AiOutlineSolution,
            title: "Challenges",
            value: formData.BP?.challenges,
            name: "challenges",
        },
        {
            icon: FaBullseye,
            title: "Goals",
            value: formData.BP?.goals,
            name: "goals",
        },
        {
            icon: GiMoneyStack,
            title: "Buying Power",
            value: formData.BP?.buying_power,
            name: "buying_power",
        },
        {
            icon: MdAttachMoney,
            title: "Objections",
            value: formData.BP?.objections,
            name: "objections",
        },
        {
            icon: FaLinkedin,
            title: "Preferred Communication Channels",
            value: formData.BP?.preferred_communication_channel,
            name: "preferred_communication_channel",
        },
        {
            icon: FaChartLine,
            title: "Motivations & KPIs",
            value: formData.BP?.motivation,
            name: "motivation",
        },
        {
            icon: GiProgression,
            title: "Buying Triggers",
            value: formData.BP?.buying_trigger,
            name: "buying_trigger",
        },
    ];

    return (
        <div className="bg-white rounded-lg shadow-md p-6">
            <h2 className="text-xl font-semibold mb-4 border-b pb-2">Customer Preferences</h2>

            <div className="flex border-b mb-6">
                <button
                    className={`px-4 py-3 font-medium text-sm ${activeTab === "icp"
                            ? "text-teal-400 border-b-2 border-teal-400"
                            : "text-gray-500 hover:text-gray-700"
                        }`}
                    onClick={() => setActiveTab("icp")}
                >
                    Ideal Customer Profile (ICP)
                </button>
                <button
                    className={`px-4 py-3 font-medium text-sm ${activeTab === "buyerPersona"
                            ? "text-teal-400 border-b-2 border-teal-400"
                            : "text-gray-500 hover:text-gray-700"
                        }`}
                    onClick={() => setActiveTab("buyerPersona")}
                >
                    Buyer Persona
                </button>
            </div>

            <form onSubmit={onSubmit} className="space-y-6">
                {activeTab === "icp" ? (
                    <div>
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                            {icpFields.map((field, index) => (
                                <EditableInfoInput
                                    key={index}
                                    icon={field.icon}
                                    title={field.title}
                                    value={field.value}
                                    index={index}
                                    editable={true}
                                    onChange={handleChange}
                                    name={field.name}
                                />
                            ))}
                        </div>

                        <div className="pt-4">
                            <h4 className="text-lg font-medium mb-4">
                                Additional Information
                            </h4>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                {icpAdditionalFields.map((field, index) => (
                                    <EditableInfoTextarea
                                        key={index}
                                        icon={field.icon}
                                        title={field.title}
                                        value={field.value}
                                        index={index}
                                        editable={true}
                                        onChange={handleChange}
                                        name={field.name}
                                    />
                                ))}
                            </div>
                        </div>
                    </div>
                ) : (
                    <div>
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                            {bpFields.map((field, index) => (
                                <EditableInfoInput
                                    key={index}
                                    icon={field.icon}
                                    title={field.title}
                                    value={field.value}
                                    index={index}
                                    editable={true}
                                    onChange={handleChange}
                                    name={field.name}
                                />
                            ))}
                            <MultiSelectField
                                icon={MdBusinessCenter}
                                title="Person seniority"
                                name="person_seniorities"
                                value={formData.BP?.person_seniorities}
                                options={SENIORITY_OPTIONS}
                                index={bpFields.length}
                                section="BP"
                            />
                            <MultiSelectField
                                icon={MdGroups2}
                                title="Company Size"
                                name="company_size"
                                value={formData.ICP?.company_size}
                                options={COMPANY_SIZE_OPTIONS}
                                index={bpFields.length + 1}
                                section="ICP"
                            />
                            <MultiSelectField
                                icon={FaMoneyBillWave}
                                title="Revenue"
                                name="revenue"
                                value={formData.ICP?.revenue}
                                options={REVENUE_OPTIONS}
                                index={bpFields.length + 2}
                                section="ICP"
                            />
                        </div>

                        <div className="pt-4">
                            <h4 className="text-lg font-medium mb-4">
                                Additional Information
                            </h4>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                {bpAdditionalFields.map((field, index) => (
                                    <EditableInfoTextarea
                                        key={index}
                                        icon={field.icon}
                                        title={field.title}
                                        value={field.value}
                                        index={index}
                                        editable={true}
                                        onChange={handleChange}
                                        name={field.name}
                                    />
                                ))}
                            </div>
                        </div>
                    </div>
                )}

                <button
                    type="submit"
                    disabled={saving}
                    className="w-full bg-gradient-to-r from-blue-500 to-teal-400 text-white py-3 px-4 rounded-lg font-medium hover:from-teal-400 hover:to-blue-500 transition-all shadow-sm disabled:opacity-50"
                >
                    {saving ? 'Saving...' : `Save ${activeTab === "icp" ? "ICP" : "Buyer Persona"}`}
                </button>
            </form>
        </div>
    );
};

export default CustomerPrefEditor;
