import { expect, test } from "vitest";
import highlights from "@/content/highlights.json";
import { finishedCards } from "@/lib/cards";

const byId = new Map(finishedCards.map((card) => [card.id, card]));

test("every finished card has a label", () => {
  expect(Object.keys(highlights).sort()).toEqual([...byId.keys()].sort());
});

test("emphasized phrases are copied word for word from the card", () => {
  for (const [id, { phrases }] of Object.entries(highlights)) {
    for (const phrase of phrases) expect(byId.get(id)?.body, id).toContain(phrase);
  }
});
