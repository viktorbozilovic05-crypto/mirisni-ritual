import { describe, expect, it } from "vitest";

import { clampPercent } from "@/lib/perfumes";

describe("procenat u bočici", () => {
  it("ostaje u opsegu 0–100", () => {
    expect(clampPercent(-20)).toBe(0);
    expect(clampPercent(250)).toBe(100);
    expect(clampPercent(37)).toBe(37);
    expect(clampPercent(Number.NaN)).toBe(0);
  });
});
