import { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import Swal from "sweetalert2";
import { HiOutlineSearch } from "react-icons/hi";
import { FiDownload } from "react-icons/fi";
import { useNavigate } from "react-router-dom";
import Button from "../../components/reusables/Button";
import Sidebar from "../../components/Sidebar.tsx";
import {Header} from "../../components/Header.tsx";

type SearchPayload = any;
type ClaimPayload = any;

type Organization = { name?: string; website_url?: string };
type LeadPreview = {
  id: string;
  full_name: string;
  title?: string;
  organization?: Organization;
  country?: string;
  segments?: string[];
  // previews only; never full values here
  email_preview?: string;
  linkedin_preview?: string;
  redacted?: boolean;
};

type LeadFull = LeadPreview & {
  email?: string;
  phone?: string;
  linkedin_url?: string;
  twitter_url?: string;
  github_url?: string;
  facebook_url?: string;
  photo_url?: string;
};

type Quota = {
  limit: number;
  used: number;
  remaining: number;
  cycleStart: string;
  cycleEnd: string;
};

const COUNTRIES = ["Finland", "Denmark", "Sweden", "Norway"];
const SEGMENTS = [
  "IFA (Independent Financial Advisors)",
  "Financial Advisor",
  "Financial Planner",
  "CFP (Certified Financial Planner)",
  "Insurance Broker",
  "Robo Advisors",
  "Financial Consultant",
  "Asset Manager",
  "Wealth Manager",
  "Family Office",
  "Private Banking",
  "Pension Fund",
  "Insurance",
  "Church",
  "Foundation",
];
const TITLES = [
  "Portfolio Manager",
  "Fund manager",
  "CIO",
  "Manager selection",
  "Analyst",
];
const FIXED_INDUSTRY = "Asset Management";

// --- mock storage ---
const QUOTA_LIMIT = 300;
const _CLAIMED_IDS = new Set<string>();

// generate deterministic data
const _LEADS: LeadFull[] = (() => {
    const out: LeadFull[] = [];
    let idSeq = 1;
    const names = [
        "Alex Johnson",
        "Taylor Smith",
        "Jordan Lee",
        "Morgan Davis",
        "Riley Brown",
        "Casey Wilson",
        "Jamie Miller",
        "Drew Anderson",
        "Avery Thomas",
        "Quinn Martin",
    ];
    const orgs = [
        "Nordic Capital",
        "Scandi Wealth",
        "Arctic Advisers",
        "Viking Asset",
        "Fjord Finance",
        "Aurora Investments",
    ];

    function pick<T>(arr: T[], seed: number) {
        return arr[seed % arr.length];
    }
    function slugify(s: string) {
        return s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
    }

    for (let i = 0; i < 600; i++) {
        const name = pick(names, i) + " " + (i % 2 ? "" : "Jr.");
        const org = pick(orgs, i);
        const title = pick(TITLES, i + 3);
        const country = pick(COUNTRIES, i + 7);
        const segCount = 1 + ((i % 3) as number);
        const segs: string[] = [];
        for (let s = 0; s < segCount; s++) {
            segs.push(pick(SEGMENTS, i + s * 11));
        }
        const id = `L-${String(idSeq++).padStart(5, "0")}`;
        const first = name.split(" ")[0].toLowerCase().replace(/[^a-z]/g, "");
        const last = name.split(" ").slice(-1)[0].toLowerCase().replace(/[^a-z]/g, "");
        const email = `${first}.${last}+${id.toLowerCase()}@example.com`;
        const orgSlug = slugify(org);
        const full: LeadFull = {
            id,
            full_name: name.trim(),
            title,
            organization: { name: org, website_url: `https://${orgSlug}.com` },
            country,
            segments: [...new Set(segs)],
            email,
            phone: `+358 555 ${String(1000 + (i % 9000))}`,
            linkedin_url: `https://www.linkedin.com/in/${first}-${last}-${id.toLowerCase()}`,
            twitter_url: `https://twitter.com/${first}${last}`,
            github_url: `https://github.com/${first}${last}`,
            facebook_url: `https://facebook.com/${first}.${last}`,
            photo_url: `https://pics.example.com/${id}.jpg`,
            // preview fields filled by mapper
            email_preview: undefined,
            linkedin_preview: undefined,
            redacted: true,
        };
        out.push(full);
    }
    return out;
})();

function toPreview(l: LeadFull): LeadPreview {
    return {
        id: l.id,
        full_name: l.full_name,
        title: l.title,
        organization: l.organization,
        country: l.country,
        segments: l.segments,
        email_preview: maskEmail(l.email || ""),
        linkedin_preview: l.linkedin_url ? "linkedin.com/in/••••••" : undefined,
        redacted: true,
    };
}

function maskEmail(email: string) {
    if (!email) return "p***@***.com";
    const [user, domain] = email.split("@");
    const u = user ? user[0] + "•••" : "p***";
    const d = domain ? domain[0] + "•••" : "***";
    return `${u}@${d}.com`.replace(/\.+com$/, ".com");
}

function delay(ms = 300) {
    return new Promise((res) => setTimeout(res, ms));
}

function monthBounds(d = new Date()) {
    const start = new Date(d.getFullYear(), d.getMonth(), 1);
    const end = new Date(d.getFullYear(), d.getMonth() + 1, 0, 23, 59, 59, 999);
    return { start: start.toISOString(), end: end.toISOString() };
}

function getQuota(): Quota {
    const used = _CLAIMED_IDS.size;
    const remaining = Math.max(0, QUOTA_LIMIT - used);
    const { start, end } = monthBounds();
    return {
        limit: QUOTA_LIMIT,
        used,
        remaining,
        cycleStart: start,
        cycleEnd: end,
    };
}

function applyFilters(list: LeadFull[], payload?: SearchPayload) {
    const f = payload?.filters || {};
    const kw = (f.keywords || []).map((k: any) => k.toLowerCase());
    console.log("Filters:", f, "Keywords:", kw);
    return list.filter((l) => {
        if (f.countries && f.countries.length && !f.countries.includes(l.country || "")) return false;
        if (f.titles && f.titles.length && !f.titles.includes(l.title || "")) return false;
        if (f.segments && f.segments.length) {
            const hasAny = (l.segments || []).some((s) => f.segments!.includes(s));
            if (!hasAny) return false;
        }
        if (kw.length) {
            const hay = [
                l.full_name || "",
                l.title || "",
                l.organization?.name || "",
                l.organization?.website_url || "",
            ]
                .join(" ")
                .toLowerCase();
            const ok = kw.every((k: any) => hay.includes(k));
            if (!ok) return false;
        }
        // industry is fixed in dataset
        return true;
    });
}

async function handleGet(url: string) {
    await delay();
    if (url.includes("/leads/quota")) {
        return { data: { data: getQuota() } };
    }
    if (url.includes("/leads/claimed")) {
        const claimed = _LEADS.filter((l) => _CLAIMED_IDS.has(l.id));
        return { data: { data: claimed } };
    }
    throw new Error(`GET not implemented for: ${url}`);
}

async function handlePost(url: string, body?: any) {
    await delay();
    if (url.includes("/leads/search")) {
        const payload = (body || {}) as SearchPayload;
        console.log("Search payload:", payload);
        const page = Math.max(1, payload.page || 1);
        const pageSize = Math.min(100, Math.max(1, payload.pageSize || 25));
        const filtered = applyFilters(_LEADS, payload);
        const total = filtered.length;
        const start = (page - 1) * pageSize;
        const slice = filtered.slice(start, start + pageSize);
        const results = slice.map(toPreview);
        console.log("Search results:", results);
        return { data: { data: { results, total, page, pageSize } } };
    }
    if (url.includes("/leads/claim")) {
        const payload = (body || {}) as ClaimPayload;
        const quota = getQuota();
        const toClaim = payload.leadIds || [];
        const claimed: LeadFull[] = [];
        const rejected: { id: string; reason: string }[] = [];

        let remaining = quota.remaining;
        for (const id of toClaim) {
            if (_CLAIMED_IDS.has(id)) {
                rejected.push({ id, reason: "already_claimed" });
                continue;
            }
            if (remaining <= 0) {
                rejected.push({ id, reason: "quota_exceeded" });
                continue;
            }
            const lead = _LEADS.find((l) => l.id === id);
            if (!lead) {
                rejected.push({ id, reason: "not_found" });
                continue;
            }
            _CLAIMED_IDS.add(id);
            remaining--;
            claimed.push(lead);
        }
        const newQuota = getQuota();
        return { data: { data: { claimed, rejected, quota: newQuota } } };
    }
    throw new Error(`POST not implemented for: ${url}`);
}

const api = {
    get: (url: string, _config?: any) => handleGet(url),
    post: (url: string, data?: any, _config?: any) => handlePost(url, data),
};

export default function LeadQuotaPage() {
  const navigate = useNavigate();
  const [quota, setQuota] = useState<Quota | null>(null);
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<LeadPreview[]>([]);
  const [claimed, setClaimed] = useState<LeadFull[]>([]);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const pageSize = 25;

  const [filters, setFilters] = useState({
    industry: FIXED_INDUSTRY,
    countries: COUNTRIES, // default all
    segments: [] as string[],
    keywords: [ ""],
    titles: TITLES,
  });

  const remaining = quota?.remaining ?? 0;
  const canClaim = selectedIds.size > 0 && remaining > 0;

  const token = useMemo(() => localStorage.getItem("token"), []);
  useEffect(() => {
    if (!token) navigate("/signin");
  }, [token, navigate]);

  useEffect(() => {
    fetchQuota();
    // fetch initial
    search(1, true);
    // fetch existing claimed (optional: current month)
    fetchClaimed();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function fetchQuota() {
    try {
      const { data } = await api.get(`${import.meta.env.VITE_BASE_URL}/leads/quota`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setQuota(data.data as Quota);
    } catch (e: any) {
      console.error("Failed to fetch quota", e);
      if (e?.response?.status === 401) navigate("/signin");
    }
  }

  async function search(nextPage = 1, replace = false) {
    setLoading(true);
    try {
      const payload = {
        page: nextPage,
        pageSize,
        filters: {
          industry: filters.industry, // fixed
          countries: filters.countries,
          segments: filters.segments,
          keywords: filters.keywords,
          titles: filters.titles,
        },
      };
      const { data } = await api.post(
        `${import.meta.env.VITE_BASE_URL}/leads/search`,
        payload,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      const res = data?.data?.results ?? [];
      const tot = data?.data?.total ?? 0;
      setTotal(tot);
      setPage(nextPage);
      setResults((prev) => (replace ? res : [...prev, ...res]));
    } catch (e) {
      console.error("Search failed", e);
      Swal.fire({ title: "Error", text: "Search failed", icon: "error" });
    } finally {
      setLoading(false);
    }
  }

  async function fetchClaimed() {
    try {
      const { data } = await api.get(
        `${import.meta.env.VITE_BASE_URL}/leads/claimed`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setClaimed((data?.data ?? []) as LeadFull[]);
    } catch (e) {
      console.error("Fetch claimed failed", e);
    }
  }

  function toggleSelect(id: string) {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
        return next;
      }
      if (next.size >= remaining) {
        Swal.fire({
          title: "Quota limit",
          text: `You can claim only ${remaining} more leads this month.`,
          icon: "info",
        });
        return next;
      }
      next.add(id);
      return next;
    });
  }

  function selectAllVisible() {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      for (const item of results) {
        if (next.size >= remaining) break;
        next.add(item.id);
      }
      return next;
    });
  }

  async function claimSelected() {
    if (!canClaim) return;
    const ids = Array.from(selectedIds);
    setLoading(true);
    try {
      const { data } = await api.post(
        `${import.meta.env.VITE_BASE_URL}/leads/claim`,
        { leadIds: ids },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      const claimedNow: LeadFull[] = data?.data?.claimed ?? [];
      const updatedQuota: Quota | undefined = data?.data?.quota;
      const rejected = data?.data?.rejected ?? [];

      setClaimed((prev) => [...claimedNow, ...prev]);
      if (updatedQuota) setQuota(updatedQuota);
      setSelectedIds(new Set());
      await search(1, true);

      if (rejected.length) {
        Swal.fire({
          title: "Partially claimed",
          text: `Claimed ${claimedNow.length}, rejected ${rejected.length}.`,
          icon: "warning",
        });
      } else {
        Swal.fire({
          title: "Claimed",
          text: `Successfully claimed ${claimedNow.length} leads.`,
          icon: "success",
        });
      }
    } catch (e: any) {
      console.error("Claim failed", e);
      Swal.fire({
        title: "Error",
        text: e?.response?.data?.message || "Claim failed",
        icon: "error",
      });
    } finally {
      setLoading(false);
      fetchQuota();
    }
  }

  function exportCSV() {
    if (!claimed.length) {
      Swal.fire({
        title: "Nothing to export",
        text: "No claimed leads to export.",
        icon: "info",
      });
      return;
    }
    const headers = [
      "Full Name",
      "Title",
      "Company",
      "Country",
      "Email",
      "Phone",
      "LinkedIn",
      "Website",
      "Segments",
    ];
    const rows = claimed.map((l) => [
      safe(l.full_name),
      safe(l.title),
      safe(l.organization?.name),
      safe(l.country),
      safe(l.email),
      safe(l.phone),
      safe(l.linkedin_url),
      safe(l.organization?.website_url),
      safe((l.segments || []).join("; ")),
    ]);

    const csv = [headers, ...rows]
      .map((r) => r.map(csvEscape).join(","))
      .join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    const now = new Date();
    a.href = url;
    a.download = `claimed-leads-${now.getFullYear()}-${(now.getMonth() + 1)
      .toString()
      .padStart(2, "0")}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  function safe(v?: string) {
    return v ?? "";
  }
  function csvEscape(v: string) {
    const needsQuotes = /[",\n]/.test(v);
    const escaped = v.replace(/"/g, '""');
    return needsQuotes ? `"${escaped}"` : escaped;
  }

  function resetAndSearch() {
    setResults([]);
    setSelectedIds(new Set());
    search(1, true);
  }

  const canLoadMore = results.length < total;

  const monthlyLeadsContent =

    <div className="bg-white rounded-2xl h-full flex flex-col">
      {/* Header */}
      <div className="px-5 py-6 border-b border-gray-200">
        <div className="flex items-center justify-between">
          <h4 className="text-xl font-semibold text-gray-800">Lead Quota</h4>
          <div className="flex items-center gap-3">
            <div className="text-sm text-gray-600">
              {quota ? (
                <span>
                  {quota.used}/{quota.limit} used • {quota.remaining} remaining
                </span>
              ) : (
                <span>Loading quota...</span>
              )}
            </div>
            <div className="w-40 h-2 bg-gray-200 rounded">
              <div
                className="h-2 rounded bg-gradient-to-r from-blue-500 to-teal-400"
                style={{
                  width: quota
                    ? `${Math.min(
                        100,
                        Math.round((quota.used / Math.max(1, quota.limit)) * 100)
                      )}%`
                    : "0%",
                }}
              />
            </div>
          </div>
        </div>

        {/* Filters */}
        <div className="mt-4 grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="col-span-1">
            <label className="text-xs text-gray-500">Industry</label>
            <input
              className="w-full p-2 rounded-lg bg-[#F9FAFB] text-gray-600"
              value={filters.industry}
              disabled
              readOnly
            />
          </div>

          <div className="col-span-1">
            <label className="text-xs text-gray-500">Company Countries</label>
            <div className="flex flex-wrap gap-2 mt-1">
              {COUNTRIES.map((c) => {
                const checked = filters.countries.includes(c);
                return (
                  <label
                    key={c}
                    className={`px-2 py-1 rounded border cursor-pointer text-sm ${
                      checked
                        ? "bg-gradient-to-r from-blue-500 to-teal-400 text-white border-transparent"
                        : "bg-[#F9FAFB] text-gray-700 border-gray-300"
                    }`}
                  >
                    <input
                      type="checkbox"
                      className="hidden"
                      checked={checked}
                      onChange={() =>
                        setFilters((f) => ({
                          ...f,
                          countries: checked
                            ? f.countries.filter((x) => x !== c)
                            : [...f.countries, c],
                        }))
                      }
                    />
                    {c}
                  </label>
                );
              })}
            </div>
          </div>

          <div className="col-span-1">
            <label className="text-xs text-gray-500">Company Segments</label>
            <div className="max-h-28 overflow-auto mt-1 pr-1">
              {SEGMENTS.map((s) => {
                const checked = filters.segments.includes(s);
                return (
                  <label key={s} className="flex items-center gap-2 text-sm py-1">
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() =>
                        setFilters((f) => ({
                          ...f,
                          segments: checked
                            ? f.segments.filter((x) => x !== s)
                            : [...f.segments, s],
                        }))
                      }
                    />
                    <span className="text-gray-700">{s}</span>
                  </label>
                );
              })}
            </div>
          </div>

          <div className="col-span-1">
            <label className="text-xs text-gray-500">Lead Titles</label>
            <div className="flex flex-wrap gap-2 mt-1">
              {TITLES.map((t) => {
                const checked = filters.titles.includes(t);
                return (
                  <label
                    key={t}
                    className={`px-2 py-1 rounded border cursor-pointer text-sm ${
                      checked
                        ? "bg-gradient-to-r from-blue-500 to-teal-400 text-white border-transparent"
                        : "bg-[#F9FAFB] text-gray-700 border-gray-300"
                    }`}
                  >
                    <input
                      type="checkbox"
                      className="hidden"
                      checked={checked}
                      onChange={() =>
                        setFilters((f) => ({
                          ...f,
                          titles: checked
                            ? f.titles.filter((x) => x !== t)
                            : [...f.titles, t],
                        }))
                      }
                    />
                    {t}
                  </label>
                );
              })}
            </div>
          </div>

          <div className="col-span-1 md:col-span-4">
            <label className="text-xs text-gray-500">Keywords</label>
            <div className="relative mt-1">
              <div className="absolute left-3 top-1/2 -translate-y-1/2">
                <HiOutlineSearch className="h-5 w-5 text-gray-400" />
              </div>
              <input
                className="w-full pl-10 p-2 rounded-lg bg-[#F9FAFB] focus:outline-none focus:ring-2 focus:ring-mansa-light"
                placeholder="Comma-separated keywords"
                value={filters.keywords.join(", ")}
                onChange={(e) =>
                  setFilters((f) => ({
                    ...f,
                    keywords: e.target.value
                      .split(",")
                      .map((x) => x.trim())
                      .filter(Boolean),
                  }))
                }
                onKeyDown={(e) => {
                  if (e.key === "Enter") resetAndSearch();
                }}
              />
            </div>
          </div>

          <div className="col-span-1 md:col-span-4 flex gap-2">
            <Button title="Search" onClick={() => resetAndSearch()} />
            <button
              className="px-4 py-2 rounded-lg bg-gray-100 hover:bg-gray-200 text-gray-700"
              onClick={() => {
                setFilters({
                  industry: FIXED_INDUSTRY,
                  countries: COUNTRIES,
                  segments: [],
                  keywords: ["External Manager", "Systematic Approach"],
                  titles: TITLES,
                });
                resetAndSearch();
              }}
            >
              Reset
            </button>
            <div className="ml-auto flex items-center gap-2">
              <button
                className={`flex items-center gap-2 px-4 py-2 rounded-lg text-white ${
                  canClaim
                    ? "bg-gradient-to-r from-blue-500 to-teal-400"
                    : "bg-gray-300 cursor-not-allowed"
                }`}
                disabled={!canClaim || loading}
                onClick={claimSelected}
              >
                Claim selected ({selectedIds.size})
              </button>
              <button
                className="flex items-center gap-2 px-4 py-2 rounded-lg bg-gray-100 hover:bg-gray-200 text-gray-700"
                onClick={exportCSV}
              >
                <FiDownload /> Export CSV
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Results */}
      <div className="flex-1 overflow-y-auto px-5 py-4">
        <div className="text-sm text-gray-500 mb-2">
          Showing {results.length} of {total} results
        </div>

        <div className="w-full overflow-x-auto border border-gray-200 rounded-lg">
          <table className="min-w-full">
            <thead className="bg-gray-50">
              <tr className="text-left text-xs text-gray-500">
                <th className="px-4 py-2 w-10">
                  <input
                    type="checkbox"
                    onChange={(e) => {
                      if (e.target.checked) selectAllVisible();
                      else setSelectedIds(new Set());
                    }}
                    checked={
                      results.length > 0 &&
                      results.every((r) => selectedIds.has(r.id))
                    }
                    aria-label="Select all"
                  />
                </th>
                <th className="px-4 py-2">Name</th>
                <th className="px-4 py-2">Title</th>
                <th className="px-4 py-2">Company</th>
                <th className="px-4 py-2">Country</th>
                <th className="px-4 py-2">Segments</th>
                <th className="px-4 py-2">Email</th>
                <th className="px-4 py-2">LinkedIn</th>
              </tr>
            </thead>
            <tbody>
              {results.map((l) => {
                const checked = selectedIds.has(l.id);
                return (
                  <tr
                    key={l.id}
                    className="border-t border-gray-200 hover:bg-gray-50"
                  >
                    <td className="px-4 py-2">
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggleSelect(l.id)}
                        aria-label={`Select ${l.full_name}`}
                      />
                    </td>
                    <td className="px-4 py-2">
                      <div className="text-gray-800 font-medium">
                        {l.full_name}
                      </div>
                    </td>
                    <td className="px-4 py-2 text-gray-700">{l.title}</td>
                    <td className="px-4 py-2 text-gray-700">
                      {l.organization?.name}
                    </td>
                    <td className="px-4 py-2 text-gray-700">{l.country}</td>
                    <td className="px-4 py-2 text-gray-700">
                      {(l.segments || []).slice(0, 2).join(", ")}
                      {(l.segments || []).length > 2 ? "…" : ""}
                    </td>
                    <td className="px-4 py-2 text-gray-700">
                      <span className="px-2 py-1 rounded bg-gray-100">
                        {l.email_preview || "•••@•••"}
                      </span>
                    </td>
                    <td className="px-4 py-2">
                      <span className="text-gray-500">Hidden</span>
                    </td>
                  </tr>
                );
              })}
              {!results.length && !loading && (
                <tr>
                  <td colSpan={8} className="px-4 py-10 text-center text-gray-500">
                    No results. Adjust filters and search again.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {canLoadMore && (
          <div className="flex justify-center mt-4">
            <motion.button
              whileTap={{ scale: 0.98 }}
              className="px-4 py-2 rounded-lg text-white bg-gradient-to-r from-blue-500 to-teal-400"
              onClick={() => search(page + 1)}
              disabled={loading}
            >
              Load more
            </motion.button>
          </div>
        )}
      </div>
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
}
