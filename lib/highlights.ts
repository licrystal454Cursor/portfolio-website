import json from "@/content/highlights.json";

type Highlight = {
  /** A very short name, for tight spaces. */
  label: string;
  /** Phrases copied word for word from the card's body, emphasized when it's shown. */
  phrases: string[];
};

const highlights: Partial<Record<string, Highlight>> = json;

export const phrases = (id: string) => highlights[id]?.phrases ?? [];
export const label = (card: { id: string; title: string }) =>
  highlights[card.id]?.label ?? card.title;
