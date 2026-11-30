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

export const suggestions = SUGGESTION_CARD_IDS.map((id) => getCard(id).exampleQuestions[0]);
