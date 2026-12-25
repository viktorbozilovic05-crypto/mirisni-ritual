import { describe, expect, it } from "vitest";

import {
  SAMPLE_PERFUMES,
  clampPercent,
  collectionStats,
  createPerfume,
  filterPerfumes,
  pickSuggestion,
  sortPerfumes,
  wearPerfume,
} from "@/lib/perfumes";

describe("procenat u bočici", () => {
  it("ostaje u opsegu 0–100", () => {
    expect(clampPercent(-20)).toBe(0);
    expect(clampPercent(250)).toBe(100);
    expect(clampPercent(37)).toBe(37);
    expect(clampPercent(Number.NaN)).toBe(0);
  });
});

describe("pretraga i filteri", () => {
  const list = SAMPLE_PERFUMES.map(createPerfume);
  const names = (r: typeof list) => r.map((p) => p.name).sort();

  it("pretraga gleda naziv i brend, bez obzira na velika slova i akcente", () => {
    expect(names(filterPerfumes(list, { query: "bleu", time: "svi", season: "sve" }))).toEqual([
      "Bleu de Chanel",
    ]);
    expect(names(filterPerfumes(list, { query: "HERMES", time: "svi", season: "sve" }))).toEqual([
      "Terre d'Hermès",
    ]);
    expect(names(filterPerfumes(list, { query: "tom ford", time: "svi", season: "sve" }))).toEqual([
      "Tobacco Vanille",
    ]);
  });

  it("filter po vremenu dana: Svi, Dan, Veče, Oba", () => {
    expect(filterPerfumes(list, { query: "", time: "svi", season: "sve" })).toHaveLength(4);
    expect(names(filterPerfumes(list, { query: "", time: "dan", season: "sve" }))).toEqual([
      "Acqua di Giò",
      "Bleu de Chanel",
      "Terre d'Hermès",
    ]);
    expect(names(filterPerfumes(list, { query: "", time: "veče", season: "sve" }))).toEqual([
      "Bleu de Chanel",
      "Tobacco Vanille",
    ]);
    expect(names(filterPerfumes(list, { query: "", time: "oba", season: "sve" }))).toEqual([
      "Bleu de Chanel",
    ]);
  });

  it("filter po sezoni i kombinacija sa pretragom", () => {
    expect(names(filterPerfumes(list, { query: "", time: "svi", season: "Leto" }))).toEqual([
      "Acqua di Giò",
    ]);
    expect(filterPerfumes(list, { query: "tom ford", time: "dan", season: "sve" })).toEqual([]);
  });
});

describe("nošenje i sortiranje", () => {
  const list = SAMPLE_PERFUMES.map(createPerfume);

  it("jedno nošenje skida 5% i ne ide ispod nule", () => {
    const [first] = list;
    if (!first) throw new Error("nema probnih parfema");
    expect(wearPerfume({ ...first, percent: 72 }).percent).toBe(67);
    expect(wearPerfume({ ...first, percent: 3 }).percent).toBe(0);
    expect(wearPerfume({ ...first, percent: 0 }).percent).toBe(0);
  });

  it("sortira po preostaloj količini i po nazivu", () => {
    expect(sortPerfumes(list, "najmanje").map((p) => p.percent)).toEqual([12, 45, 72, 90]);
    expect(sortPerfumes(list, "najvise").map((p) => p.percent)).toEqual([90, 72, 45, 12]);
    expect(sortPerfumes(list, "naziv").map((p) => p.name)).toEqual([
      "Acqua di Giò",
      "Bleu de Chanel",
      "Terre d'Hermès",
      "Tobacco Vanille",
    ]);
    expect(sortPerfumes(list, "dodato")).toEqual(list);
  });
});

describe("statistika kolekcije", () => {
  const list = SAMPLE_PERFUMES.map(createPerfume);

  it("daje ukupan broj, prosečan procenat i broj bočica ispod 20%", () => {
    expect(collectionStats(list)).toEqual({ count: 4, averagePercent: 55, lowCount: 1 });
  });

  it("bočica sa tačno 20% se ne broji, sa 19% se broji", () => {
    const [first] = list;
    if (!first) throw new Error("nema probnih parfema");
    expect(collectionStats([{ ...first, percent: 20 }]).lowCount).toBe(0);
    expect(collectionStats([{ ...first, percent: 19 }]).lowCount).toBe(1);
  });

  it("prazna kolekcija daje nule", () => {
    expect(collectionStats([])).toEqual({ count: 0, averagePercent: 0, lowCount: 0 });
  });
});

describe("predlog za danas", () => {
  const list = SAMPLE_PERFUMES.map(createPerfume);

  it("bira samo iz prosleđene (filtrirane) liste", () => {
    const summer = filterPerfumes(list, { query: "", time: "svi", season: "Leto" });
    for (const r of [0, 0.5, 0.99]) {
      expect(pickSuggestion(summer, null, () => r)?.name).toBe("Acqua di Giò");
    }
    expect(pickSuggestion([], null, () => 0)).toBeNull();
  });

  it("ponovno izvlačenje ne vraća isti parfem ako postoji drugi", () => {
    const [first] = list;
    if (!first) throw new Error("nema probnih parfema");
    for (const r of [0, 0.3, 0.6, 0.99]) {
      expect(pickSuggestion(list, first.id, () => r)?.id).not.toBe(first.id);
    }
    expect(pickSuggestion([first], first.id, () => 0)?.id).toBe(first.id);
  });
});
