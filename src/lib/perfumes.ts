export const STORAGE_KEY = "kolekcija-parfema:v1";

export const CONCENTRATIONS = [
  "Extrait de Parfum",
  "Eau de Parfum",
  "Eau de Toilette",
  "Eau de Cologne",
  "Eau Fraîche",
] as const;
export const SEASONS = ["Proleće", "Leto", "Jesen", "Zima"] as const;
/** Naziv za parfem kome su označene sve četiri sezone. */
export const ALL_YEAR = "Sve sezone";
export const TIMES = ["dan", "veče", "oba"] as const;

export type Concentration = (typeof CONCENTRATIONS)[number];
export type Season = (typeof SEASONS)[number];
export type TimeOfDay = (typeof TIMES)[number];

export const TIME_LABELS: Record<TimeOfDay, string> = {
  dan: "Dan",
  veče: "Veče",
  oba: "Dan i veče",
};

export interface Perfume {
  id: string;
  name: string;
  brand: string;
  concentration: Concentration;
  /** Bar jedna sezona, bez duplikata, redom kroz godinu. */
  seasons: Season[];
  time: TimeOfDay;
  percent: number;
  /** Zapremina bočice u ml; null kod parfema sačuvanih pre uvođenja zapremine. */
  volumeMl: number | null;
  /** Za koju priliku se nosi (slobodan tekst); prazno kad nije upisano. */
  occasion: string;
  note: string;
}

export type PerfumeInput = Omit<Perfume, "id">;

/** Količina u bočici je uvek ceo broj između 0 i 100. */
export function clampPercent(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.min(100, Math.max(0, Math.round(value)));
}

export function levelLabel(percent: number): string {
  if (percent <= 0) return "Prazno";
  if (percent <= 15) return "Pri kraju";
  if (percent <= 50) return "Ispod polovine";
  if (percent < 100) return "Dosta preostalo";
  return "Puna bočica";
}

function isOneOf<T extends string>(list: readonly T[], value: unknown): value is T {
  return typeof value === "string" && (list as readonly string[]).includes(value);
}

/**
 * Sređuje listu sezona: izbacuje nepoznate i duple vrednosti i ređa ih kroz godinu.
 * Prihvata i stari zapis sa jednom sezonom kao tekstom („Zima“ ili „Sve sezone“).
 */
export function normalizeSeasons(value: unknown): Season[] {
  const raw: unknown[] = Array.isArray(value) ? value : [value];
  if (raw.includes(ALL_YEAR)) return [...SEASONS];
  return SEASONS.filter((s) => raw.includes(s));
}

/** „Jesen / Zima“; kad su označene sve četiri sezone piše „Sve sezone“. */
export function seasonLabel(seasons: readonly Season[]): string {
  const ordered = normalizeSeasons(seasons);
  return ordered.length === SEASONS.length ? ALL_YEAR : ordered.join(" / ");
}

/** Standardne zapremine (ml) koje su uvek ponuđene u izboru. */
export const STANDARD_VOLUMES = [30, 50, 75, 100, 125, 150, 200] as const;
export const DEFAULT_VOLUME = 100;
export const MIN_VOLUME = 0.5;
export const MAX_VOLUME = 1000;

/** Zapremine specifične za brend; `aliases` su drugi uobičajeni načini pisanja. */
const BRAND_VOLUMES: { brand: string; aliases?: string[]; volumes: number[] }[] = [
  { brand: "Armaf", volumes: [105] },
  { brand: "Mancera", volumes: [60, 120] },
  { brand: "Montale", volumes: [60, 120] },
  { brand: "Dior", aliases: ["Christian Dior"], volumes: [60, 300] },
  { brand: "Jean Paul Gaultier", aliases: ["JPG"], volumes: [40] },
  { brand: "Viktor & Rolf", aliases: ["Viktor and Rolf", "Viktor i Rolf"], volumes: [90, 180] },
  { brand: "Maison Francis Kurkdjian", aliases: ["MFK", "Francis Kurkdjian"], volumes: [35, 70] },
  { brand: "Lattafa", volumes: [80, 110] },
  { brand: "Afnan", volumes: [80, 110] },
  { brand: "Carolina Herrera", volumes: [80, 110] },
  { brand: "Paco Rabanne", aliases: ["Rabanne"], volumes: [80, 110] },
  { brand: "Tom Ford", volumes: [250] },
  { brand: "Creed", volumes: [65, 120, 500] },
  { brand: "Yves Saint Laurent", aliases: ["YSL", "Saint Laurent"], volumes: [90] },
  { brand: "Versace", volumes: [90] },
  { brand: "Giorgio Armani", aliases: ["Armani"], volumes: [180] },
];

/** Ključ brenda: bez velikih slova, akcenata, razmaka i znakova („Viktor&Rolf“ = „viktor & rolf“). */
function brandKey(value: string): string {
  return normalizeText(value).replace(/[^a-z0-9]/g, "");
}

export interface VolumeOption {
  ml: number;
  /** Naziv brenda kad je zapremina specifična za njega; null za standardne. */
  brand: string | null;
  label: string;
}

/** „100 ml“, „7,5 ml“. */
export function formatVolume(ml: number): string {
  return `${String(ml).replace(".", ",")} ml`;
}

/** Standardne zapremine i, za prepoznat brend, njegove dodatne — poređane od najmanje. */
export function volumeOptions(brandName: string): VolumeOption[] {
  const key = brandKey(brandName);
  const match =
    key === ""
      ? undefined
      : BRAND_VOLUMES.find((b) => [b.brand, ...(b.aliases ?? [])].some((n) => brandKey(n) === key));
  const options: VolumeOption[] = STANDARD_VOLUMES.map((ml) => ({
    ml,
    brand: null,
    label: formatVolume(ml),
  }));
  for (const ml of match?.volumes ?? []) {
    if (options.some((o) => o.ml === ml)) continue;
    options.push({
      ml,
      brand: match?.brand ?? null,
      label: `${formatVolume(ml)} (${match?.brand ?? ""})`,
    });
  }
  return options.sort((a, b) => a.ml - b.ml);
}

/** Čita zapreminu iz broja ili teksta („7,5“); null ako nije između 0,5 i 1000 ml. */
export function parseVolume(value: unknown): number | null {
  const n =
    typeof value === "number"
      ? value
      : typeof value === "string" && value.trim() !== ""
        ? Number(value.trim().replace(",", "."))
        : Number.NaN;
  if (!Number.isFinite(n)) return null;
  const rounded = Math.round(n * 10) / 10;
  return rounded >= MIN_VOLUME && rounded <= MAX_VOLUME ? rounded : null;
}

export function parsePerfume(raw: unknown): Perfume | null {
  if (typeof raw !== "object" || raw === null) return null;
  const r = raw as Record<string, unknown>;
  const id = r["id"];
  const name = r["name"];
  const brand = r["brand"];
  const concentration = r["concentration"];
  const seasons = normalizeSeasons(r["seasons"] ?? r["season"]);
  const time = r["time"];
  const note = r["note"];
  const occasion = r["occasion"];
  if (typeof id !== "string" || typeof name !== "string" || typeof brand !== "string") return null;
  if (!isOneOf(CONCENTRATIONS, concentration)) return null;
  if (seasons.length === 0) return null;
  if (!isOneOf(TIMES, time)) return null;
  return {
    id,
    name,
    brand,
    concentration,
    seasons,
    time,
    percent: clampPercent(Number(r["percent"])),
    volumeMl: parseVolume(r["volumeMl"]),
    occasion: typeof occasion === "string" ? occasion : "",
    note: typeof note === "string" ? note : "",
  };
}

export const ALL_TIMES = "svi";
export const ALL_SEASONS = "sve";
export type TimeFilter = TimeOfDay | typeof ALL_TIMES;
/** Izbori u filteru sezone: četiri sezone i „Sve sezone“. */
export const SEASON_FILTERS = [...SEASONS, ALL_YEAR] as const;
export type SeasonFilter = (typeof SEASON_FILTERS)[number] | typeof ALL_SEASONS;

export interface PerfumeFilters {
  query: string;
  time: TimeFilter;
  season: SeasonFilter;
}

export function toTimeFilter(value: unknown): TimeFilter {
  return isOneOf(TIMES, value) ? value : ALL_TIMES;
}

export function toSeasonFilter(value: unknown): SeasonFilter {
  return isOneOf(SEASON_FILTERS, value) ? value : ALL_SEASONS;
}

/** Poređenje teksta bez razlike u veličini slova i dijakritici (Hermès = hermes). */
function normalizeText(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}

/**
 * Pretraga gleda naziv i brend. Filteri „Dan“ i „Veče“ prikazuju i parfeme
 * označene kao „oba“; filter „Oba“ prikazuje samo njih. Filter jedne sezone prikazuje
 * svaki parfem kome je ta sezona označena (i one za sve sezone); „Sve sezone“ samo
 * parfeme sa sve četiri.
 */
export function filterPerfumes(list: Perfume[], filters: PerfumeFilters): Perfume[] {
  const q = normalizeText(filters.query);
  return list.filter((p) => {
    if (filters.time !== ALL_TIMES && p.time !== filters.time && p.time !== "oba") return false;
    if (filters.season === ALL_YEAR) {
      if (p.seasons.length < SEASONS.length) return false;
    } else if (filters.season !== ALL_SEASONS && !p.seasons.includes(filters.season)) {
      return false;
    }
    if (q === "") return true;
    return normalizeText(p.name).includes(q) || normalizeText(p.brand).includes(q);
  });
}

/** Koliko procenata skida jedno nošenje (brzo dugme na kartici). */
export const WEAR_STEP = 5;

export function wearPerfume(perfume: Perfume): Perfume {
  return { ...perfume, percent: clampPercent(perfume.percent - WEAR_STEP) };
}

export const SORTS = ["dodato", "najmanje", "najvise", "naziv"] as const;
export type SortOrder = (typeof SORTS)[number];

export const SORT_LABELS: Record<SortOrder, string> = {
  dodato: "Najnovije prvo",
  najmanje: "Najmanje preostalo",
  najvise: "Najviše preostalo",
  naziv: "Naziv A–Š",
};

export function toSortOrder(value: unknown): SortOrder {
  return isOneOf(SORTS, value) ? value : "dodato";
}

/** Vraća novu listu; „dodato“ zadržava redosled čuvanja (najnoviji prvi). */
export function sortPerfumes(list: Perfume[], order: SortOrder): Perfume[] {
  const byName = (a: Perfume, b: Perfume) => a.name.localeCompare(b.name, "sr-Latn");
  const copy = [...list];
  if (order === "naziv") return copy.sort(byName);
  if (order === "najmanje") return copy.sort((a, b) => a.percent - b.percent || byName(a, b));
  if (order === "najvise") return copy.sort((a, b) => b.percent - a.percent || byName(a, b));
  return copy;
}

/** Statistika broji bočice strogo ispod ove granice (odvojeno od crvene oznake na 15%). */
export const LOW_STOCK_BELOW = 20;

export interface CollectionStats {
  count: number;
  averagePercent: number;
  lowCount: number;
}

export function collectionStats(list: Perfume[]): CollectionStats {
  const count = list.length;
  const total = list.reduce((sum, p) => sum + p.percent, 0);
  return {
    count,
    averagePercent: count === 0 ? 0 : Math.round(total / count),
    lowCount: list.filter((p) => p.percent < LOW_STOCK_BELOW).length,
  };
}

/**
 * Nasumično bira jedan parfem iz liste. Pri ponovnom izvlačenju preskače
 * trenutni predlog kad god postoji bar još jedan kandidat.
 */
export function pickSuggestion(
  list: Perfume[],
  currentId: string | null = null,
  random: () => number = Math.random,
): Perfume | null {
  const others = list.filter((p) => p.id !== currentId);
  const pool = others.length > 0 ? others : list;
  return pool[Math.floor(random() * pool.length)] ?? null;
}

// Najviše dva parfema mogu biti označena za poređenje.
export const MAX_COMPARE = 2;

// Označava ili skida oznaku; treći parfem se ne dodaje dok se jedno mesto ne oslobodi.
export function toggleCompare(ids: readonly string[], id: string): string[] {
  if (ids.includes(id)) return ids.filter((x) => x !== id);
  if (ids.length >= MAX_COMPARE) return [...ids];
  return [...ids, id];
}

export function loadPerfumes(): Perfume[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const data: unknown = JSON.parse(raw);
    if (!Array.isArray(data)) return [];
    return data.map(parsePerfume).filter((p): p is Perfume => p !== null);
  } catch {
    return [];
  }
}

export function savePerfumes(list: Perfume[]): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
  } catch {
    // Skladište pregledača nije dostupno; lista ostaje samo u memoriji.
  }
}

/** Izmena postojećeg parfema: isti identitet i mesto u listi, novi podaci. */
export function updatePerfume(perfume: Perfume, input: PerfumeInput): Perfume {
  return { ...createPerfume(input), id: perfume.id };
}

export function createPerfume(input: PerfumeInput): Perfume {
  return {
    ...input,
    id: crypto.randomUUID(),
    name: input.name.trim(),
    brand: input.brand.trim(),
    occasion: input.occasion.trim(),
    note: input.note.trim(),
    percent: clampPercent(input.percent),
    seasons: normalizeSeasons(input.seasons),
    volumeMl: parseVolume(input.volumeMl),
  };
}

export const SAMPLE_PERFUMES: PerfumeInput[] = [
  {
    name: "Terre d'Hermès",
    brand: "Hermès",
    concentration: "Eau de Toilette",
    seasons: ["Jesen", "Zima"],
    time: "dan",
    percent: 72,
    volumeMl: 100,
    occasion: "Posao, svaki dan",
    note: "Zemljan i citrusni, odličan za kancelariju.",
  },
  {
    name: "Bleu de Chanel",
    brand: "Chanel",
    concentration: "Eau de Parfum",
    seasons: [...SEASONS],
    time: "oba",
    percent: 45,
    volumeMl: 100,
    occasion: "Svaki dan, izlazak",
    note: "Siguran izbor za svaku priliku.",
  },
  {
    name: "Acqua di Giò",
    brand: "Giorgio Armani",
    concentration: "Eau de Toilette",
    seasons: ["Proleće", "Leto"],
    time: "dan",
    percent: 12,
    volumeMl: 100,
    occasion: "Letnji dani, more",
    note: "Svež i morski — treba uskoro dopuniti.",
  },
  {
    name: "Tobacco Vanille",
    brand: "Tom Ford",
    concentration: "Eau de Parfum",
    seasons: ["Zima"],
    time: "veče",
    percent: 90,
    volumeMl: 50,
    occasion: "Izlazak, hladne večeri",
    note: "Topao i sladak, za hladne večeri.",
  },
];
