import { useEffect, useMemo, useState} from "react";
import { useServerFn } from "@tanstack/react-start";
import {
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  Building2,
  Check,
  ChevronDown,
  Download,
  ExternalLink,
  Filter,
  Linkedin,
  Loader2,
  Lock,
  Mail,
  Phone,
  Search,
  Sparkles,
  Trash2,
  Unlock,
  X,
} from "lucide-react";
import {
  ALL_COUNTRIES,
  ALL_FOCUS,
  ALL_SEGMENTS,
  ALL_TITLES,
  type Lead,
} from "./lib/mock-leads";
import {
  TOTAL_ALLOWANCE,
  getLeads,
  getLeadsByIds,
  type LeadsSortDir,
  type LeadsSortKey,
} from "./lib/leads.functions";
import { Button } from "./components/ui/button";
import { Input } from "./components/ui/input";
import { Checkbox } from "./components/ui/checkbox";
import { Badge } from "./components/ui/badge";
import { Progress } from "./components/ui/progress";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "./components/ui/popover";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "./components/ui/sheet";
import { Slider } from "./components/ui/slider";
import { cn } from "./lib/utils";
import Layout from "../../components/Layout";

const PER_PAGE = 25;

type Filters = {
  query: string;
  countries: string[];
  segments: string[];
  titles: string[];
  focus: string[];
  aumRange: [number, number];
  lock: "all" | "locked" | "unlocked";
};

const initialFilters: Filters = {
  query: "",
  countries: [],
  segments: [],
  titles: [],
  focus: [],
  aumRange: [0, 50000],
  lock: "all",
};

function fmtAum(m: number) {
  if (m >= 1000) return `€${(m / 1000).toFixed(1)}B`;
  return `€${m.toFixed(0)}M`;
}
function fmtSize(n: number) {
  if (n >= 1000) return `${(n / 1000).toFixed(1)}k`;
  return `${n}`;
}
function maskEmail(e: string) {
  const [u, d] = e.split("@");
  if (!d) return "•••";
  return `${u.slice(0, 1)}•••@${d}`;
}
function maskPhone(p: string) {
  return p.replace(/\d(?=\d{4})/g, "•");
}

type SortState = { key: LeadsSortKey; dir: LeadsSortDir };
const initialSort: SortState = { key: "score", dir: "desc" };

function filtersEqual(a: Filters, b: Filters) {
  return (
    a.query === b.query &&
    a.lock === b.lock &&
    a.aumRange[0] === b.aumRange[0] &&
    a.aumRange[1] === b.aumRange[1] &&
    a.countries.length === b.countries.length &&
    a.countries.every((x) => b.countries.includes(x)) &&
    a.segments.length === b.segments.length &&
    a.segments.every((x) => b.segments.includes(x)) &&
    a.titles.length === b.titles.length &&
    a.titles.every((x) => b.titles.includes(x)) &&
    a.focus.length === b.focus.length &&
    a.focus.every((x) => b.focus.includes(x))
  );
}

export function ACIPage3() {
  // Draft = what the user is composing. Applied = what's actually sent to the backend.
  const [draftFilters, setDraftFilters] = useState<Filters>(initialFilters);
  const [draftSort, setDraftSort] = useState<SortState>(initialSort);
  const [appliedFilters, setAppliedFilters] = useState<Filters>(initialFilters);
  const [appliedSort, setAppliedSort] = useState<SortState>(initialSort);
  const [shortlist, setShortlist] = useState<Set<string>>(new Set());
  const [page, setPage] = useState(0);
  const [shortlistOpen, setShortlistOpen] = useState(false);

  const fetchLeads = useServerFn(getLeads);
  const queryParams = useMemo(
    () => ({
      query: appliedFilters.query,
      countries: appliedFilters.countries,
      segments: appliedFilters.segments,
      titles: appliedFilters.titles,
      focus: appliedFilters.focus,
      aumRange: appliedFilters.aumRange,
      lock: appliedFilters.lock,
      sortKey: appliedSort.key,
      sortDir: appliedSort.dir,
      page,
      perPage: PER_PAGE,
    }),
    [appliedFilters, appliedSort, page],
  );

  const [leadsData, setLeadsData] = useState<{
    items: Lead[];
    total: number;
    totalPages: number;
    page: number;
  } | null>(null);
  const [leadsLoading, setLeadsLoading] = useState(false);
  const [leadsError, setLeadsError] = useState<unknown>(null);

  useEffect(() => {
    let mounted = true;
    setLeadsLoading(true);
    setLeadsError(null);

    fetchLeads({ data: queryParams })
      // or with axios: axios.post("/api/leads", queryParams).then(r => r.data)
      .then((res) => {
        if (!mounted) return;
        setLeadsData(res ?? { items: [], total: 0, totalPages: 1, page: 0 });
      })
      .catch((e) => {
        if (!mounted) return;
        setLeadsError(e);
      })
      .finally(() => {
        if (!mounted) return;
        setLeadsLoading(false);
      });

    return () => { mounted = false; };
  }, [JSON.stringify(queryParams)]);

  const items = leadsData?.items ?? [];
  const total = leadsData?.total ?? 0;
  const totalPages = leadsData?.totalPages ?? 1;
  const safePage = leadsData?.page ?? 0;

  const allowanceUsed = shortlist.size;
  const allowanceRemaining = Math.max(0, TOTAL_ALLOWANCE - allowanceUsed);
  const allowancePct = Math.min(100, (allowanceUsed / TOTAL_ALLOWANCE) * 100);

  const isDirty =
    !filtersEqual(draftFilters, appliedFilters) ||
    draftSort.key !== appliedSort.key ||
    draftSort.dir !== appliedSort.dir;

  const applySearch = () => {
    setAppliedFilters(draftFilters);
    setAppliedSort(draftSort);
    setPage(0);
  };

  const toggleShortlist = (id: string) =>
    setShortlist((s) => {
      const n = new Set(s);
      if (n.has(id)) n.delete(id);
      else if (n.size < TOTAL_ALLOWANCE) n.add(id);
      return n;
    });

  const togglePage = () => {
    setShortlist((s) => {
      const n = new Set(s);
      const allOn = items.length > 0 && items.every((l) => n.has(l.id));
      if (allOn) {
        items.forEach((l) => n.delete(l.id));
      } else {
        for (const l of items) {
          if (n.size >= TOTAL_ALLOWANCE) break;
          n.add(l.id);
        }
      }
      return n;
    });
  };

  const clearShortlist = () => setShortlist(new Set());
  const removeFromShortlist = (id: string) =>
    setShortlist((s) => {
      const n = new Set(s);
      n.delete(id);
      return n;
    });

  const activeFilterCount =
    draftFilters.countries.length +
    draftFilters.segments.length +
    draftFilters.titles.length +
    draftFilters.focus.length +
    (draftFilters.lock !== "all" ? 1 : 0) +
    (draftFilters.aumRange[0] !== 0 || draftFilters.aumRange[1] !== 50000 ? 1 : 0);

  const resetFilters = () => {
    setDraftFilters(initialFilters);
    setDraftSort(initialSort);
    setAppliedFilters(initialFilters);
    setAppliedSort(initialSort);
    setPage(0);
  };

  const setFilter = <K extends keyof Filters>(k: K, v: Filters[K]) => {
    setDraftFilters((f) => ({ ...f, [k]: v }));
  };

  return (
    <Layout>
    <div className="min-h-screen bg-background">
      {/* Top header */}
      <header className="sticky top-0 z-30 border-b border-border bg-surface/80 backdrop-blur-md">
        <div className="mx-auto flex max-w-[1500px] flex-wrap items-center justify-between gap-4 px-6 py-3.5">
          <div className="flex items-center gap-3">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-primary to-chart-2 text-primary-foreground shadow-sm">
              <Sparkles className="h-4 w-4" />
            </div>
            <div>
              <h1 className="font-display text-base font-semibold leading-none">Nordic ACI</h1>
              <p className="text-xs text-muted-foreground mt-0.5">Asset & Capital Intelligence</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <AllowanceMeter used={allowanceUsed} total={TOTAL_ALLOWANCE} pct={allowancePct} />
            <Button
              size="sm"
              variant="outline"
              className="gap-2"
              onClick={() => setShortlistOpen(true)}
            >
              <Download className="h-4 w-4" /> Review &amp; export
              <span className="ml-1 rounded-full bg-primary/15 px-1.5 py-0.5 text-[10px] font-semibold text-primary">
                {shortlist.size}
              </span>
            </Button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-[1500px] px-6 py-8">
        <div className="mb-6 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <h2 className="font-display text-3xl font-semibold tracking-tight">Leads</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              {leadsLoading && !leadsData ? (
                <>Loading contacts…</>
              ) : (
                <>
                  {total.toLocaleString()} contacts match your filters
                  {leadsLoading && (
                    <Loader2 className="ml-2 inline h-3 w-3 animate-spin text-muted-foreground" />
                  )}
                </>
              )}
            </p>
          </div>
          <div className="flex w-full gap-2 lg:w-auto">
            <div className="relative flex-1 lg:w-[420px]">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={draftFilters.query}
                onChange={(e) => setFilter("query", e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") applySearch();
                }}
                placeholder="Search name, company, title, city…"
                className="h-11 rounded-full border-border bg-surface pl-10 pr-10 shadow-sm"
              />
              {draftFilters.query && (
                <button
                  aria-label="Clear search"
                  onClick={() => setFilter("query", "")}
                  className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full p-1 text-muted-foreground hover:bg-muted"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
            <Button
              onClick={applySearch}
              disabled={!isDirty || leadsLoading}
              className="h-11 gap-2 rounded-full px-5 shadow-sm"
            >
              <Search className="h-4 w-4" />
              Search
            </Button>
          </div>
        </div>

        {/* Filter bar */}
        <div className="mb-4 flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
            <Filter className="h-3.5 w-3.5" /> Filters
          </span>
          <MultiSelectFilter label="Country" options={ALL_COUNTRIES} selected={draftFilters.countries} onChange={(v) => setFilter("countries", v)} />
          <MultiSelectFilter label="Segment" options={ALL_SEGMENTS} selected={draftFilters.segments} onChange={(v) => setFilter("segments", v)} />
          <MultiSelectFilter label="Title" options={ALL_TITLES} selected={draftFilters.titles} onChange={(v) => setFilter("titles", v)} />
          <MultiSelectFilter label="Allocation focus" options={ALL_FOCUS} selected={draftFilters.focus} onChange={(v) => setFilter("focus", v)} />
          <AumFilter value={draftFilters.aumRange} onChange={(v) => setFilter("aumRange", v)} />
          <LockFilter value={draftFilters.lock} onChange={(v) => setFilter("lock", v)} />

          <div className="mx-1 h-5 w-px bg-border" aria-hidden />

          <SortFilter value={draftSort} onChange={setDraftSort} />

          {(activeFilterCount > 0 || draftSort.key !== initialSort.key || draftSort.dir !== initialSort.dir) && (
            <Button variant="ghost" size="sm" onClick={resetFilters} className="h-8 gap-1.5 text-xs">
              <X className="h-3.5 w-3.5" /> Clear
            </Button>
          )}

          {isDirty && (
            <span className="ml-auto inline-flex items-center gap-1.5 rounded-full bg-warning/15 px-2.5 py-1 text-[11px] font-medium text-warning-foreground">
              <span className="h-1.5 w-1.5 rounded-full bg-warning" />
              Unapplied changes — click Search
            </span>
          )}
        </div>

        {/* Table card */}
        <div className="rounded-2xl border border-border bg-surface shadow-[var(--shadow-elevated)] overflow-hidden">
          <div className="flex items-center justify-between border-b border-border px-4 py-3 bg-surface-muted/50">
            <div className="flex items-center gap-3">
              <Checkbox
                id="page-select"
                checked={items.length > 0 && items.every((l) => shortlist.has(l.id))}
                onCheckedChange={togglePage}
              />
              <label htmlFor="page-select" className="text-xs text-muted-foreground cursor-pointer">
                Select page · <span className="font-medium text-foreground">{shortlist.size}</span> in shortlist
              </label>
            </div>
            <div className="text-xs text-muted-foreground">
              Showing <span className="font-medium text-foreground">{items.length}</span> of{" "}
              <span className="font-medium text-foreground">{total}</span>
              <span className="ml-2 text-muted-foreground/70">
                · sorted by {SORT_LABELS[appliedSort.key]} {appliedSort.dir === "asc" ? "↑" : "↓"}
              </span>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
              <tr className="border-b border-border bg-surface-muted/30 text-xs uppercase tracking-wider text-muted-foreground">
                <Th className="w-10"></Th>
                <SortIndicatorTh label="Contact" k="name" sort={appliedSort} />
                <SortIndicatorTh label="Title" k="title" sort={appliedSort} />
                <SortIndicatorTh label="Company" k="company" sort={appliedSort} />
                <SortIndicatorTh label="Country" k="country" sort={appliedSort} />
                <SortIndicatorTh label="AuM" k="aum" sort={appliedSort} align="right" />
                <SortIndicatorTh label="Size" k="companySize" sort={appliedSort} align="right" />
                <Th>Focus</Th>
                <Th>Contact info</Th>
                <SortIndicatorTh label="Score" k="score" sort={appliedSort} align="right" />
              </tr>
              </thead>
              <tbody>
              {leadsLoading ? (
                Array.from({ length: 6 }).map((_, i) => (
                  <tr key={i} className="border-b border-border/60">
                    <td colSpan={10} className="px-4 py-4">
                      <div className="h-9 animate-pulse rounded-md bg-surface-muted" />
                    </td>
                  </tr>
                ))
              ) : items.length === 0 ? (
                <tr>
                  <td colSpan={10} className="py-16 text-center text-sm text-muted-foreground">
                    No leads match your filters.
                  </td>
                </tr>
              ) : (
                items.map((lead) => (
                  <LeadRow
                    key={lead.id}
                    lead={lead}
                    checked={shortlist.has(lead.id)}
                    onToggle={() => toggleShortlist(lead.id)}
                  />
                ))
              )}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          <div className="flex items-center justify-between border-t border-border bg-surface-muted/40 px-4 py-3">
            <p className="text-xs text-muted-foreground">
              Page <span className="font-medium text-foreground">{safePage + 1}</span> of {totalPages}
              <span className="ml-2 text-muted-foreground/70">· {PER_PAGE} per page</span>
            </p>
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                disabled={safePage === 0 || leadsLoading}
                onClick={() => setPage((p) => Math.max(0, p - 1))}
              >
                Previous
              </Button>
              <Button
                size="sm"
                disabled={safePage >= totalPages - 1 || leadsLoading}
                onClick={() => setPage((p) => p + 1)}
              >
                Next
              </Button>
            </div>
          </div>
        </div>
      </main>

      <ShortlistSheet
        open={shortlistOpen}
        onOpenChange={setShortlistOpen}
        ids={Array.from(shortlist)}
        onRemove={removeFromShortlist}
        onClear={clearShortlist}
        allowanceUsed={allowanceUsed}
        allowanceRemaining={allowanceRemaining}
      />
    </div>
    </Layout>
  );
}

/* ---------- Allowance ---------- */

function AllowanceMeter({ used, total, pct }: { used: number; total: number; pct: number }) {
  const remaining = total - used;
  return (
    <div className="hidden sm:flex flex-col gap-1 rounded-xl border border-border bg-surface-muted px-3 py-2 min-w-[180px]">
      <div className="flex items-center justify-between text-[11px]">
        <span className="text-muted-foreground">Allowance</span>
        <span className="tabular-nums">
          <span className="font-semibold text-foreground">{remaining}</span>
          <span className="text-muted-foreground"> / {total} left</span>
        </span>
      </div>
      <Progress value={pct} className="h-1.5" />
    </div>
  );
}

/* ---------- Shortlist Sheet ---------- */

function ShortlistSheet({
                          open,
                          onOpenChange,
                          ids,
                          onRemove,
                          onClear,
                          allowanceUsed,
                          allowanceRemaining,
                        }: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  ids: string[];
  onRemove: (id: string) => void;
  onClear: () => void;
  allowanceUsed: number;
  allowanceRemaining: number;
}) {
  const fetchByIds = useServerFn(getLeadsByIds);
  const [leads, setLeads] = useState<Lead[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<unknown>(null);

  const idsKey = JSON.stringify(ids.slice().sort());

  useEffect(() => {
    let mounted = true;

    if (!open || ids.length === 0) {
      setLeads([]);
      setLoading(false);
      setError(null);
      return () => { mounted = false; };
    }

    setLoading(true);
    setError(null);

    fetchByIds({ data: { ids } })
      // or with axios: axios.post("/api/leads/by-ids", { ids }).then(r => r.data)
      .then((res) => {
        if (!mounted) return;
        setLeads(res ?? []);
      })
      .catch((e) => {
        if (!mounted) return;
        setError(e);
      })
      .finally(() => {
        if (!mounted) return;
        setLoading(false);
      });

    return () => { mounted = false; };
  }, [open, idsKey]);


  const exportCsv = () => {
    const header = ["Name", "Title", "Company", "Country", "City", "Email", "Phone", "AuM (M EUR)", "Segment", "Score"];
    const rows = leads.map((l) => [
      l.name, l.title, l.company, l.country, l.city, l.email, l.phone, l.aum, l.segment, l.score,
    ]);
    const csv = [header, ...rows]
      .map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(","))
      .join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `shortlist-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="right" className="flex w-full flex-col gap-0 p-0 sm:max-w-lg">
        <SheetHeader className="border-b border-border px-6 py-4">
          <SheetTitle className="font-display">Your shortlist</SheetTitle>
          <SheetDescription>
            Review and edit your selected leads before exporting.
          </SheetDescription>
          <div className="mt-3 flex items-center justify-between rounded-lg bg-surface-muted px-3 py-2 text-xs">
            <span className="text-muted-foreground">
              <span className="font-semibold text-foreground">{allowanceUsed}</span> selected ·{" "}
              <span className="font-semibold text-foreground">{allowanceRemaining}</span> remaining in allowance
            </span>
            {ids.length > 0 && (
              <button
                onClick={onClear}
                className="text-muted-foreground hover:text-destructive transition-colors"
              >
                Clear all
              </button>
            )}
          </div>
        </SheetHeader>

        <div className="flex-1 overflow-y-auto px-3 py-3">
          {ids.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center text-sm text-muted-foreground py-16">
              <Download className="mb-3 h-8 w-8 opacity-30" />
              No leads in your shortlist yet.
              <span className="mt-1 text-xs">Tick rows in the table to add them here.</span>
            </div>
          ) : q.isLoading ? (
            <div className="space-y-2 p-2">
              {Array.from({ length: Math.min(6, ids.length) }).map((_, i) => (
                <div key={i} className="h-14 animate-pulse rounded-md bg-surface-muted" />
              ))}
            </div>
          ) : (
            <ul className="space-y-1.5">
              {leads.map((l) => (
                <li
                  key={l.id}
                  className="group flex items-start justify-between gap-3 rounded-lg border border-border/60 bg-surface px-3 py-2.5 hover:border-border"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-medium text-sm truncate">{l.name}</span>
                      <span className="text-[10px] text-muted-foreground">·</span>
                      <span className="text-xs text-muted-foreground truncate">{l.title}</span>
                    </div>
                    <div className="mt-0.5 flex items-center gap-1.5 text-xs text-muted-foreground">
                      <Building2 className="h-3 w-3 shrink-0" />
                      <span className="truncate">{l.company}</span>
                      <span className="text-muted-foreground/50">·</span>
                      <span>{l.country}</span>
                    </div>
                  </div>
                  <button
                    onClick={() => onRemove(l.id)}
                    className="rounded-md p-1.5 text-muted-foreground opacity-0 transition-opacity hover:bg-destructive/10 hover:text-destructive group-hover:opacity-100"
                    title="Remove"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        <SheetFooter className="border-t border-border bg-surface-muted/40 px-6 py-4 sm:flex-row sm:justify-between sm:space-x-0">
          <span className="text-xs text-muted-foreground self-center">
            {ids.length} {ids.length === 1 ? "lead" : "leads"} ready
          </span>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" onClick={() => onOpenChange(false)}>
              Keep editing
            </Button>
            <Button
              size="sm"
              className="gap-2"
              disabled={ids.length === 0 || q.isLoading}
              onClick={exportCsv}
            >
              <Download className="h-4 w-4" /> Export CSV
            </Button>
          </div>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}

/* ---------- Subcomponents ---------- */

function Th({ children, className }: { children?: React.ReactNode; className?: string }) {
  return <th className={cn("px-4 py-3 text-left font-medium", className)}>{children}</th>;
}

const SORT_LABELS: Record<LeadsSortKey, string> = {
  name: "Name",
  title: "Title",
  company: "Company",
  country: "Country",
  aum: "AuM",
  companySize: "Company size",
  score: "Score",
};

const SORT_DEFAULT_DIR: Record<LeadsSortKey, LeadsSortDir> = {
  name: "asc",
  title: "asc",
  company: "asc",
  country: "asc",
  aum: "desc",
  companySize: "desc",
  score: "desc",
};

function SortIndicatorTh({
                           label,
                           k,
                           sort,
                           align = "left",
                         }: {
  label: string;
  k: LeadsSortKey;
  sort: SortState;
  align?: "left" | "right";
}) {
  const active = sort.key === k;
  return (
    <th className="px-4 py-3 font-medium">
      <span
        className={cn(
          "inline-flex items-center gap-1.5",
          align === "right" && "ml-auto flex",
          active ? "text-foreground" : "text-muted-foreground",
        )}
      >
        {label}
        {active &&
          (sort.dir === "asc" ? (
            <ArrowUp className="h-3 w-3" />
          ) : (
            <ArrowDown className="h-3 w-3" />
          ))}
      </span>
    </th>
  );
}

function SortFilter({
                      value,
                      onChange,
                    }: {
  value: SortState;
  onChange: (v: SortState) => void;
}) {
  const keys = Object.keys(SORT_LABELS) as LeadsSortKey[];
  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button variant="outline" size="sm" className="h-8 gap-1.5 rounded-full border-dashed text-xs">
          <ArrowUpDown className="h-3 w-3" />
          Sort: <span className="font-semibold text-foreground">{SORT_LABELS[value.key]}</span>
          {value.dir === "asc" ? <ArrowUp className="h-3 w-3" /> : <ArrowDown className="h-3 w-3" />}
          <ChevronDown className="h-3 w-3 opacity-60" />
        </Button>
      </PopoverTrigger>
      <PopoverContent align="start" className="w-56 p-1">
        {keys.map((k) => {
          const active = value.key === k;
          return (
            <button
              key={k}
              onClick={() =>
                onChange(
                  active
                    ? { key: k, dir: value.dir === "asc" ? "desc" : "asc" }
                    : { key: k, dir: SORT_DEFAULT_DIR[k] },
                )
              }
              className={cn(
                "flex w-full items-center justify-between rounded-md px-2.5 py-1.5 text-sm hover:bg-muted",
                active && "bg-muted/60",
              )}
            >
              <span>{SORT_LABELS[k]}</span>
              {active &&
                (value.dir === "asc" ? (
                  <ArrowUp className="h-3.5 w-3.5 text-primary" />
                ) : (
                  <ArrowDown className="h-3.5 w-3.5 text-primary" />
                ))}
            </button>
          );
        })}
      </PopoverContent>
    </Popover>
  );
}

function LeadRow({
                   lead, checked, onToggle,
                 }: {
  lead: Lead;
  checked: boolean;
  onToggle: () => void;
}) {
  return (
    <tr
      className={cn(
        "group border-b border-border/60 transition-colors",
        checked ? "bg-primary/[0.04]" : "hover:bg-surface-muted/60",
      )}
    >
      <td className="px-4 py-3.5 align-top">
        <Checkbox checked={checked} onCheckedChange={onToggle} />
      </td>
      <td className="px-4 py-3.5 align-top">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-primary/15 to-chart-2/20 text-xs font-semibold text-foreground">
            {lead.name.split(" ").map((s) => s[0]).slice(0, 2).join("")}
          </div>
          <div className="min-w-0">
            <div className="font-medium text-foreground truncate">{lead.name}</div>
            <div className="text-xs text-muted-foreground truncate">{lead.city}</div>
          </div>
        </div>
      </td>
      <td className="px-4 py-3.5 align-top text-foreground/90">{lead.title}</td>
      <td className="px-4 py-3.5 align-top">
        <div className="flex items-center gap-1.5">
          <Building2 className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
          <span className="truncate font-medium">{lead.company}</span>
        </div>
        <Badge variant="secondary" className="mt-1 text-[10px] font-normal">
          {lead.segment}
        </Badge>
      </td>
      <td className="px-4 py-3.5 align-top text-foreground/90">{lead.country}</td>
      <td className="px-4 py-3.5 align-top text-right tabular-nums font-medium">{fmtAum(lead.aum)}</td>
      <td className="px-4 py-3.5 align-top text-right tabular-nums text-muted-foreground">{fmtSize(lead.companySize)}</td>
      <td className="px-4 py-3.5 align-top">
        <div className="flex flex-wrap gap-1 max-w-[180px]">
          {lead.allocationFocus.map((f) => (
            <span
              key={f}
              className="inline-flex items-center rounded-md border border-border bg-surface-muted px-1.5 py-0.5 text-[10px] font-medium text-foreground/80"
            >
              {f}
            </span>
          ))}
        </div>
      </td>
      <td className="px-4 py-3.5 align-top">
        <div className="flex items-center gap-1.5 text-muted-foreground">
          <span title={lead.locked ? "Locked — unlock to reveal" : "Unlocked"}>
            {lead.locked ? <Lock className="h-3.5 w-3.5" /> : <Unlock className="h-3.5 w-3.5 text-success" />}
          </span>
          <a href={`mailto:${lead.email}`} className="rounded p-1 hover:bg-muted hover:text-foreground" title={lead.locked ? maskEmail(lead.email) : lead.email}>
            <Mail className="h-3.5 w-3.5" />
          </a>
          <a href={`tel:${lead.phone}`} className="rounded p-1 hover:bg-muted hover:text-foreground" title={lead.locked ? maskPhone(lead.phone) : lead.phone}>
            <Phone className="h-3.5 w-3.5" />
          </a>
          <a href={lead.linkedinUrl} target="_blank" rel="noreferrer" className="rounded p-1 hover:bg-muted hover:text-foreground" title="LinkedIn">
            <Linkedin className="h-3.5 w-3.5" />
          </a>
        </div>
      </td>
      <td className="px-4 py-3.5 align-top text-right">
        <ScorePill score={lead.score} />
      </td>
    </tr>
  );
}

function ScorePill({ score }: { score: number }) {
  const tone =
    score >= 75
      ? "bg-success/15 text-success-foreground ring-success/30"
      : score >= 50
        ? "bg-primary/10 text-primary ring-primary/25"
        : "bg-muted text-muted-foreground ring-border";
  return (
    <span className={cn("inline-flex min-w-[2.5rem] items-center justify-center rounded-full px-2 py-0.5 text-xs font-semibold tabular-nums ring-1", tone)}>
      {score}
    </span>
  );
}

function MultiSelectFilter({
                             label, options, selected, onChange,
                           }: {
  label: string;
  options: string[];
  selected: string[];
  onChange: (v: string[]) => void;
}) {
  const toggle = (v: string) =>
    selected.includes(v) ? onChange(selected.filter((x) => x !== v)) : onChange([...selected, v]);
  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button variant="outline" size="sm" className="h-8 gap-1.5 rounded-full border-dashed text-xs">
          {label}
          {selected.length > 0 && (
            <span className="ml-1 rounded-full bg-primary/15 px-1.5 py-0.5 text-[10px] font-semibold text-primary">
              {selected.length}
            </span>
          )}
          <ChevronDown className="h-3 w-3 opacity-60" />
        </Button>
      </PopoverTrigger>
      <PopoverContent align="start" className="w-64 p-0">
        <div className="max-h-72 overflow-y-auto p-1">
          {options.map((opt) => {
            const on = selected.includes(opt);
            return (
              <button
                key={opt}
                onClick={() => toggle(opt)}
                className="flex w-full items-center justify-between rounded-md px-2.5 py-1.5 text-sm hover:bg-muted"
              >
                <span>{opt}</span>
                {on && <Check className="h-3.5 w-3.5 text-primary" />}
              </button>
            );
          })}
        </div>
        {selected.length > 0 && (
          <div className="border-t border-border p-1">
            <button
              onClick={() => onChange([])}
              className="w-full rounded-md px-2.5 py-1.5 text-xs text-muted-foreground hover:bg-muted"
            >
              Clear
            </button>
          </div>
        )}
      </PopoverContent>
    </Popover>
  );
}

function AumFilter({ value, onChange }: { value: [number, number]; onChange: (v: [number, number]) => void }) {
  const active = value[0] !== 0 || value[1] !== 50000;
  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button variant="outline" size="sm" className="h-8 gap-1.5 rounded-full border-dashed text-xs">
          AuM
          {active && (
            <span className="ml-1 rounded-full bg-primary/15 px-1.5 py-0.5 text-[10px] font-semibold text-primary">
              {fmtAum(value[0])}–{fmtAum(value[1])}
            </span>
          )}
          <ChevronDown className="h-3 w-3 opacity-60" />
        </Button>
      </PopoverTrigger>
      <PopoverContent align="start" className="w-72 p-4">
        <div className="mb-3 flex items-center justify-between text-xs">
          <span className="font-medium">AuM range</span>
          <span className="tabular-nums text-muted-foreground">
            {fmtAum(value[0])} – {fmtAum(value[1])}
          </span>
        </div>
        <Slider
          value={value}
          min={0}
          max={50000}
          step={500}
          onValueChange={(v) => onChange([v[0], v[1]] as [number, number])}
        />
      </PopoverContent>
    </Popover>
  );
}

function LockFilter({
                      value, onChange,
                    }: {
  value: "all" | "locked" | "unlocked";
  onChange: (v: "all" | "locked" | "unlocked") => void;
}) {
  const opts: { v: "all" | "locked" | "unlocked"; label: string }[] = [
    { v: "all", label: "All" },
    { v: "unlocked", label: "Unlocked" },
    { v: "locked", label: "Locked" },
  ];
  return (
    <div className="inline-flex h-8 items-center rounded-full border border-border bg-surface p-0.5 text-xs">
      {opts.map((o) => (
        <button
          key={o.v}
          onClick={() => onChange(o.v)}
          className={cn(
            "rounded-full px-2.5 py-1 transition-colors",
            value === o.v ? "bg-primary text-primary-foreground shadow-sm" : "text-muted-foreground hover:text-foreground",
          )}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

// quiet unused import warnings
void ExternalLink;
void SheetTrigger;
