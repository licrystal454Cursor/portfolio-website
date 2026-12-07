import cardsJson from "@/content/cards.json";
import { SUGGESTION_CARD_IDS } from "./config";
import type { Card } from "./types";

export const CONTACT_CARD_ID = "contact";

export const allCards = cardsJson as Card[];
export const finishedCards = allCards.filter((card) => card.status !== "todo");

/** Unfinished cards are visible in development only. */
export const visibleCards =
  process.env.NODE_ENV === "development" ? allCards : finishedCards;

export function getCard(id: string): Card {
  const card = allCards.find((c) => c.id === id);
  if (!card) throw new Error(`No card with id "${id}" in content/cards.json`);
  return card;
}

/** Skips cards that were deleted or are unfinished, so editing cards can't break the page. */
export const suggestions = SUGGESTION_CARD_IDS.flatMap(
  (id) => finishedCards.find((card) => card.id === id)?.exampleQuestions[0] ?? [],
);
