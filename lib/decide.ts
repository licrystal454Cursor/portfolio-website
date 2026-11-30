import { CONTACT_CARD_ID } from "./cards";
import { MAX_RELATED, THRESHOLDS, type Thresholds } from "./config";
import type { Decision, Signals } from "./types";

/** Turns Jev's probabilities into what the visitor sees. Pure: no I/O. The order of checks matters. */
export function decide(signals: Signals, t: Thresholds = THRESHOLDS): Decision {
  const { ranked } = signals;
  const top = ranked[0];
  const showTop =
    top !== undefined &&
    top.probability >= t.CARD_THRESHOLD &&
    signals.answered >= t.ANSWERED_THRESHOLD;

  if (signals.inappropriate > t.INAPPROPRIATE_THRESHOLD) {
    return { outcome: "inappropriate", cardIds: [CONTACT_CARD_ID], relatedIds: [] };
  }

  if (signals.aboutCrystal < t.ON_TOPIC_THRESHOLD) {
    return { outcome: "off-topic", cardIds: [], relatedIds: [] };
  }

  const related = (shown: string[]) =>
    ranked
      .filter((c) => !shown.includes(c.id) && c.probability >= t.RELATED_THRESHOLD)
      .slice(0, MAX_RELATED)
      .map((c) => c.id);

  if (signals.wantsContact > t.CONTACT_THRESHOLD) {
    const alsoMatched = showTop && top.id !== CONTACT_CARD_ID ? [top.id] : [];
    const cardIds = [CONTACT_CARD_ID, ...alsoMatched];
    return { outcome: "contact", cardIds, relatedIds: related(cardIds) };
  }

  if (showTop) {
    return { outcome: "card", cardIds: [top.id], relatedIds: related([top.id]) };
  }

  return {
    outcome: "fallback",
    cardIds: [],
    relatedIds: ranked.slice(0, MAX_RELATED).map((c) => c.id),
  };
}
