export type Lead = {
  id: string;
  name: string;
  title: string;
  company: string;
  country: string;
  city: string;
  email: string;
  phone: string;
  linkedinUrl: string;
  aum: number; // in millions EUR
  aumCurrency: string;
  companySize: number;
  segment: string;
  allocationFocus: string[];
  locked: boolean;
  score: number;
};

const FIRST = ["Aino", "Lars", "Mikael", "Sofia", "Erik", "Liisa", "Anders", "Karin", "Jens", "Maria", "Olav", "Henrik", "Astrid", "Niklas", "Elina", "Petter", "Ingrid", "Rasmus", "Saga", "Tobias", "Freja", "Magnus", "Emilia", "Kasper"];
const LAST = ["Virtanen", "Andersen", "Lindberg", "Holm", "Nilsson", "Korhonen", "Bergström", "Eriksen", "Lund", "Karlsson", "Mäkelä", "Solberg", "Dahl", "Nyström", "Jakobsen", "Salo", "Hassan", "Pettersen", "Halonen", "Berg"];
const COMPANIES = ["Nordic Capital Partners", "Helsinki Asset Mgmt", "Aurora Wealth", "Fjord Investments", "Saga Pensions", "Borealis Funds", "Skandia Advisory", "Polar Asset", "Midnight Sun Capital", "Vaasa Holdings", "Oslo Investment Group", "Copenhagen Equity", "Stockholm Bond House", "Tundra Capital", "Lapland Family Office", "Reykjavik Wealth", "Atlantic Pension Fund", "Baltic Trust", "Nordlys Asset", "Granit Capital"];
const TITLES = ["Portfolio Manager", "Fund Manager", "CIO", "Manager Selection", "Analyst"];
const COUNTRIES = ["Finland", "Sweden", "Norway", "Denmark"];
const CITIES: Record<string, string[]> = {
  Finland: ["Helsinki", "Espoo", "Tampere"],
  Sweden: ["Stockholm", "Gothenburg", "Malmö"],
  Norway: ["Oslo", "Bergen", "Trondheim"],
  Denmark: ["Copenhagen", "Aarhus", "Odense"],
};
const SEGMENTS = ["Asset Management", "Wealth Management", "Pension funds", "Insurance", "Family Office", "Private Banking", "Hedge Funds", "Mutual Funds"];
const FOCUS = ["Fixed Income", "ETF", "Equities", "Alternatives", "Multi-asset", "Digital assets"];

// Deterministic PRNG so SSR + client match
function mulberry32(seed: number) {
  return function () {
    let t = (seed += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const pick = <T,>(rng: () => number, arr: T[]) => arr[Math.floor(rng() * arr.length)];

export const MOCK_LEADS: Lead[] = (() => {
  const rng = mulberry32(42);
  const leads: Lead[] = [];
  for (let i = 0; i < 84; i++) {
    const first = pick(rng, FIRST);
    const last = pick(rng, LAST);
    const country = pick(rng, COUNTRIES);
    const city = pick(rng, CITIES[country]);
    const company = pick(rng, COMPANIES);
    const focusCount = 1 + Math.floor(rng() * 3);
    const focus = Array.from(new Set(Array.from({ length: focusCount }, () => pick(rng, FOCUS))));
    leads.push({
      id: `lead-${i + 1}`,
      name: `${first} ${last}`,
      title: pick(rng, TITLES),
      company,
      country,
      city,
      email: `${first.toLowerCase()}.${last.toLowerCase()}@${company.toLowerCase().replace(/[^a-z]/g, "")}.com`,
      phone: `+${[358, 46, 47, 45][COUNTRIES.indexOf(country)]} ${Math.floor(rng() * 900 + 100)} ${Math.floor(rng() * 9000 + 1000)}`,
      linkedinUrl: `https://linkedin.com/in/${first.toLowerCase()}-${last.toLowerCase()}`,
      aum: Math.round((rng() * 48000 + 50) * 10) / 10,
      aumCurrency: "EUR",
      companySize: [25, 60, 120, 300, 850, 2400, 6000][Math.floor(rng() * 7)],
      segment: pick(rng, SEGMENTS),
      allocationFocus: focus,
      locked: rng() > 0.35,
      score: Math.round(rng() * 100),
    });
  }
  return leads;
})();

export const ALL_COUNTRIES = COUNTRIES;
export const ALL_SEGMENTS = SEGMENTS;
export const ALL_FOCUS = FOCUS;
export const ALL_TITLES = TITLES;
