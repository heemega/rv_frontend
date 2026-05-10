import { useEffect, useState } from "react";
import { Button } from "./components/ui-old/button";
import { Card, CardContent, CardHeader, CardTitle } from "./components/ui-old/card";
import { Badge } from "./components/ui-old/badge";
import { Input } from "./components/ui-old/input";
import { Label } from "./components/ui-old/label";
import { Progress } from "./components/ui-old/progress";
import { Checkbox } from "./components/ui-old/checkbox";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "./components/ui-old/select";
import {FiDownload, FiExternalLink, FiLinkedin, FiPhone, FiSearch, FiCpu} from "react-icons/fi";
import Layout from "../../components/Layout";
// import { Divider } from "../../components/reusables/Dividers.tsx";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import {maskFullName} from "../../utils/mask.ts";

/** Domain constants (customer-specific) */
//const INDUSTRIES = ["Asset Management"];
const COUNTRIES = ["Finland", "Denmark", "Sweden", "Norway"];

const SEGMENT_OPTIONS = [
  "Asset Management",
  "Wealth Management",
  "Pension funds",
  "Insurance",
  "Independent Financial Advisor",
  "Financial Advisor",
  "Financial Planning",
  "Investment Advisory",
  "Investment Banking",
  "Private Banking",
  "Financial Consultant",
  "Robo-Advisors",
  "Family Office",
  "Foundations",
  "Church",
  "Mutual Funds",
  "Hedge Funds",
  "Private Equity",

  "Commercial Banking",
  "Retail Banking",
  "Corporate Banking",
  "Online Banking",
  "Central Banking",
  "Microfinance Institutions",
  "Health Insurance",
  "Property and Casualty Insurance",
  "Auto Insurance",
  "Travel Insurance",
  "Insurance Brokerage",
  "Actuarial Services",
  "Venture Capital",
  "Portfolio Management",
  "Stock Exchanges",
  "Brokerage Firms",
  "Securities Trading",
  "Derivatives Trading",
  "Bond Markets",
  "Commodities Trading",
  "Market Making",
  "Clearing and Settlement Services",
  "Digital Payments",
  "Neobanks",
  "Blockchain and Cryptocurrency",
  "Peer-to-Peer Lending",
  "Crowdfunding Platforms",
  "Buy Now Pay Later (BNPL)",
  "RegTech",
  "InsurTech",
  "Consumer Lending",
  "Commercial Lending",
  "Mortgage Banking",
  "Credit Unions",
  "Credit Card Services",
  "Leasing and Hire Purchase",
  "Factoring and Invoice Financing",
  "Accounting Services",
  "Auditing and Assurance",
  "Tax Consultancy",
  "Bookkeeping",
  "Payroll Management",
  "Financial Analytics",
  "Sovereign Wealth Funds",
  "Treasury Management",
  "Government Financial Services",
  "Development Finance Institutions",
];

//  "Asset Manager",
//   "Wealth Manager",
// "Islamic Banking",
// "Life Insurance",
//   "Reinsurance",
//   "CFP (Certified Financial Planner)",

const TAGS_OPTIONS = ["ETF", "Fixed Income", "Equities"];

const ALLOCATION_FOCUS_OPTIONS = ["Fixed Income", "ETF","Equities", "Alternatives", "Multi-asset", "Digital assets", "None identified"];

const LEAD_TITLES = [
  "Portfolio Manager",
  "Fund manager",
  "CIO",
  "Manager selection",
  "Analyst",
];

function AISearch({ text = "Identifying allocation focus…" }: { text?: string }) {
  return (
    <span className="inline-flex items-center text-slate-500">
      <FiSearch className="w-4 h-4 mr-2 text-slate-400" aria-hidden="true" />
      <FiCpu className="w-3 h-3 mr-2 text-slate-400 animate-pulse" aria-hidden="true" />
      <span className="text-xs text-slate-400 bg-slate-100 px-1 rounded mr-2">AI</span>
      <span>{text}</span>
    </span>
  );
}

type LockState = "all" | "locked" | "unlocked";

const DEFAULT_PER_PAGE = 25;

type Lead = {
  id: string;
  externalId?: string | null;
  name: string;
  firstName?: string | null;
  lastName?: string | null;
  title: string;
  leadCity?: string | null;
  leadCountry?: string | null;
  company: string;
  country: string;
  email: string;
  phone: string;
  aum?: string | null;
  aumJson?: {
    value: string | number | null;
    currency: string | null;
    as_of: string | null;
    page_url: string | null;
  } | null;
  companySize?: string | null;
  companySegment?: string | null;
  industry?: string | null;
  segments?: string[] | null;
  industries?: string[] | null;
  keywords: string[];
  consumed?: boolean;
  city?: string | null;
  state?: string | null;
  linkedinUrl?: string | null;
  websiteUrl?: string | null;
  individualSegments?: any;
};

type Filters = {
  query: string;
  aum: string;
  size: string;
  countries: string[]; // multi-select
  industry: string; // fixed to Asset Management
  sortBy: string;
  segments: string[]; // multi-select
  allocationFocus: string[]; // multi-select
  tags: string[]; // multi-select
  titles: string[]; // multi-select
  keywords: string; // comma-separated
  lockState: LockState;
};

type LeadPagination = {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
};

const createInitialFilters = (): Filters => ({
  query: "",
  aum: "Any",
  size: "Any",
  countries: [],
  industry: "Asset Management",
  sortBy: "relevance",
  segments: [],
  allocationFocus: [],
  tags: [],
  titles: [],
  keywords: "",
  lockState: "all",
});

/** Helpers */
const maskEmail = (email: string) => {
  const [user, domain] = email.split("@");
  if (!domain) return "****";
  return `${user.slice(0, 1)}***@${domain}`;
};
const maskPhone = (phone: string) => {
  if (!phone) return "";
  const head = phone.slice(0, 1);
  const tail = phone.replace(/\s/g, "").slice(-4);
  return `${head}••••${tail}`;
};

const formatMonthYear = (date: Date) =>
  date.toLocaleString("default", { month: "short", year: "numeric" });

/** UI pieces */
function QuotaMeter({ used, limit }: { used: number; limit: number }) {
  const remaining = Math.max(0, limit - used);
  const pct = Math.round((used / limit) * 100);
  return (
    <Card>
      <CardContent className="p-4 flex items-center">
        <div className="flex-1">
          <div className="flex justify-between text-sm font-medium">
            <span>{formatMonthYear(new Date())} quota</span>
            <span>{remaining} remaining</span>
          </div>
          <Progress value={pct} className="mt-2" />
          <div className="text-xs text-muted-foreground mt-1">
            Used {used} of {limit} leads
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

function FiltersPanel({
  filters,
  setFilters,
  onApply,
}: {
  filters: Filters;
  setFilters: (f: Filters) => void;
  onApply: () => void;
}) {
  const toggleArray = (arr: string[], value: string) =>
    arr.includes(value) ? arr.filter((v) => v !== value) : [...arr, value];
  const [open, setOpen] = useState<{ [key: string]: boolean }>({
    segments: true,
    titles: false,
    countries: false,
    allocationFocus: false,
    tags: false,
    state: false,
  });

  const selectedSegments = SEGMENT_OPTIONS.filter((seg) =>
    filters.segments.includes(seg)
  );

  const unselectedSegments = SEGMENT_OPTIONS.filter(
    (seg) => !filters.segments.includes(seg)
  );

  const orderedSegments = [...selectedSegments, ...unselectedSegments];

  const Section = ({
    id,
    title,
    children,
  }: {
    id: string;
    title: string;
    children: any;
  }) => (
    <div className="rounded-xl border border-slate-200 overflow-hidden bg-white">
      <button
        type="button"
        className="w-full text-left px-4 py-2 bg-gradient-to-r from-blue-50 to-teal-50 hover:from-blue-100/70 hover:to-teal-100/70 transition-colors flex items-center justify-between"
        onClick={() => setOpen((p) => ({ ...p, [id]: !p[id] }))}
      >
        <span className="text-sm font-semibold text-slate-700">{title}</span>
        <span className="text-xs text-slate-500">
          {open[id] ? "Hide" : "Show"}
        </span>
      </button>
      {open[id] && <div className="px-4">{children}</div>}
    </div>
  );

  return (
    <Card className="lg:sticky lg:top-0">
      <CardHeader>
        <CardTitle className="text-xl py-1">Filters</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3 pr-0 overflow-visible">
        <Section id="titles" title="Lead Titles (multi-select)">
          <div className="grid grid-cols-1 max-h-36 overflow-auto border rounded-lg p-2 gap-1 bg-white">
            {LEAD_TITLES.map((t) => (
              <label key={t} className="flex items-center gap-2 text-sm">
                <Checkbox
                  checked={filters.titles.includes(t)}
                  onCheckedChange={() =>
                    setFilters({
                      ...filters,
                      titles: toggleArray(filters.titles, t),
                    })
                  }
                />
                <span>{t}</span>
              </label>
            ))}
          </div>
        </Section>

        <Section id="allocationFocus" title="Lead specialty (multi-select)">
          <div className="grid grid-cols-1 max-h-40 overflow-auto border rounded-lg p-2 gap-1 bg-white">
            {ALLOCATION_FOCUS_OPTIONS.map((focus) => (
              <label key={focus} className="flex items-center gap-2 text-sm">
                <Checkbox
                  checked={filters.allocationFocus.includes(focus)}
                  onCheckedChange={() =>
                    setFilters({
                      ...filters,
                      allocationFocus: toggleArray(filters.allocationFocus, focus),
                    })
                  }
                />
                <span>{focus}</span>
              </label>
            ))}
          </div>
        </Section>

        <Section id="countries" title="Countries (multi-select)">
          <div className="grid grid-cols-1 max-h-36 overflow-auto border rounded-lg p-2 gap-1 bg-white">
            {COUNTRIES.map((t) => (
              <label key={t} className="flex items-center gap-2 text-sm">
                <Checkbox
                  checked={filters.countries.includes(t)}
                  onCheckedChange={() =>
                    setFilters({
                      ...filters,
                      countries: toggleArray(filters.countries, t),
                    })
                  }
                />
                <span>{t}</span>
              </label>
            ))}
          </div>
        </Section>

        <div hidden={true}>
          <Label>Sort by</Label>
          <Select
            value={filters.sortBy}
            onValueChange={(v: any) => setFilters({ ...filters, sortBy: v })}
          >
            <SelectTrigger>
              <SelectValue placeholder="Relevance" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem
                value="relevance"
                onSelect={(v: any) => setFilters({ ...filters, sortBy: v })}
              >
                Relevance
              </SelectItem>
              <SelectItem
                value="aum_desc"
                onSelect={(v: any) => setFilters({ ...filters, sortBy: v })}
              >
                AuM (high→low)
              </SelectItem>
              <SelectItem
                value="size_desc"
                onSelect={(v: any) => setFilters({ ...filters, sortBy: v })}
              >
                Company size (big→small)
              </SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2" hidden={true}>
          <Label htmlFor="kw">Keywords (comma-separated)</Label>
          <Input
            id="kw"
            value={filters.keywords}
            onChange={(e: any) =>
              setFilters({ ...filters, keywords: e.target.value })
            }
          />
        </div>



        <Section id="segments" title="Company segments (multi-select)">
          <div className="grid grid-cols-1 max-h-40 overflow-auto border rounded-lg p-2 gap-1 bg-white">
            {orderedSegments.map((seg) => (
              <label key={seg} className="flex items-center gap-2 text-sm">
                <Checkbox
                  checked={filters.segments.includes(seg)}
                  onCheckedChange={() =>
                    setFilters({
                      ...filters,
                      segments: toggleArray(filters.segments, seg),
                    })
                  }
                />
                <span>{seg}</span>
              </label>
            ))}
          </div>
        </Section>

        <Section id="tags" title="Company Tags (multi-select)">
          <div className="grid grid-cols-1 max-h-40 overflow-auto border rounded-lg p-2 gap-1 bg-white">
            {TAGS_OPTIONS.map((tag) => (
              <label key={tag} className="flex items-center gap-2 text-sm">
                <Checkbox
                  checked={filters.tags.includes(tag)}
                  onCheckedChange={() =>
                    setFilters({
                      ...filters,
                      tags: toggleArray(filters.tags, tag),
                    })
                  }
                />
                <span>{tag}</span>
              </label>
            ))}
          </div>
        </Section>

        <Section id="state" title="Lead state">
          <div className="grid grid-cols-1 border rounded-lg p-2 gap-1 bg-white">
            <label className="flex items-center gap-2 text-sm">
              <Checkbox
                checked={filters.lockState === "locked"}
                onCheckedChange={(v) =>
                  setFilters({
                    ...filters,
                    lockState: v === true ? "locked" : "all",
                  })
                }
              />
              <span>Locked deals only</span>
            </label>
            <label className="flex items-center gap-2 text-sm">
              <Checkbox
                checked={filters.lockState === "unlocked"}
                onCheckedChange={(v) =>
                  setFilters({
                    ...filters,
                    lockState: v === true ? "unlocked" : "all",
                  })
                }
              />
              <span>Unlocked deals only</span>
            </label>
          </div>
        </Section>


        <Button
          className="w-full bg-gradient-to-r from-blue-500 to-teal-400 text-white hover:from-blue-600 hover:to-teal-500"
          onClick={onApply}
        >
          Apply filters
        </Button>
      </CardContent>
    </Card>
  );
}

function LeadsTable({
  leads,
  pagination,
  loading,
  error,
  page,
  onPageChange,
  checked,
  onToggle,
  onTogglePage,
  onToggleAllTop,
  remaining,
  onAddToShortlist,
  maskPII = false,
}: {
  leads: Lead[];
  pagination: LeadPagination;
  loading: boolean;
  error?: string | null;
  page: number;
  onPageChange: (p: number) => void;
  checked: Set<string>;
  onToggle: (id: string) => void;
  onTogglePage: (ids: string[]) => void;
  onToggleAllTop: (n: number) => void;
  remaining: number;
  onAddToShortlist: () => void;
  maskPII: boolean;
}) {
  const [openAumId, setOpenAumId] = useState<string | null>(null); // <-- Added

  const pageItems = leads;
  // const pageSize = pagination?.limit ?? 25;
  const totalPages = Math.max(1, pagination?.totalPages ?? 1);
  const totalCount = pagination?.total ?? leads.length;

  const handleTogglePage = () => {
    if (!pageItems.length) {
      return;
    }
    const ids = pageItems
      .map((lead) => lead.id)
      .filter((id): id is string => Boolean(id));
    if (ids.length) {
      onTogglePage(ids);
    }
  };

  const handlePrev = () => onPageChange(Math.max(0, page - 1));
  const handleNext = () => onPageChange(Math.min(totalPages - 1, page + 1));

  return (
    <Card>
      <CardHeader className="pb-2 flex flex-row items-center justify-between">
        <CardTitle className="text-xl py-1">
          Results{" "}
          <Badge variant="secondary" className="ml-2">
            {totalCount.toLocaleString()}
          </Badge>
        </CardTitle>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            onClick={handleTogglePage}
            disabled={loading || pageItems.length === 0}
          >
            Select page ({pageItems.length})
          </Button>
          <Button
            hidden={true}
            variant="outline"
            onClick={() =>
              onToggleAllTop(Math.min(remaining, pageItems.length))
            }
            disabled={loading || remaining <= 0 || pageItems.length === 0}
          >
            Select top up to {Math.min(remaining, pageItems.length)}
          </Button>
          <Button
            onClick={onAddToShortlist}
            disabled={loading || checked.size === 0}
            className="bg-gradient-to-r from-blue-500 to-teal-400 text-white hover:from-blue-600 hover:to-teal-500"
          >
            Add to shortlist ({checked.size})
          </Button>
        </div>
      </CardHeader>
      <CardContent className="p-0">
        <div className="overflow-auto max-h-[70vh] relative">
          <table className="w-full text-sm">
            <thead className="sticky top-0 bg-white z-50 border-b shadow-lg">
            <tr className="text-left">
              <th className="p-2 w-10 bg-white sticky top-0"></th>
              <th className="p-2 bg-white sticky top-0">Contact</th>
              <th className="p-2 bg-white sticky top-0">Title</th>
              <th className="p-2 bg-white sticky top-0">Email</th>
              <th className="p-2 bg-white sticky top-0">Phone</th>
              <th className="p-2 bg-white sticky top-0">LinkedIn</th>
              <th className="p-2 bg-white sticky top-0">Lead specialty (AI)</th>
              <th className="p-2 bg-white sticky top-0">Lead location</th>
              <th className="p-2 bg-white sticky top-0">Company</th>
              <th className="p-2 bg-white sticky top-0">Location</th>
              <th className="p-2 bg-white sticky top-0">AuM(est.)</th>
              <th className="p-2 bg-white sticky top-0">Size</th>
              <th className="p-2 bg-white sticky top-0">Company Segments (AI)</th>
            </tr>
            </thead>
            <tbody className="text-left text-slate-700">
              {loading ? (
                <tr>
                  <td
                    colSpan={13}
                    className="text-center text-sm text-slate-500 p-6"
                  >
                    Loading leads...
                  </td>
                </tr>
              ) : error ? (
                <tr>
                  <td
                    colSpan={10}
                    className="text-center text-sm text-red-600 p-6"
                  >
                    {error}
                  </td>
                </tr>
              ) : pageItems.length ? (
                pageItems.map((lead, idx) => (
                  <tr
                    key={lead.id}
                    className={`border-b hover:bg-teal-50 ${
                      idx % 2 === 0 ? "bg-slate-50/40" : "bg-white"
                    }`}
                  >
                    <td className="p-2 align-top">
                      <Checkbox
                        checked={checked.has(lead.id)}
                        onCheckedChange={() => onToggle(lead.id)}
                      />
                    </td>
                    <td className="p-2 align-top">
                      <div className="font-medium">
                        {maskPII ? maskFullName(lead.name) : lead.name}
                      </div>
                      {lead.consumed ? (
                        <Badge variant="outline" className="mt-1">
                          Unlocked previously
                        </Badge>
                      ) : null}
                      {lead.segments && lead.segments.length ? (
                        <div className="mt-1 text-xs text-slate-500 truncate">
                          Segments: {lead.segments.join(", ")}
                        </div>
                      ) : null}
                    </td>
                    <td className="p-2 align-top">{lead.title}</td>
                    <td className="p-2 align-top font-mono text-xs">
                      {maskEmail(lead.email)}
                    </td>
                    <td className="p-2 align-top">
                      <div className="relative group inline-flex items-center">
                        <button
                          type="button"
                          className="p-1 rounded hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-primary/50"
                          title={maskPhone(lead.phone)}
                          aria-label="Show masked phone"
                        >
                          <FiPhone className="inline w-5 h-5 text-blue-500 hover:text-teal-400" />
                        </button>

                        <span className="pointer-events-none absolute top-full left-1/2 -translate-x-1/2 mt-1 whitespace-nowrap rounded bg-black px-2 py-1 text-[10px] font-medium text-white opacity-0 transition-opacity group-hover:opacity-100 group-focus-within:opacity-100">
                          {maskPhone(lead.phone)}
                        </span>
                      </div>
                    </td>
                    <td className="p-2 align-top">
                      {lead.linkedinUrl ? (
                        <a
                          href={lead.linkedinUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          title="LinkedIn"
                        >
                          <FiLinkedin className="inline w-5 h-5 text-blue-500 hover:text-teal-400" />
                        </a>
                      ) : (
                        "—"
                      )}
                    </td>

                    <td className="p-2 align-top">
                      {(() => {
                        const segs = Array.isArray(lead.individualSegments)
                          ? lead.individualSegments
                          : Array.isArray(lead.individualSegments?.asset_allocation_focus)
                            ? lead.individualSegments.asset_allocation_focus
                            : null;

                        const notes =
                          typeof lead.individualSegments === "object" && lead.individualSegments
                            ? (lead.individualSegments.notes as string | undefined)
                            : undefined;

                        const displayText = segs
                          ? segs.length > 0
                            ? segs.join(", ")
                            : "None identified"
                          : <AISearch/>;

                        return (
                          <div className="max-w-[18rem] text-sm text-slate-700">
                            {notes ? (
                              <div className="relative inline-flex items-center gap-2 group">
                                <span className="truncate block max-w-[14rem]">{displayText}</span>

                                <div className="w-4 h-4 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center cursor-help text-xs font-bold hover:bg-blue-200 shrink-0">
                                  i
                                </div>

                                <div
                                  className="absolute left-0 top-full mt-2 w-80 p-3 rounded-lg shadow-xl border opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 z-50"
                                  style={{
                                    backgroundColor: "#ffffff",
                                    color: "#1f2937",
                                    border: "2px solid #e5e7eb",
                                    fontSize: "12px",
                                    lineHeight: "1.4",
                                  }}
                                >
                                  {notes}
                                  {displayText && typeof displayText === 'string' && (
                                    <>
                                      <br />
                                      <span>specialties: {displayText}</span>
                                    </>
                                  )}

                                </div>
                              </div>
                            ) : (
                              <span className="truncate block">{displayText}</span>
                            )}
                          </div>
                        );
                      })()}
                    </td>

                    <td className="p-2 align-top">
                      {lead.leadCity?.trim()
                        ? [lead.leadCity, lead.leadCountry].filter(Boolean).join(", ")
                        : lead.leadCountry || "—"}
                    </td>



                    <td className="p-2 align-top">
                      {lead.company}
                      {lead.websiteUrl && (
                        <a
                          href={lead.websiteUrl.startsWith('http') ? lead.websiteUrl : `https://${lead.websiteUrl}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="ml-1 text-slate-400 hover:text-slate-600 transition-colors inline-block"
                          title="Visit company website"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <FiExternalLink className="h-3 w-3" />
                        </a>
                      )}

                    </td>
                    <td className="p-2 align-top">
                      {lead.city?.trim()
                        ? [lead.city, lead.country].filter(Boolean).join(", ")
                        : lead.country || "—"}
                    </td>
                    <td className="p-2 align-top">
                      {lead.aumJson?.value != null && lead.aumJson?.currency ? (
                        <div
                          className="relative inline-flex"
                          onBlur={(e) => {
                            if (!e.currentTarget.contains(e.relatedTarget))
                              setOpenAumId(null);
                          }}
                        >
                          <button
                            type="button"
                            className="font-medium underline-offset-2 hover:underline focus:outline-none focus:ring-2 focus:ring-primary/50"
                            aria-haspopup="dialog"
                            aria-expanded={openAumId === lead.id}
                            onClick={() =>
                              setOpenAumId(
                                openAumId === lead.id ? null : lead.id
                              )
                            }
                          >
                            {String(lead.aumJson.value)} {lead.aumJson.currency}
                          </button>
                          {openAumId === lead.id && (
                            <div
                              className="absolute z-10 top-full left-0 mt-1 max-w-xs whitespace-normal rounded-md bg-black px-3 py-2 text-[11px] leading-snug text-white shadow-lg"
                              role="dialog"
                            >
                              <div>
                                {lead.aumJson?.as_of
                                  ? `As of ${lead.aumJson.as_of}`
                                  : "Date unknown"}
                              </div>
                              {lead.aumJson?.page_url && (
                                <div className="mt-1">
                                  <a
                                    href={lead.aumJson.page_url}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="underline text-teal-600 hover:text-teal-500"
                                  >
                                    Source:{" "}
                                  </a>
                                </div>
                              )}
                              <button
                                type="button"
                                className="mt-2 text-gray-300 hover:text-white underline"
                                onClick={() => setOpenAumId(null)}
                              >
                                Close
                              </button>
                            </div>
                          )}
                        </div>
                      ) : (
                        "—"
                      )}
                    </td>
                    <td className="p-2 align-top">{lead.companySize ?? "—"}</td>
                    <td className="p-2 align-top">
                      {Array.isArray(lead.segments) && lead.segments.length
                        ? lead.segments.join(", ")
                        : Array.isArray(lead.companySegment) &&
                          lead.companySegment.length
                        ? lead.companySegment.join(", ")
                        : lead.companySegment || "—"}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td
                    colSpan={10}
                    className="text-center text-sm text-muted-foreground p-6"
                  >
                    No leads match your filters yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        <div className="flex items-center justify-between p-2">
          <div className="text-xs text-slate-500">
            Page {Math.min(page + 1, totalPages)} of {totalPages}
          </div>
          <div className="space-x-2">
            <Button
              variant="outline"
              onClick={handlePrev}
              disabled={loading || page === 0}
            >
              Prev
            </Button>
            <Button
              variant="outline"
              onClick={handleNext}
              disabled={
                loading || pageItems.length === 0 || page >= totalPages - 1
              }
            >
              Next
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

function Shortlist({
  items,
  onRemove,
  onClear,
  onExport,
  onExpand,
  remaining,
  compact = false,
}: {
  items: Lead[];
  onRemove?: (id: string) => void;
  onClear?: () => void;
  onExport?: () => void;
  onExpand: (() => void) | null;
  remaining?: number;
  compact?: boolean;
}) {
  return (
    <Card>
      <CardHeader className="pb-2 flex flex-row items-center justify-between">
        <div className="flex items-center gap-2">
          <CardTitle className="text-sm py-1">Shortlist</CardTitle>
          {compact && onExpand && (
            <button
              className="bg-gradient-to-r py-1 px-2 from-blue-500 to-teal-400 text-white text-xs font-bold hover:from-blue-600 hover:to-teal-500 rounded-lg"
              onClick={onExpand}
            >
              View all
            </button>
          )}
          <Badge variant="secondary">{items.length}</Badge>
        </div>
      </CardHeader>
      {compact ? null : (
        <CardContent className="space-y-3">
          <div className="max-h-64 overflow-auto rounded-2xl border bg-white">
            {items.length === 0 ? (
              <div className="text-sm text-slate-500 p-4">
                No items yet. Use the checkboxes in results to add leads here.
              </div>
            ) : (
              <ul>
                {items.map((l) => (
                  <li
                    key={l.id}
                    className="flex items-center justify-between p-2 border-b"
                  >
                    <div className="truncate">
                      <div className="font-medium truncate">
                        {l.name} — {l.title}
                      </div>
                      <div className="text-xs text-slate-500 truncate">
                        {l.company} · {l.country}
                      </div>
                      {l.segments && l.segments.length ? (
                        <div className="text-xs text-slate-500 truncate">
                          Segments: {l.segments.join(", ")}
                        </div>
                      ) : null}
                    </div>
                    {onRemove && (
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => onRemove(l.id)}
                      >
                        Remove
                      </Button>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </div>
          <div className="flex items-center justify-between">
            {onClear && (
              <Button
                variant="outline"
                onClick={onClear}
                disabled={items.length === 0}
              >
                Clear
              </Button>
            )}
            {onExport && typeof remaining === "number" && (
              <Button
                onClick={onExport}
                disabled={items.length === 0 || items.length > (remaining ?? 0)}
                className="bg-gradient-to-r from-blue-500 to-teal-400 text-white hover:from-blue-600 hover:to-teal-500"
              >
                <FiDownload className="w-4 h-4 mr-2" />
                Unlock & Export
              </Button>
            )}
          </div>
          {typeof remaining === "number" && items.length > remaining && (
            <div className="text-xs text-red-600">
              Shortlist exceeds remaining ({remaining}). Remove some items or
              export in chunks.
            </div>
          )}
        </CardContent>
      )}
    </Card>
  );
}

export function ACIPage() {
  const [limit] = useState(300);
  const [remaining, setRemaining] = useState<number>(300);

  const [filters, setFilters] = useState<Filters>(() => createInitialFilters());
  const [activeFilters, setActiveFilters] = useState<Filters>(() =>
    createInitialFilters()
  );
  const [leads, setLeads] = useState<Lead[]>([]);
  const [pagination, setPagination] = useState<LeadPagination>({
    page: 1,
    limit: DEFAULT_PER_PAGE,
    total: 0,
    totalPages: 1,
  });
  const [page, setPage] = useState(0);
  const [checked, setChecked] = useState<Set<string>>(() => new Set());
  const [shortlist, setShortlist] = useState<Lead[]>([]);
  const [loadingLeads, setLoadingLeads] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [shortlistModalOpen, setShortlistModalOpen] = useState(false);
  const navigate = useNavigate();
  const perPage = DEFAULT_PER_PAGE;
  const [customerPref, setCustomerPref] = useState<any>({});


  const fetchLeads = async (
    filterValues: Filters,
    pageNumber: number,
    perPageNumber: number
  ) => {
    try {
      const token = localStorage.getItem("token");
      if (!token) {
        navigate("/signin");
        return;
      }
      setLoadingLeads(true);
      setErrorMessage(null);

      const params: Record<string, string> = {
        page: String(pageNumber),
        limit: String(perPageNumber),
        perPage: String(perPageNumber),
      };
      if (filterValues.query.trim()) {
        params.search = filterValues.query.trim();
      }
      if (filterValues.titles.length) {
        params.titles = JSON.stringify(filterValues.titles);
      }
      if (filterValues.countries.length) {
        params.countries = JSON.stringify(filterValues.countries);
      }
      if (filterValues.segments.length) {
        params.segments = JSON.stringify(filterValues.segments);
      }
      if (filterValues.allocationFocus.length) {
        params.allocationFocus = JSON.stringify(filterValues.allocationFocus);
      }
      if (filterValues.tags.length) {
        params.tags = JSON.stringify(filterValues.tags);
      }

      // fetchLeads: send single param
      if (filterValues.lockState !== "all") {
        params.lock = filterValues.lockState; // "locked" | "unlocked"
      }

      const { data } = await axios.get(
        `${import.meta.env.VITE_BASE_URL}/aci/leads`,
        {
          headers: { Authorization: `Bearer ${token}` },
          params,
        }
      );

      const payload = data?.data;
      const leadsArray = Array.isArray(payload?.data) ? payload.data : [];

      const normalized: Lead[] = leadsArray.map((lead: any, index: number) => {
        const keywords = Array.isArray(lead?.keywords)
          ? lead.keywords.filter(Boolean)
          : [];
        const rawId =
          lead?.id ??
          lead?.externalId ??
          lead?.external_id ??
          lead?.email ??
          `lead-${index}`;

        return {
          id: String(rawId),
          externalId: lead?.externalId ?? lead?.external_id ?? null,
          name: lead?.name ?? lead?.full_name ?? "Unknown contact",
          title: lead?.title ?? "",
          company:
            lead?.company ??
            lead?.organization?.name ??
            lead?.organization_name ??
            "Unknown company",
          leadCity: lead?.leadCity ?? null,
          leadCountry: lead?.leadCountry ?? null,
          country: lead?.country ?? lead?.organizationCountry ?? "",
          email: lead?.email ?? "",
          phone: lead?.phone ?? "",
          aum: lead?.aumJson?.value ?? null,
          aumJson: lead?.aumJson ?? null,
          individualSegments: lead?.individualSegments ?? null,
          companySize: lead?.companySize ?? lead?.company_size ?? null,
          companySegment: lead?.companySegment ?? lead?.company_segment ?? null,
          industry: lead?.industry ?? null,
          segments: Array.isArray(lead?.segments)
            ? lead.segments.filter(Boolean)
            : null,
          industries: Array.isArray(lead?.industries)
            ? lead.industries.filter(Boolean)
            : null,
          keywords,
          consumed: Boolean(lead?.consumed ?? lead?.revealed_for_current_team),
          linkedinUrl: lead?.linkedinUrl ?? null,
          websiteUrl: lead?.organization?.website_url ?? null,
          city: lead?.city ?? null,
          state: lead?.state ?? null
        };
      });

      setLeads(normalized);
      setChecked(new Set<string>());

      const paginationPayload = payload?.pagination;
      if (
        paginationPayload &&
        typeof paginationPayload.page === "number" &&
        typeof paginationPayload.limit === "number"
      ) {
        setPagination({
          page: paginationPayload.page,
          limit: paginationPayload.limit,
          total: paginationPayload.total ?? normalized.length,
          totalPages: paginationPayload.totalPages ?? 1,
        });
        setPage(Math.max(0, paginationPayload.page - 1));
      } else {
        const fallbackPage = Math.max(1, pageNumber);
        setPagination({
          page: fallbackPage,
          limit: perPageNumber,
          total: payload?.pagination?.total ?? normalized.length,
          totalPages:
            payload?.pagination?.totalPages ??
            Math.max(
              1,
              Math.ceil(
                (payload?.pagination?.total ?? normalized.length) /
                  perPageNumber
              )
            ),
        });
        setPage(Math.max(0, fallbackPage - 1));
      }
    } catch (e: any) {
      console.error("Failed to fetch ACI leads", e);
      if (e?.response?.status === 401) {
        navigate("/signin");
        return;
      }
      setErrorMessage(
        e?.response?.data?.message ?? e?.message ?? "Failed to fetch leads"
      );
    } finally {
      setLoadingLeads(false);
    }
  };

  const getCustomerPreferences = async () => {
    try {
      const token = localStorage.getItem("token");
      if (!token) {
        navigate("/signin");
        return;
      }

      const response = await axios.get(
        `${import.meta.env.VITE_BASE_URL}/users/customer-pref`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setCustomerPref(response.data.data);
    } catch (error: any) {
      console.error("Error fetching customer preferences:", error);
      if (error.response?.status === 401) {
        navigate("/signin");
      }
    }
  };

  const getRemainingQuotas = async () => {
    try {
      const token = localStorage.getItem("token");

      const { data } = await axios.get(
        `${import.meta.env.VITE_BASE_URL}/aci/quota`,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      setRemaining(data.data.remaining);
      globalThis.localStorage?.setItem(
        "quotaRemaining",
        String(data.data.remaining)
      );
    } catch (e: any) {
      console.error("Failed to fetch quota", e);
      if (e?.response?.status === 401) navigate("/signin");
    }
  };

  useEffect(() => {
    fetchLeads(activeFilters, 1, perPage);
    getRemainingQuotas();
    getCustomerPreferences();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleApplyFilters = () => {
    if (loadingLeads) {
      return;
    }
    const nextFilters: Filters = {
      ...filters,
      titles: [...filters.titles],
      countries: [...filters.countries],
      segments: [...filters.segments],
    };
    setActiveFilters(nextFilters);
    setPage(0);
    fetchLeads(nextFilters, 1, perPage);
  };

  const handlePageChange = (nextPage: number) => {
    if (loadingLeads) {
      return;
    }
    const safePage = Math.max(0, nextPage);
    setPage(safePage);
    const pageSize = pagination.limit || perPage;
    fetchLeads(activeFilters, safePage + 1, pageSize);
  };

  const remainingAfterShortlist = Math.max(0, remaining - shortlist.length);

  const toggle = (id: string) =>
    setChecked((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  const togglePage = (ids: string[]) =>
    setChecked((prev) => {
      const next = new Set(prev);
      ids.filter(Boolean).forEach((id) => next.add(id));
      return next;
    });
  const toggleAllTop = (n: number) => {
    const slice = leads.slice(0, Math.min(n, leads.length));
    setChecked(new Set<string>(slice.map((l) => l.id)));
  };
  const addToShortlist = () => {
    if (checked.size === 0) return;
    const ids = new Set(shortlist.map((l) => l.id));
    const selected = leads.filter(
      (l) => checked.has(l.id) && !ids.has(l.id) && !l.consumed
    );
    setShortlist((prev) => [...prev, ...selected].slice(0, 1000));
    setChecked(new Set<string>());
  };

  const removeFromShortlist = (id: string) =>
    setShortlist((prev) => prev.filter((l) => l.id !== id));
  const clearShortlist = () => setShortlist([]);

  const doExport = async () => {
    const n = shortlist.length;
    if (n === 0) return;

    try {
      const token = localStorage.getItem("token");
      const { data } = await axios.post(
        `${import.meta.env.VITE_BASE_URL}/aci/export`,
        { ids: shortlist.map((l) => l.id) },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      const { csv, exportId, remaining } = data?.data ?? {};
      if (!csv) {
        alert("Export failed: No download URL returned.");
        return;
      }
      setRemaining(remaining);
      // const a = document.createElement("a");
      // a.href = url;
      // a.download = `export-${exportId}.csv`;
      // a.click();
      // setShortlist([]);

      const blob = new Blob([csv], { type: "text/csv" });
      const url = URL.createObjectURL(blob);

      const a = document.createElement("a");
      a.href = url;
      a.download = `leads_export_${exportId}_${new Date().toISOString()}.csv`;
      document.body.appendChild(a);
      a.click();
      setShortlist([]);
      a.remove();
      URL.revokeObjectURL(url);
    } catch (e: any) {
      alert(
        "Export failed: " +
          (e?.response?.data?.message ?? e?.message ?? "Unknown error")
      );
      if (e?.response?.data?.remaining !== undefined) {
        setRemaining(e.response.data.remaining);
      }
    }
  };

  const monthlyLeadsContent = (
    <div className="bg-white rounded-2xl h-full flex flex-col">
      {/*<div className="p-6 container">*/}

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 w-full overflow-x-auto border border-gray-200 rounded-lg">
        <div className="lg:col-span-3 space-y-4">
          <QuotaMeter used={limit - remaining} limit={limit} />
          <LeadsTable
            leads={leads}
            pagination={pagination}
            loading={loadingLeads}
            error={errorMessage}
            page={page}
            onPageChange={handlePageChange}
            checked={checked}
            onToggle={toggle}
            onTogglePage={togglePage}
            onToggleAllTop={toggleAllTop}
            remaining={remainingAfterShortlist}
            onAddToShortlist={addToShortlist}
            maskPII={customerPref?.demoMode ?? false}
          />
        </div>
        <div className="lg:col-span-1">
          <div className="space-y-2 lg:sticky lg:top-0 lg:max-h-[calc(100vh-8rem)] lg:overflow-auto pr-1">
            <Shortlist
              items={shortlist}
              onExpand={() => setShortlistModalOpen(true)}
              compact
            />
            <FiltersPanel
              filters={filters}
              setFilters={setFilters}
              onApply={handleApplyFilters}
            />
          </div>
        </div>
      </div>
      {/*</div>*/}
    </div>
  );

  return (
    <Layout>
      <div className="bg-white rounded-2xl h-full flex flex-col min-h-0">{monthlyLeadsContent}</div>
      {shortlistModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          {/* Backdrop */}
          <div
            className="absolute inset-0 bg-black/50 backdrop-blur-sm"
            onClick={() => setShortlistModalOpen(false)}
          />
          {/* Modal */}
          <div className="relative bg-white rounded-xl shadow-2xl max-w-3xl w-[92%] sm:w-full max-h-[85vh] overflow-hidden">
            {/* Modal header with simple divider */}
            <div className="flex items-center justify-between px-5 py-3 bg-white border-b border-slate-200">
              <h3 className="text-sm font-semibold text-slate-800">Shortlist</h3>
              <button
                className="inline-flex items-center justify-center h-8 w-8 rounded-md text-slate-600 hover:bg-slate-100 focus:outline-none focus:ring-2 focus:ring-slate-300"
                onClick={() => setShortlistModalOpen(false)}
                title="Close"
                aria-label="Close shortlist modal"
              >
                ×
              </button>
            </div>
            {/* Content area */}
            <div className="p-4 overflow-auto max-h-[calc(85vh-48px)]">
              <Shortlist
                items={shortlist}
                onRemove={removeFromShortlist}
                onClear={clearShortlist}
                onExport={doExport}
                onExpand={null}
                remaining={remaining}
              />
            </div>
          </div>
        </div>
      )}
    </Layout>
  );
}
