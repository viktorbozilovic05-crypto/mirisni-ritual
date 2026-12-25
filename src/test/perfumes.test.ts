import { describe, expect, it } from "vitest";

import { SAMPLE_PERFUMES, clampPercent, createPerfume, filterPerfumes } from "@/lib/perfumes";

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
