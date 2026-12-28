import { describe, expect, it } from "vitest";

import {
  SAMPLE_PERFUMES,
  clampPercent,
  collectionStats,
  createPerfume,
  filterPerfumes,
  normalizeSeasons,
  parsePerfume,
  parseVolume,
  pickSuggestion,
  seasonLabel,
  sortPerfumes,
  toggleCompare,
  updatePerfume,
  volumeOptions,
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
    expect(
      names(filterPerfumes(list, { query: "leto-nema", time: "svi", season: "Leto" })),
    ).toEqual([]);
    expect(filterPerfumes(list, { query: "tom ford", time: "dan", season: "sve" })).toEqual([]);
  });
});

describe("više sezona po parfemu", () => {
  const list = SAMPLE_PERFUMES.map(createPerfume);
  const names = (r: typeof list) => r.map((p) => p.name).sort();
  const bySeason = (season: "Proleće" | "Leto" | "Jesen" | "Zima" | "Sve sezone") =>
    names(filterPerfumes(list, { query: "", time: "svi", season }));

  it("filter jedne sezone prikazuje i kombinacije i parfeme za sve sezone", () => {
    expect(bySeason("Zima")).toEqual(["Bleu de Chanel", "Terre d'Hermès", "Tobacco Vanille"]);
    expect(bySeason("Jesen")).toEqual(["Bleu de Chanel", "Terre d'Hermès"]);
    expect(bySeason("Leto")).toEqual(["Acqua di Giò", "Bleu de Chanel"]);
    expect(bySeason("Proleće")).toEqual(["Acqua di Giò", "Bleu de Chanel"]);
  });

  it("filter „Sve sezone“ prikazuje samo parfeme sa sve četiri sezone", () => {
    expect(bySeason("Sve sezone")).toEqual(["Bleu de Chanel"]);
  });

  it("bilo koja kombinacija je dozvoljena i ispisuje se redom kroz godinu", () => {
    expect(seasonLabel(["Zima", "Jesen"])).toBe("Jesen / Zima");
    expect(seasonLabel(["Jesen", "Proleće"])).toBe("Proleće / Jesen");
    expect(seasonLabel(["Leto"])).toBe("Leto");
    expect(seasonLabel(["Zima", "Leto", "Proleće", "Jesen"])).toBe("Sve sezone");
    expect(normalizeSeasons(["Zima", "Zima", "nepoznato"])).toEqual(["Zima"]);
  });

  it("stari zapis sa jednom sezonom ostaje čitljiv", () => {
    const old = {
      id: "1",
      name: "A",
      brand: "B",
      concentration: "Eau de Parfum",
      time: "dan",
      percent: 50,
      note: "",
    };
    expect(parsePerfume({ ...old, season: "Zima" })?.seasons).toEqual(["Zima"]);
    expect(parsePerfume({ ...old, season: "Sve sezone" })?.seasons).toEqual([
      "Proleće",
      "Leto",
      "Jesen",
      "Zima",
    ]);
    expect(parsePerfume({ ...old, seasons: ["Zima", "Jesen"] })?.seasons).toEqual([
      "Jesen",
      "Zima",
    ]);
    expect(parsePerfume({ ...old, seasons: [] })).toBeNull();
  });
});

describe("zapremina bočice", () => {
  const labels = (brand: string) => volumeOptions(brand).map((o) => o.label);
  const extra = (brand: string) =>
    volumeOptions(brand)
      .filter((o) => o.brand !== null)
      .map((o) => o.ml);
  const STANDARD = ["30 ml", "50 ml", "75 ml", "100 ml", "125 ml", "150 ml", "200 ml"];

  it("standardne zapremine su uvek ponuđene", () => {
    expect(labels("")).toEqual(STANDARD);
    expect(labels("Nepoznat brend")).toEqual(STANDARD);
    for (const l of STANDARD) expect(labels("Creed")).toContain(l);
  });

  it("brend otključava svoje zapremine sa oznakom, bez obzira na velika i mala slova", () => {
    expect(labels("armaf")).toContain("105 ml (Armaf)");
    expect(labels("  ARMAF ")).toContain("105 ml (Armaf)");
    expect(labels("tom ford")).toContain("250 ml (Tom Ford)");
  });

  it("svaki brend dobija baš svoje zapremine", () => {
    const expected: Record<string, number[]> = {
      Armaf: [105],
      Mancera: [60, 120],
      Montale: [60, 120],
      Dior: [60, 300],
      "Jean Paul Gaultier": [40],
      "Viktor & Rolf": [90, 180],
      "Maison Francis Kurkdjian": [35, 70],
      Lattafa: [80, 110],
      Afnan: [80, 110],
      "Carolina Herrera": [80, 110],
      "Paco Rabanne": [80, 110],
      "Tom Ford": [250],
      Creed: [65, 120, 500],
      "Yves Saint Laurent": [90],
      Versace: [90],
      "Giorgio Armani": [180],
    };
    for (const [brand, volumes] of Object.entries(expected)) {
      expect(extra(brand.toUpperCase()), brand).toEqual(volumes);
    }
  });

  it("ručni unos prihvata dekante i odbija besmislene vrednosti", () => {
    expect(parseVolume("5")).toBe(5);
    expect(parseVolume("7,5")).toBe(7.5);
    expect(parseVolume(10)).toBe(10);
    expect(parseVolume("")).toBeNull();
    expect(parseVolume("abc")).toBeNull();
    expect(parseVolume("0")).toBeNull();
    expect(parseVolume("5000")).toBeNull();
  });

  it("zapremina se čuva uz parfem, a stari zapis bez nje ostaje čitljiv", () => {
    const [first] = SAMPLE_PERFUMES;
    if (!first) throw new Error("nema probnih parfema");
    const saved = JSON.parse(JSON.stringify(createPerfume({ ...first, volumeMl: 105 }))) as unknown;
    expect(parsePerfume(saved)?.volumeMl).toBe(105);
    const old = {
      id: "1",
      name: "A",
      brand: "B",
      concentration: "Eau de Parfum",
      season: "Zima",
      time: "dan",
      percent: 50,
      occasion: "",
      note: "",
    };
    expect(parsePerfume(old)?.volumeMl).toBeNull();
  });
});

describe("izmena parfema", () => {
  it("menja podatke, a zadržava isti parfem", () => {
    const [first] = SAMPLE_PERFUMES;
    if (!first) throw new Error("nema probnih parfema");
    const original = createPerfume(first);
    const changed = updatePerfume(original, {
      ...first,
      name: " Novo ime ",
      volumeMl: 60,
      percent: 30,
    });
    expect(changed.id).toBe(original.id);
    expect(changed).toMatchObject({ name: "Novo ime", volumeMl: 60, percent: 30 });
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
    const summer = filterPerfumes(list, { query: "acqua", time: "svi", season: "Leto" });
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

describe("poređenje", () => {
  it("dozvoljava najviše dva označena parfema", () => {
    expect(toggleCompare([], "a")).toEqual(["a"]);
    expect(toggleCompare(["a"], "b")).toEqual(["a", "b"]);
    expect(toggleCompare(["a", "b"], "c")).toEqual(["a", "b"]);
  });

  it("ponovni izbor skida oznaku i oslobađa mesto", () => {
    expect(toggleCompare(["a", "b"], "a")).toEqual(["b"]);
    expect(toggleCompare(toggleCompare(["a", "b"], "a"), "c")).toEqual(["b", "c"]);
  });
});

describe("prilika", () => {
  const base = SAMPLE_PERFUMES[0]!;

  it("čuva se uz parfem, bez razmaka na krajevima", () => {
    expect(createPerfume({ ...base, occasion: "  Izlazak, hladne večeri " }).occasion).toBe(
      "Izlazak, hladne večeri",
    );
    const saved = createPerfume({ ...base, occasion: "" });
    expect(updatePerfume(saved, { ...base, occasion: "Svaki dan, posao" }).occasion).toBe(
      "Svaki dan, posao",
    );
  });

  it("nije obavezna, a stari zapis bez nje i dalje važi", () => {
    expect(createPerfume({ ...base, occasion: "" }).occasion).toBe("");
    const { occasion: _omit, ...old } = createPerfume(base);
    expect(parsePerfume(old)?.occasion).toBe("");
    expect(parsePerfume({ ...old, occasion: "Posao" })?.occasion).toBe("Posao");
  });
});
