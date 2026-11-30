import { LINKEDIN_URL, OFF_TOPIC_SUGGESTIONS } from "@/lib/config";
import type { Outcome, PublicCard, RouteResult } from "@/lib/types";
import { AnswerCard, CardBody } from "./AnswerCard";
import { Chips } from "./Chips";
import { HowChosen } from "./HowChosen";

type Props = {
  result: RouteResult;
  cards: PublicCard[];
  suggestions: string[];
  contactEmail: string | null;
  onAsk: (question: string) => void;
};

export function Answer({ result, cards, suggestions, contactEmail, onAsk }: Props) {
  const { outcome, cardIds, relatedIds, trace } = result;
  const byId = new Map(cards.map((card) => [card.id, card]));
  const pick = (ids: string[]) => ids.flatMap((id) => byId.get(id) ?? []);
  const related = pick(relatedIds);

  return (
    <div className="space-y-8">
      <Message outcome={outcome} contactEmail={contactEmail} />
      {pick(cardIds).map((card) => (
        <AnswerCard key={card.id} card={card} />
      ))}
      {(outcome === "off-topic" || outcome === "error") && (
        <Chips questions={suggestions.slice(0, OFF_TOPIC_SUGGESTIONS)} onAsk={onAsk} />
      )}
      {related.length > 0 && (
        <section>
          <h3 className="font-sans text-sm">
            {outcome === "fallback" ? "Maybe you meant" : "Related"}
          </h3>
          <div className="mt-3 flex flex-wrap items-start gap-3">
            {related.map((card) => (
              <details key={card.id} className="max-w-full open:w-full">
                <summary className="chip w-fit list-none [&::-webkit-details-marker]:hidden">
                  {card.title}
                </summary>
                <CardBody card={card} />
              </details>
            ))}
          </div>
        </section>
      )}
      {trace && (
        <HowChosen
          outcome={outcome}
          trace={trace}
          titles={new Map(cards.map((card) => [card.id, card.title]))}
        />
      )}
    </div>
  );
}

function Message({ outcome, contactEmail }: { outcome: Outcome; contactEmail: string | null }) {
  switch (outcome) {
    case "off-topic":
      return <p>I only know about Crystal. Try one of these:</p>;
    case "inappropriate":
      return <p>That&rsquo;s not something this site answers.</p>;
    case "fallback":
    case "error":
      return (
        <p>
          I don&rsquo;t have a good answer for that one.{" "}
          {contactEmail ? (
            <>
              Email Crystal at{" "}
              <a href={`mailto:${contactEmail}`} className="link break-words">
                {contactEmail}
              </a>
              .
            </>
          ) : (
            <>
              Reach Crystal on{" "}
              <a href={LINKEDIN_URL} className="link">
                LinkedIn
              </a>
              .
            </>
          )}
        </p>
      );
    default:
      return null;
  }
}
