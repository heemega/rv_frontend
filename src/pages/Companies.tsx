import axios from "axios";
import { useEffect, useMemo, useState } from "react";
import Layout from "../components/Layout";
import {
  HiDotsVertical,
  HiOutlineFilter,
  HiOutlineMail,
  HiOutlineOfficeBuilding,
  HiOutlineSearch,
  HiOutlineViewGrid,
  HiOutlineViewList,
  HiX,
} from "react-icons/hi";
import { FiExternalLink, FiGlobe, FiLinkedin, FiPhone } from "react-icons/fi";
import { FaXTwitter } from "react-icons/fa6";
import { useNavigate } from "react-router-dom";
import CompanyDetailsSidebar, {
  CompanyDetails,
} from "../components/companies/CompanyDetailsSidebar";

type Company = {
  id: string;
  name: string | null;
  logo_url: string | null;
  website_url: string | null;
  linkedin_url: string | null;
  twitter_url: string | null;
  phone: string | null;
  industry: string | null;
  city: string | null;
  state?: string | null;
  country: string | null;
  primary_domain: string | null;
  blog_url?: string | null;
  founded_year?: number | null;
  organization_revenue_printed?: string | null;
  estimated_num_employees?: number | null;
  raw_address?: string | null;
  postal_code?: string | null;
  createdAt?: string;
};

type IndustryTone = {
  bg: string;
  text: string;
  ring: string;
};

type CompanyFilters = {
  industry: string;
  city: string;
  country: string;
  minEmployees: string;
  maxEmployees: string;
  minRevenue: string;
  maxRevenue: string;
};

const defaultFilters: CompanyFilters = {
  industry: "",
  city: "",
  country: "",
  minEmployees: "",
  maxEmployees: "",
  minRevenue: "",
  maxRevenue: "",
};

const formatLocation = (company: Company) =>
  [company.city, company.country].filter(Boolean).join(", ") ||
  "Unknown location";

const formatDateRange = (value?: string) => {
  if (!value) return "Unknown";
  const start = new Date(value);
  if (Number.isNaN(start.getTime())) return "Unknown";
  const end = new Date(start);
  end.setDate(start.getDate() + 2);

  const month = start.toLocaleString("en-US", { month: "long" });
  const startDay = start.getDate();
  const endDay = end.getDate();
  const year = end.getFullYear();

  return `${month} ${startDay}-${endDay}, ${year}`;
};

const normalizeWebsite = (url?: string | null) => {
  if (!url) return "";
  return /^https?:\/\//i.test(url) ? url : `https://${url}`;
};

const buildCompanyEmail = (company: Company) => {
  const domain =
    company.primary_domain || company.website_url?.replace(/^https?:\/\//i, "");
  if (!domain) return "";
  const sanitizedDomain = domain.replace(/\/.*$/, "");
  return `Ask@${sanitizedDomain}`;
};

const getIndustryTone = (industry?: string | null): IndustryTone => {
  const normalized = (industry || "").toLowerCase();

  if (normalized.includes("finance")) {
    return {
      bg: "bg-violet-100",
      text: "text-violet-700",
      ring: "ring-violet-200",
    };
  }

  if (normalized.includes("tech")) {
    return { bg: "bg-blue-100", text: "text-blue-700", ring: "ring-blue-200" };
  }

  if (normalized.includes("health")) {
    return { bg: "bg-cyan-100", text: "text-cyan-700", ring: "ring-cyan-200" };
  }

  if (normalized.includes("real estate")) {
    return {
      bg: "bg-amber-100",
      text: "text-amber-700",
      ring: "ring-amber-200",
    };
  }

  return { bg: "bg-slate-100", text: "text-slate-700", ring: "ring-slate-200" };
};

const CompanyCard = ({
  company,
  compact = false,
  onSelect,
}: {
  company: Company;
  compact?: boolean;
  onSelect: (company: Company) => void;
}) => {
  const website = normalizeWebsite(
    company.website_url || company.primary_domain,
  );
  const contactEmail = buildCompanyEmail(company);

  return (
    <button
      type="button"
      onClick={() => onSelect(company)}
      className="overflow-hidden rounded-2xl border border-slate-200 bg-white text-left shadow-[0_2px_10px_rgba(15,23,42,0.04)] transition hover:border-slate-300 hover:shadow-[0_6px_20px_rgba(15,23,42,0.08)]"
    >
      <div className="border-b border-slate-100 px-4 py-4">
        <div className="flex items-start gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-full bg-slate-100 ring-1 ring-slate-200">
            {company.logo_url ? (
              <img
                src={company.logo_url}
                alt={company.name || "Company"}
                className="h-full w-full object-cover"
              />
            ) : (
              <span className="text-sm font-semibold text-slate-600">
                {(company.name || "C").charAt(0).toUpperCase()}
              </span>
            )}
          </div>
          <div className="min-w-0">
            <span className="truncate text-sm font-semibold text-slate-900">
              {company.name || "Unnamed company"}
            </span>
            <p className="truncate text-sm text-slate-500">
              {formatLocation(company)}
            </p>
          </div>
        </div>
      </div>

      <div className={`space-y-3 px-4 py-4 ${compact ? "text-sm" : ""}`}>
        <div className="flex items-center gap-2 text-slate-700">
          <HiOutlineMail className="h-4 w-4 text-slate-500" />
          <span className="truncate">{contactEmail || "No public email"}</span>
        </div>
        <div className="flex items-center gap-2 text-slate-700">
          <HiOutlineOfficeBuilding className="h-4 w-4 text-slate-500" />
          <span className="truncate">
            {company.industry || "Industry unavailable"}
          </span>
        </div>
        <div className="flex items-center gap-2 text-slate-700">
          <FiPhone className="h-4 w-4 text-slate-500" />
          <span className="truncate">
            {company.phone || "No phone available"}
          </span>
        </div>

        <div className="flex items-center gap-2">
          {company.linkedin_url && (
            <a
              href={company.linkedin_url}
              target="_blank"
              rel="noopener noreferrer"
              onClick={(event) => event.stopPropagation()}
              className="flex h-7 w-7 items-center justify-center rounded bg-[#0A66C2] text-white"
            >
              <FiLinkedin className="h-4 w-4" />
            </a>
          )}
          {company.twitter_url && (
            <a
              href={company.twitter_url}
              target="_blank"
              rel="noopener noreferrer"
              onClick={(event) => event.stopPropagation()}
              className="flex h-7 w-7 items-center justify-center rounded-full bg-slate-900 text-white"
            >
              <FaXTwitter className="h-3.5 w-3.5" />
            </a>
          )}
        </div>

        <div className="pt-1">
          {website ? (
            <a
              href={website}
              target="_blank"
              rel="noopener noreferrer"
              onClick={(event) => event.stopPropagation()}
              className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-sm text-slate-700 hover:bg-slate-100"
            >
              <FiGlobe className="h-4 w-4 text-slate-500" />
              <span className="max-w-[180px] truncate">
                {company.primary_domain || company.website_url}
              </span>
              <FiExternalLink className="h-4 w-4 text-slate-500" />
            </a>
          ) : (
            <div className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-sm text-slate-500">
              <FiGlobe className="h-4 w-4" />
              No website
            </div>
          )}
        </div>
      </div>
    </button>
  );
};

export const Companies = () => {
  const pageSizeOptions = [20, 40, 60, 80, 100];
  const industryOptionsId = "company-industry-options";
  const navigate = useNavigate();
  const [companies, setCompanies] = useState<Company[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(false);
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [pageSize, setPageSize] = useState(20);
  const [selectedCompany, setSelectedCompany] = useState<CompanyDetails | null>(
    null,
  );
  const [filterOptions, setFilterOptions] = useState<{
    industries: string[];
    countries: string[];
  }>({ industries: [], countries: [] });
  const [showFilters, setShowFilters] = useState(false);
  const [appliedFilters, setAppliedFilters] =
    useState<CompanyFilters>(defaultFilters);
  const [draftFilters, setDraftFilters] = useState<CompanyFilters>(defaultFilters);

  const appliedFilterCount = useMemo(
    () =>
      Object.values(appliedFilters).filter((value) =>
        typeof value === "boolean" ? value : value.trim() !== "",
      ).length,
    [appliedFilters],
  );

  useEffect(() => {
    const fetchFilterOptions = async () => {
      try {
        const token = localStorage.getItem("token");
        if (!token) return;

        const response = await axios.get(
          `${import.meta.env.VITE_BASE_URL}/users/companies/filter-options`,
          {
            headers: { Authorization: `Bearer ${token}` },
          },
        );

        setFilterOptions({
          industries: response.data?.data?.industries || [],
          countries: response.data?.data?.countries || [],
        });
      } catch (error) {
        console.error("Error fetching company filter options:", error);
      }
    };

    fetchFilterOptions();
  }, []);

  useEffect(() => {
    const fetchCompanies = async () => {
      try {
        setLoading(true);
        const token = localStorage.getItem("token");
        if (!token) {
          navigate("/signin");
          return;
        }

        const response = await axios.get(
          `${import.meta.env.VITE_BASE_URL}/users/companies`,
          {
            params: {
              page,
              limit: pageSize,
              search,
              ...Object.fromEntries(
                Object.entries(appliedFilters).filter(([_, value]) =>
                  typeof value === "boolean" ? value : value.trim() !== "",
                ),
              ),
            },
            headers: { Authorization: `Bearer ${token}` },
          },
        );

        setCompanies(response.data?.data?.companies || []);
        setTotalPages(
          Math.max(1, Number(response.data?.data?.totalPages) || 1),
        );
        setTotal(Number(response.data?.data?.total) || 0);
      } catch (error: any) {
        console.error("Error fetching companies:", error);
        if (error?.response?.status === 401) {
          navigate("/signin");
        }
      } finally {
        setLoading(false);
      }
    };

    const timeoutId = window.setTimeout(fetchCompanies, 250);
    return () => window.clearTimeout(timeoutId);
  }, [appliedFilters, navigate, page, pageSize, search]);

  useEffect(() => {
    setPage(1);
  }, [search, viewMode, pageSize, appliedFilters]);

  const content = useMemo(() => {
    if (loading) {
      return (
        <div className="flex min-h-[50vh] items-center justify-center text-slate-500">
          Loading companies...
        </div>
      );
    }

    if (companies.length === 0) {
      return (
        <div className="flex min-h-[50vh] items-center justify-center rounded-3xl border border-dashed border-slate-200 bg-white text-slate-500">
          No companies found.
        </div>
      );
    }

    if (viewMode === "list") {
      return (
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-[0_2px_10px_rgba(15,23,42,0.04)]">
          <div className="overflow-x-auto">
            <table className="min-w-full border-collapse">
              <thead className="bg-slate-50">
                <tr className="text-left text-sm font-medium text-slate-700">
                  <th className="border-b border-r border-slate-200 px-5 py-4">
                    Name
                  </th>
                  <th className="border-b border-r border-slate-200 px-5 py-4">
                    Type
                  </th>
                  <th className="border-b border-r border-slate-200 px-5 py-4">
                    Location
                  </th>
                  <th className="border-b border-r border-slate-200 px-5 py-4">
                    Date
                  </th>
                  <th className="border-b border-r border-slate-200 px-5 py-4">
                    Socials
                  </th>
                  <th className="border-b border-slate-200 px-5 py-4 text-center">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody>
                {companies.map((company) => (
                  <tr
                    key={company.id}
                    className="cursor-pointer text-sm text-slate-800 transition hover:bg-slate-50"
                    onClick={() => setSelectedCompany(company)}
                  >
                    <td className="border-b border-r border-slate-100 px-5 py-5">
                      <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-full bg-slate-100 ring-1 ring-slate-200">
                          {company.logo_url ? (
                            <img
                              src={company.logo_url}
                              alt={company.name || "Company"}
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            <span className="text-sm font-semibold text-slate-600">
                              {(company.name || "C").charAt(0).toUpperCase()}
                            </span>
                          )}
                        </div>
                        <div className="min-w-0 font-medium text-slate-800">
                          <span className="truncate">
                            {company.name || "Unnamed company"}
                          </span>
                        </div>
                      </div>
                    </td>
                    <td className="border-b border-r border-slate-100 px-5 py-5">
                      <div className="flex items-center gap-3">
                        <div
                          className={`flex h-10 w-10 items-center justify-center rounded-xl ${
                            getIndustryTone(company.industry).bg
                          } ${getIndustryTone(company.industry).text} ring-1 ${
                            getIndustryTone(company.industry).ring
                          }`}
                        >
                          <HiOutlineOfficeBuilding className="h-5 w-5" />
                        </div>
                        <span>{company.industry || "General"}</span>
                      </div>
                    </td>
                    <td className="border-b border-r border-slate-100 px-5 py-5 text-slate-600">
                      {formatLocation(company)}
                    </td>
                    <td className="border-b border-r border-slate-100 px-5 py-5 text-slate-700">
                      {formatDateRange(company.createdAt)}
                    </td>
                    <td className="border-b border-r border-slate-100 px-5 py-5">
                      <div className="flex items-center gap-2">
                        {company.linkedin_url && (
                          <a
                            href={company.linkedin_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            onClick={(event) => event.stopPropagation()}
                            className="flex h-7 w-7 items-center justify-center rounded bg-[#0A66C2] text-white"
                          >
                            <FiLinkedin className="h-4 w-4" />
                          </a>
                        )}
                        {company.twitter_url && (
                          <a
                            href={company.twitter_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            onClick={(event) => event.stopPropagation()}
                            className="flex h-7 w-7 items-center justify-center rounded-full bg-slate-900 text-white"
                          >
                            <FaXTwitter className="h-3.5 w-3.5" />
                          </a>
                        )}
                      </div>
                    </td>
                    <td className="border-b border-slate-100 px-5 py-5">
                      <div className="flex justify-center gap-2">
                        {normalizeWebsite(
                          company.website_url || company.primary_domain,
                        ) ? (
                          <a
                            href={normalizeWebsite(
                              company.website_url || company.primary_domain,
                            )}
                            target="_blank"
                            rel="noopener noreferrer"
                            onClick={(event) => event.stopPropagation()}
                            className="rounded-xl border border-slate-200 bg-white p-2 text-slate-500 hover:bg-slate-50 hover:text-slate-700"
                            aria-label="Open company website"
                          >
                            <FiExternalLink className="h-5 w-5" />
                          </a>
                        ) : null}
                        <button
                          type="button"
                          className="rounded-xl border border-slate-200 bg-white p-2 text-slate-500 hover:bg-slate-50 hover:text-slate-700"
                          aria-label="Company actions"
                        >
                          <HiDotsVertical className="h-5 w-5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      );
    }

    return (
      <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-4">
        {companies.map((company) => (
          <CompanyCard
            key={company.id}
            company={company}
            onSelect={setSelectedCompany}
          />
        ))}
      </div>
    );
  }, [companies, loading, viewMode]);

  const activeFilterChips = [
    appliedFilters.industry && {
      key: "industry",
      label: `Industry: ${appliedFilters.industry}`,
    },
    appliedFilters.city && {
      key: "city",
      label: `City/State: ${appliedFilters.city}`,
    },
    appliedFilters.country && {
      key: "country",
      label: `Country: ${appliedFilters.country}`,
    },
    appliedFilters.minEmployees && {
      key: "minEmployees",
      label: `Min employees: ${appliedFilters.minEmployees}`,
    },
    appliedFilters.maxEmployees && {
      key: "maxEmployees",
      label: `Max employees: ${appliedFilters.maxEmployees}`,
    },
    appliedFilters.minRevenue && {
      key: "minRevenue",
      label: `Min revenue: ${appliedFilters.minRevenue}`,
    },
    appliedFilters.maxRevenue && {
      key: "maxRevenue",
      label: `Max revenue: ${appliedFilters.maxRevenue}`,
    },
  ].filter(Boolean) as Array<{ key: keyof CompanyFilters; label: string }>;

  return (
    <Layout>
      <div className="rounded-[28px] border border-slate-200 bg-[#f8fafc] p-5 shadow-[0_8px_32px_rgba(15,23,42,0.05)] md:p-6">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <h1 className="text-4xl font-semibold tracking-tight text-slate-900">
              Companies
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-3 md:justify-end">
            <div className="relative w-full md:w-80">
              <HiOutlineSearch className="pointer-events-none absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search companies..."
                className="w-full rounded-2xl border border-slate-200 bg-white py-3 pl-10 pr-4 text-sm text-slate-700 outline-none transition focus:border-slate-300 focus:ring-2 focus:ring-slate-200"
              />
            </div>

            <label className="flex items-center gap-2 rounded-2xl border border-slate-200 bg-white px-3 py-3 text-sm text-slate-600 shadow-sm">
              <span>Show</span>
              <select
                value={pageSize}
                onChange={(event) => setPageSize(Number(event.target.value))}
                className="bg-transparent font-medium text-slate-800 outline-none"
              >
                {pageSizeOptions.map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </select>
            </label>

            <button
              type="button"
              onClick={() => {
                setDraftFilters(appliedFilters);
                setShowFilters(true);
              }}
              className="relative inline-flex items-center gap-2 rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm font-medium text-slate-700 shadow-sm transition hover:bg-slate-50"
            >
              <HiOutlineFilter className="h-5 w-5 text-slate-500" />
              Filters
              {appliedFilterCount > 0 ? (
                <span className="inline-flex min-w-5 items-center justify-center rounded-full bg-slate-900 px-1.5 py-0.5 text-xs text-white">
                  {appliedFilterCount}
                </span>
              ) : null}
            </button>

            <div className="inline-flex rounded-2xl border border-slate-200 bg-white p-1 shadow-sm">
              <button
                type="button"
                onClick={() => setViewMode("grid")}
                className={`rounded-xl p-3 ${
                  viewMode === "grid"
                    ? "bg-slate-100 text-slate-900"
                    : "text-slate-500 hover:text-slate-700"
                }`}
                aria-label="Grid view"
              >
                <HiOutlineViewGrid className="h-5 w-5" />
              </button>
              <button
                type="button"
                onClick={() => setViewMode("list")}
                className={`rounded-xl p-3 ${
                  viewMode === "list"
                    ? "bg-slate-100 text-slate-900"
                    : "text-slate-500 hover:text-slate-700"
                }`}
                aria-label="List view"
              >
                <HiOutlineViewList className="h-5 w-5" />
              </button>
            </div>
          </div>
        </div>

        {activeFilterChips.length > 0 && (
          <div className="mt-4 flex flex-wrap items-center gap-2">
            {activeFilterChips.map((chip) => (
              <span
                key={chip.key}
                className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white pl-3 pr-1 py-1 text-xs font-medium text-slate-600"
              >
                <span>{chip.label}</span>
                <button
                  type="button"
                  onClick={() => {
                    const clearedValue =
                      typeof appliedFilters[chip.key] === "boolean" ? false : "";

                    setAppliedFilters((current) => ({
                      ...current,
                      [chip.key]: clearedValue,
                    }));
                    setDraftFilters((current) => ({
                      ...current,
                      [chip.key]: clearedValue,
                    }));
                  }}
                  className="inline-flex h-5 w-5 items-center justify-center rounded-full text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
                  aria-label={`Remove ${chip.label}`}
                >
                  <HiX className="h-3.5 w-3.5" />
                </button>
              </span>
            ))}
            <button
              type="button"
              onClick={() => {
                setAppliedFilters(defaultFilters);
                setDraftFilters(defaultFilters);
              }}
              className="rounded-full border border-slate-200 bg-white px-3 py-1 text-xs font-medium text-slate-700 transition hover:bg-slate-50"
            >
              Clear all
            </button>
          </div>
        )}

        <div className="mt-6">{content}</div>

        {!loading && total > 0 && (
          <div className="mt-6 flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white px-4 py-4 md:flex-row md:items-center md:justify-between">
            <p className="text-sm text-slate-500">
              Showing{" "}
              <span className="font-medium text-slate-700">
                {(page - 1) * pageSize + 1}-{Math.min(page * pageSize, total)}
              </span>{" "}
              of <span className="font-medium text-slate-700">{total}</span>{" "}
              companies
            </p>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setPage((current) => Math.max(1, current - 1))}
                disabled={page === 1}
                className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
              >
                Previous
              </button>
              <div className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-2 text-sm text-slate-600">
                Page{" "}
                <span className="font-semibold text-slate-800">{page}</span> of{" "}
                <span className="font-semibold text-slate-800">
                  {totalPages}
                </span>
              </div>
              <button
                type="button"
                onClick={() =>
                  setPage((current) => Math.min(totalPages, current + 1))
                }
                disabled={page >= totalPages}
                className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
              >
                Next
              </button>
            </div>
          </div>
        )}
      </div>
      <CompanyDetailsSidebar
        company={selectedCompany}
        onClose={() => setSelectedCompany(null)}
      />
      {showFilters && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/40 p-0 sm:items-center sm:px-4 sm:py-6">
          <div className="flex h-[92vh] w-full flex-col overflow-hidden rounded-t-[28px] border border-slate-200 bg-white shadow-2xl sm:h-auto sm:max-h-[90vh] sm:max-w-3xl sm:rounded-3xl">
            <div className="sticky top-0 z-10 flex items-start justify-between border-b border-slate-200 bg-white px-4 py-4 sm:px-6 sm:py-5">
              <div>
                <h2 className="text-lg font-semibold text-slate-900 sm:text-xl">
                  Filter companies
                </h2>
                <p className="mt-1 max-w-xl text-sm text-slate-500">
                  Filter by industry, geography, company size, and revenue.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowFilters(false)}
                className="ml-4 shrink-0 rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-600 transition hover:bg-slate-50"
              >
                Close
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-4 py-4 sm:px-6 sm:py-6">
              <div className="grid gap-6 md:grid-cols-2">
                <div className="space-y-4">
                  <div>
                    <label className="mb-2 block text-sm font-medium text-slate-700">
                      Industry
                    </label>
                    <input
                      type="text"
                      list={industryOptionsId}
                      value={draftFilters.industry}
                      onChange={(event) =>
                        setDraftFilters((current) => ({
                          ...current,
                          industry: event.target.value,
                        }))
                      }
                      placeholder="All industries"
                      className="w-full rounded-2xl border border-slate-200 px-4 py-3 text-sm text-slate-700 outline-none focus:border-slate-300 focus:ring-2 focus:ring-slate-200"
                    />
                    <datalist id={industryOptionsId}>
                      {filterOptions.industries.map((industry) => (
                        <option key={industry} value={industry}>
                          {industry}
                        </option>
                      ))}
                    </datalist>
                  </div>
                  <div>
                    <label className="mb-2 block text-sm font-medium text-slate-700">
                      City or state
                    </label>
                    <input
                      type="text"
                      value={draftFilters.city}
                      onChange={(event) =>
                        setDraftFilters((current) => ({
                          ...current,
                          city: event.target.value,
                        }))
                      }
                      placeholder="Search city or state"
                      className="w-full rounded-2xl border border-slate-200 px-4 py-3 text-sm text-slate-700 outline-none focus:border-slate-300 focus:ring-2 focus:ring-slate-200"
                    />
                  </div>
                  <div>
                    <label className="mb-2 block text-sm font-medium text-slate-700">
                      Country
                    </label>
                    <select
                      value={draftFilters.country}
                      onChange={(event) =>
                        setDraftFilters((current) => ({
                          ...current,
                          country: event.target.value,
                        }))
                      }
                      className="w-full rounded-2xl border border-slate-200 px-4 py-3 text-sm text-slate-700 outline-none focus:border-slate-300 focus:ring-2 focus:ring-slate-200"
                    >
                      <option value="">All countries</option>
                      {filterOptions.countries.map((country) => (
                        <option key={country} value={country}>
                          {country}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="space-y-4">
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label className="mb-2 block text-sm font-medium text-slate-700">
                        Min employees
                      </label>
                      <input
                        type="number"
                        min="0"
                        value={draftFilters.minEmployees}
                        onChange={(event) =>
                          setDraftFilters((current) => ({
                            ...current,
                            minEmployees: event.target.value,
                          }))
                        }
                        placeholder="0"
                        className="w-full rounded-2xl border border-slate-200 px-4 py-3 text-sm text-slate-700 outline-none focus:border-slate-300 focus:ring-2 focus:ring-slate-200"
                      />
                    </div>
                    <div>
                      <label className="mb-2 block text-sm font-medium text-slate-700">
                        Max employees
                      </label>
                      <input
                        type="number"
                        min="0"
                        value={draftFilters.maxEmployees}
                        onChange={(event) =>
                          setDraftFilters((current) => ({
                            ...current,
                            maxEmployees: event.target.value,
                          }))
                        }
                        placeholder="10000"
                        className="w-full rounded-2xl border border-slate-200 px-4 py-3 text-sm text-slate-700 outline-none focus:border-slate-300 focus:ring-2 focus:ring-slate-200"
                      />
                    </div>
                  </div>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label className="mb-2 block text-sm font-medium text-slate-700">
                        $ Min. revenue
                      </label>
                      <input
                        type="number"
                        min="0"
                        value={draftFilters.minRevenue}
                        onChange={(event) =>
                          setDraftFilters((current) => ({
                            ...current,
                            minRevenue: event.target.value,
                          }))
                        }
                        placeholder="0"
                        className="w-full rounded-2xl border border-slate-200 px-4 py-3 text-sm text-slate-700 outline-none focus:border-slate-300 focus:ring-2 focus:ring-slate-200"
                      />
                    </div>
                    <div>
                      <label className="mb-2 block text-sm font-medium text-slate-700">
                        $ Max. revenue
                      </label>
                      <input
                        type="number"
                        min="0"
                        value={draftFilters.maxRevenue}
                        onChange={(event) =>
                          setDraftFilters((current) => ({
                            ...current,
                            maxRevenue: event.target.value,
                          }))
                        }
                        placeholder="100000000"
                        className="w-full rounded-2xl border border-slate-200 px-4 py-3 text-sm text-slate-700 outline-none focus:border-slate-300 focus:ring-2 focus:ring-slate-200"
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="sticky bottom-0 flex flex-col gap-3 border-t border-slate-200 bg-white px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6 sm:py-5">
              <button
                type="button"
                onClick={() => setDraftFilters(defaultFilters)}
                className="order-2 rounded-2xl border border-slate-200 px-4 py-3 text-sm font-medium text-slate-700 transition hover:bg-slate-50 sm:order-1"
              >
                Reset filters
              </button>
              <div className="order-1 flex flex-col gap-3 sm:order-2 sm:flex-row sm:items-center">
                <button
                  type="button"
                  onClick={() => setShowFilters(false)}
                  className="w-full rounded-2xl border border-slate-200 px-4 py-3 text-sm font-medium text-slate-700 transition hover:bg-slate-50 sm:w-auto"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setAppliedFilters(draftFilters);
                    setShowFilters(false);
                  }}
                  className="w-full rounded-2xl bg-slate-900 px-5 py-3 text-sm font-medium text-white transition hover:bg-slate-800 sm:w-auto"
                >
                  Apply filters
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </Layout>
  );
};
