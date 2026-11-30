import { expect, test } from "vitest";
import { THRESHOLDS } from "@/lib/config";
import { decide } from "@/lib/decide";
import type { Signals } from "@/lib/types";

const signals = (probabilities: Record<string, number>, rest: Partial<Signals> = {}): Signals => ({
  ranked: Object.entries(probabilities).map(([id, probability]) => ({ id, probability })),
  confidence: 0.9,
  aboutCrystal: 0.95,
  answered: 0.9,
  wantsContact: 0.05,
  inappropriate: 0.01,
  ...rest,
});

test("shows a confident card with related cards above the threshold", () => {
  expect(decide(signals({ a: 0.6, b: 0.2, c: 0.15, d: 0.05 }))).toEqual({
    outcome: "card", cardIds: ["a"], relatedIds: ["b", "c"],
  });
});

test("shows at most two related cards", () => {
  const t = { ...THRESHOLDS, CARD_THRESHOLD: 0.25, RELATED_THRESHOLD: 0.1 };
  expect(decide(signals({ a: 0.25, b: 0.25, c: 0.25, d: 0.25 }), t).relatedIds).toEqual(["b", "c"]);
});

test("a probability exactly at CARD_THRESHOLD is shown", () => {
  expect(decide(signals({ a: 0.5, b: 0.1 })).outcome).toBe("card");
});

test("falls back with the two best guesses when unsure", () => {
  expect(decide(signals({ a: 0.4, b: 0.1, c: 0.05 }))).toEqual({
    outcome: "fallback", cardIds: [], relatedIds: ["a", "b"],
  });
});

test("falls back when the closest card doesn't answer the question", () => {
  expect(decide(signals({ a: 0.99, b: 0.01 }, { answered: 0.1 }))).toEqual({
    outcome: "fallback", cardIds: [], relatedIds: ["a", "b"],
  });
});

test("contact intent doesn't need an answering card, but won't add one that doesn't answer", () => {
  expect(decide(signals({ a: 0.9 }, { answered: 0.1, wantsContact: 0.9 })).cardIds).toEqual(["contact"]);
});

test("contact intent puts the contact card before a matched card", () => {
  expect(decide(signals({ a: 0.7, contact: 0.2 }, { wantsContact: 0.9 }))).toEqual({
    outcome: "contact", cardIds: ["contact", "a"], relatedIds: [],
  });
});

test("the contact card is never shown twice", () => {
  expect(decide(signals({ contact: 0.9 }, { wantsContact: 0.9 })).cardIds).toEqual(["contact"]);
});

test("off-topic wins over contact and card", () => {
  expect(decide(signals({ a: 0.9 }, { aboutCrystal: 0.1, wantsContact: 0.9 })).outcome).toBe("off-topic");
});

test("inappropriate wins over everything and offers only the contact card", () => {
  expect(decide(signals({ a: 0.9 }, { inappropriate: 0.9, aboutCrystal: 0.1, wantsContact: 0.9 }))).toEqual({
    outcome: "inappropriate", cardIds: ["contact"], relatedIds: [],
  });
});
