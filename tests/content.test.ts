import { existsSync } from "node:fs";
import { join } from "node:path";
import { expect, test } from "vitest";
import extra from "@/content/eval-extra.json";
import { allCards, CONTACT_CARD_ID, finishedCards, visibleCards } from "@/lib/cards";
import { SUGGESTION_CARD_IDS } from "@/lib/config";

const hasDuplicates = (items: string[]) => new Set(items).size !== items.length;

test("card ids and summaries are unique", () => {
  expect(hasDuplicates(allCards.map((c) => c.id))).toBe(false);
  expect(hasDuplicates(allCards.map((c) => c.summary))).toBe(false);
});

test("every card can be matched and evaluated", () => {
  for (const card of allCards) {
    expect(card.title, card.id).toBeTruthy();
    expect(card.summary, card.id).toBeTruthy();
    expect(card.exampleQuestions.length, card.id).toBeGreaterThan(0);
  }
});

test("finished cards have a body or an image, with no leftover notes to Crystal", () => {
  for (const card of finishedCards) {
    expect(card.body || card.image?.src, card.id).toBeTruthy();
    if (card.image) expect(existsSync(join("public", card.image.src)), card.image.src).toBe(true);
    if (card.image) expect(card.image.alt, card.id).toBeTruthy();
    expect(card.body, card.id).not.toMatch(/TODO|\(Crystal:/);
  }
});

test("todo cards are hidden outside development", () => {
  expect(visibleCards).toEqual(finishedCards);
});

test("the cards the code depends on are finished", () => {
  const ids = finishedCards.map((c) => c.id);
  for (const id of [CONTACT_CARD_ID, "intro", "how-this-site-works", ...SUGGESTION_CARD_IDS]) {
    expect(ids).toContain(id);
  }
});

test("the eval set is big enough and has no repeated questions", () => {
  expect(extra.offTopic.length).toBeGreaterThanOrEqual(15);
  expect(extra.contact.length).toBeGreaterThanOrEqual(10);
  expect(extra.unanswered.length).toBeGreaterThanOrEqual(10);
  expect(extra.inappropriate.length).toBeGreaterThanOrEqual(10);
  const questions = [...allCards.flatMap((c) => c.exampleQuestions), ...Object.values(extra).flat()];
  expect(hasDuplicates(questions.map((q) => q.toLowerCase()))).toBe(false);
});
