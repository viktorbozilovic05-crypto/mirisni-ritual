export const STORAGE_KEY = "kolekcija-parfema:v1";

export const CONCENTRATIONS = [
  "Extrait de Parfum",
  "Eau de Parfum",
  "Eau de Toilette",
  "Eau de Cologne",
  "Eau Fraîche",
] as const;
export const SEASONS = ["Proleće", "Leto", "Jesen", "Zima", "Sve sezone"] as const;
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
  season: Season;
  time: TimeOfDay;
  percent: number;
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

function parsePerfume(raw: unknown): Perfume | null {
  if (typeof raw !== "object" || raw === null) return null;
  const r = raw as Record<string, unknown>;
  const id = r["id"];
  const name = r["name"];
  const brand = r["brand"];
  const concentration = r["concentration"];
  const season = r["season"];
  const time = r["time"];
  const note = r["note"];
  if (typeof id !== "string" || typeof name !== "string" || typeof brand !== "string") return null;
  if (!isOneOf(CONCENTRATIONS, concentration)) return null;
  if (!isOneOf(SEASONS, season)) return null;
  if (!isOneOf(TIMES, time)) return null;
  return {
    id,
    name,
    brand,
    concentration,
    season,
    time,
    percent: clampPercent(Number(r["percent"])),
    note: typeof note === "string" ? note : "",
  };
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

export function createPerfume(input: PerfumeInput): Perfume {
  return {
    ...input,
    id: crypto.randomUUID(),
    name: input.name.trim(),
    brand: input.brand.trim(),
    note: input.note.trim(),
    percent: clampPercent(input.percent),
  };
}

export const SAMPLE_PERFUMES: PerfumeInput[] = [
  {
    name: "Terre d'Hermès",
    brand: "Hermès",
    concentration: "Eau de Toilette",
    season: "Jesen",
    time: "dan",
    percent: 72,
    note: "Zemljan i citrusni, odličan za kancelariju.",
  },
  {
    name: "Bleu de Chanel",
    brand: "Chanel",
    concentration: "Eau de Parfum",
    season: "Sve sezone",
    time: "oba",
    percent: 45,
    note: "Siguran izbor za svaku priliku.",
  },
  {
    name: "Acqua di Giò",
    brand: "Giorgio Armani",
    concentration: "Eau de Toilette",
    season: "Leto",
    time: "dan",
    percent: 12,
    note: "Svež i morski — treba uskoro dopuniti.",
  },
  {
    name: "Tobacco Vanille",
    brand: "Tom Ford",
    concentration: "Eau de Parfum",
    season: "Zima",
    time: "veče",
    percent: 90,
    note: "Topao i sladak, za hladne večeri.",
  },
];
