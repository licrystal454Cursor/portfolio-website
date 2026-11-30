/** Routing thresholds. Starting values: tune with `npm run eval -- --sweep`. */
export const THRESHOLDS = {
  /** Show a card only if its probability is at least this. */
  CARD_THRESHOLD: 0.5,
  /** Offer a runner-up as a related card if its probability is at least this. */
  RELATED_THRESHOLD: 0.15,
  /** Below this, the question is treated as off-topic. */
  ON_TOPIC_THRESHOLD: 0.4,
  /** Below this, no card answers the question, however close the best match is. */
  ANSWERED_THRESHOLD: 0.4,
  /** Above this, the contact card is shown first. */
  CONTACT_THRESHOLD: 0.6,
  /** Above this, the question is politely deflected. */
  INAPPROPRIATE_THRESHOLD: 0.7,
};

export type Thresholds = typeof THRESHOLDS;

/** Pinned rather than "jev-latest", so a model update can't silently invalidate the thresholds. */
export const JEV_MODEL = "jev-1.14.0";
/** Total budget for a Jev call, including any retry. */
export const JEV_TIMEOUT_MS = 3000;

export const MAX_QUESTION_LENGTH = 500;
export const RATE_LIMIT = { max: 20, windowMs: 60_000 };
export const MAX_RELATED = 2;

/** Cards whose first example question becomes a suggestion chip, in display order. */
export const SUGGESTION_CARD_IDS = [
  "coreweave-poc-process",
  "stripe-ubb-onboarding",
  "what-shes-looking-for",
  "coreweave-feedback-dashboard",
  "act-vs-raise",
  "coda-engineering",
];
export const OFF_TOPIC_SUGGESTIONS = 3;

export const LINKEDIN_URL = "https://www.linkedin.com/in/crystal-li-a019ab239/";
/** The link is hidden while this is empty. */
export const GITHUB_URL = "https://github.com/licrystal454Cursor/portfolio-website";
