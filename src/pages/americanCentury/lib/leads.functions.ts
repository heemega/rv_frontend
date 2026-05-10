import { createServerFn } from "@tanstack/react-start";
import { MOCK_LEADS, type Lead } from "./mock-leads";

export type LeadsSortKey =
  | "name"
  | "title"
  | "company"
  | "country"
  | "aum"
  | "companySize"
  | "score";
export type LeadsSortDir = "asc" | "desc";

export type LeadsQuery = {
  query: string;
  countries: string[];
  segments: string[];
  titles: string[];
  focus: string[];
  aumRange: [number, number];
  lock: "all" | "locked" | "unlocked";
  sortKey: LeadsSortKey;
  sortDir: LeadsSortDir;
  page: number;
  perPage: number;
};

export type LeadsResponse = {
  items: Lead[];
  total: number;
  page: number;
  perPage: number;
  totalPages: number;
};

// Allowance is mocked here; in real life this comes from the user's account.
export const TOTAL_ALLOWANCE = 300;

export const getLeads = createServerFn({ method: "POST" })
  .inputValidator((data: LeadsQuery) => data)
  .handler(async ({ data }): Promise<LeadsResponse> => {
    // Simulate network latency
    await new Promise((r) => setTimeout(r, 250));

    const q = data.query.trim().toLowerCase();
    const filtered = MOCK_LEADS.filter((l) => {
      if (q) {
        const hay = `${l.name} ${l.title} ${l.company} ${l.email} ${l.city} ${l.country} ${l.segment}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      if (data.countries.length && !data.countries.includes(l.country)) return false;
      if (data.segments.length && !data.segments.includes(l.segment)) return false;
      if (data.titles.length && !data.titles.includes(l.title)) return false;
      if (data.focus.length && !l.allocationFocus.some((f) => data.focus.includes(f))) return false;
      if (l.aum < data.aumRange[0] || l.aum > data.aumRange[1]) return false;
      if (data.lock === "locked" && !l.locked) return false;
      if (data.lock === "unlocked" && l.locked) return false;
      return true;
    });

    // Sort the FULL filtered set on the server, then paginate.
    filtered.sort((a, b) => {
      const av = a[data.sortKey];
      const bv = b[data.sortKey];
      if (typeof av === "number" && typeof bv === "number") {
        return data.sortDir === "asc" ? av - bv : bv - av;
      }
      const as = String(av).toLowerCase();
      const bs = String(bv).toLowerCase();
      return data.sortDir === "asc" ? as.localeCompare(bs) : bs.localeCompare(as);
    });

    const total = filtered.length;
    const totalPages = Math.max(1, Math.ceil(total / data.perPage));
    const safePage = Math.min(Math.max(0, data.page), totalPages - 1);
    const items = filtered.slice(safePage * data.perPage, safePage * data.perPage + data.perPage);

    return { items, total, page: safePage, perPage: data.perPage, totalPages };
  });

// Lookup a batch of leads by id — used to render the shortlist (which can
// include leads from any page).
export const getLeadsByIds = createServerFn({ method: "POST" })
  .inputValidator((data: { ids: string[] }) => data)
  .handler(async ({ data }): Promise<Lead[]> => {
    const set = new Set(data.ids);
    return MOCK_LEADS.filter((l) => set.has(l.id));
  });
