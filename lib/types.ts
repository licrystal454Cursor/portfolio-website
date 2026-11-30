export type CardLink = { label: string; href: string };

export type Card = {
  id: string;
  title: string;
  /** What Jev uses to choose a card. Visitors never see it. */
  summary: string;
  /** What visitors read, in Crystal's words. */
  body: string;
  tags: string[];
  exampleQuestions: string[];
  links: CardLink[];
  /** "todo" cards are shown in development only. */
  status?: "todo";
};

/** The part of a card that is sent to the browser. */
export type PublicCard = Pick<Card, "id" | "title" | "body" | "links" | "status"> & {
  /** A reminder for Crystal, shown in development only. */
  note?: string;
};

/** Everything Jev said about one question. */
export type Signals = {
  /** Every card, highest probability first. */
  ranked: { id: string; probability: number }[];
  confidence: number;
  aboutCrystal: number;
  /** Whether the cards' text actually contains the answer. */
  answered: number;
  wantsContact: number;
  inappropriate: number;
};

export type Outcome = "card" | "contact" | "off-topic" | "inappropriate" | "fallback" | "error";

export type Decision = {
  outcome: Outcome;
  /** Cards shown in full, in order. */
  cardIds: string[];
  /** Cards offered as expandable chips. */
  relatedIds: string[];
};

export type RouteResult = Decision & {
  /** Null when the Jev call failed. */
  trace: {
    signals: Signals;
    model: string;
    latencyMs: number;
    inputTokens: number | null;
  } | null;
};
