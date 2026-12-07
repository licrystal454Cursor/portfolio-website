"use client";

import { OFF_TOPIC_SUGGESTIONS } from "@/lib/config";
import { phrases } from "@/lib/highlights";
import type { CardImage, PublicCard, RouteResult, SiteProps } from "@/lib/types";
import { filePath } from "./folders";
import { folded, Json, list, object, Text, type Entry } from "./Json";
import { Message, REASONS } from "./messages";
import { RichText } from "./RichText";

type Props = Omit<SiteProps, "intro" | "hasResume"> & {
  result: RouteResult;
  /** Empty when the visitor opened a card rather than asking. */
  question: string;
  onAsk: (question: string) => void;
};

const number = (p: number) => <span className="json-number">{p.toFixed(2)}</span>;

/** An answer, printed as JSON. The card's words are shown exactly as written. */
export function AnswerJson({ result, question, cards, suggestions, contactEmail, onAsk }: Props) {
  const { outcome, cardIds, relatedIds, trace } = result;
  const byId = new Map(cards.map((card) => [card.id, card]));
  const pick = (ids: string[]) => ids.flatMap((id) => byId.get(id) ?? []);
  const shown = pick(cardIds);
  const related = pick(relatedIds);
  const entries: Entry[] = [];

  if (question) entries.push(["question", <Text key="q">{question}</Text>]);
  if (shown.length === 0) entries.push(["card", "null"]);
  if (outcome !== "card" && outcome !== "contact") {
    entries.push(["message", <Text key="m"><Message outcome={outcome} contactEmail={contactEmail} /></Text>]);
  }
  if (shown.length === 1) {
    entries.push(["card", <Text key="c">{filePath(shown[0].id)}</Text>]);
    if (outcome === "card" && trace) {
      entries.push(["probability", number(trace.signals.ranked[0].probability)]);
    }
    entries.push(...cardEntries(shown[0]));
  }
  if (shown.length > 1) {
    for (const card of shown) entries.push([filePath(card.id), object(cardEntries(card))]);
  }
  if (outcome === "off-topic" || outcome === "error") {
    entries.push(["try", questionList(suggestions.slice(0, OFF_TOPIC_SUGGESTIONS), onAsk)]);
  }
  if (related.length > 0) {
    entries.push([
      outcome === "fallback" ? "Maybe you meant" : "Related",
      object(related.map((card) => [card.title, folded(bodyEntries(card), "show")])),
    ]);
  }
  if (trace) entries.push(["How was this answer chosen?", folded(howChosen(result, byId), "show")]);

  return <Json entries={entries} />;
}

/** One card on its own. */
export const CardJson = ({ card }: { card: PublicCard }) => <Json entries={cardEntries(card)} />;

const bodyEntries = (card: PublicCard): Entry[] => [
  // Reminders for Crystal. status and note are never sent to the browser in production.
  ...(card.status || card.note
    ? [[card.status === "todo" ? "TODO" : "REVIEW", <Text key="n">{card.note}</Text>] satisfies Entry]
    : []),
  ...(card.body
    ? [["answer", <Text key="a"><RichText text={card.body} emphasize={phrases(card.id)} /></Text>] satisfies Entry]
    : []),
  ...(card.image ? [["image", <Picture key="i" {...card.image} />] satisfies Entry] : []),
  ...card.links.map(
    ({ label, href }): Entry => [label, <Text key={href}><a href={href}>{href}</a></Text>],
  ),
];

const cardEntries = (card: PublicCard): Entry[] => [
  ["title", <Text key="t"><h2>{card.title}</h2></Text>],
  ...bodyEntries(card),
];

export const questionList = (questions: string[], onAsk: (question: string) => void) =>
  list(
    questions.map((question) => (
      <button key={question} type="button" onClick={() => onAsk(question)}>
        <Text>{question}</Text>
      </button>
    )),
  );

function howChosen({ outcome, trace }: RouteResult, byId: Map<string, PublicCard>): Entry[] {
  if (!trace) return [];
  const { signals, latencyMs, model } = trace;
  return [
    ["reason", <Text key="r">{REASONS[outcome]}</Text>],
    [
      "top cards",
      object(
        signals.ranked
          .slice(0, 3)
          .map(({ id, probability }) => [byId.get(id)?.title ?? id, number(probability)]),
      ),
    ],
    ["About Crystal?", number(signals.aboutCrystal)],
    ["Answered by a card?", number(signals.answered)],
    ["Wants to get in touch?", number(signals.wantsContact)],
    ["Inappropriate?", number(signals.inappropriate)],
    ["confidence", number(signals.confidence)],
    ["latency_ms", <span key="l" className="json-number">{latencyMs}</span>],
    ["model", <Text key="m">{model}</Text>],
  ];
}

function Picture({ src, alt }: CardImage) {
  return (
    <>
      <Text>{src.split("/").pop()}</Text>
      {/* Card images are plain files with unknown sizes, so next/image would need them listed. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className="json-photo" src={src} alt={alt} loading="lazy" />
    </>
  );
}
