import type { PublicCard } from "@/lib/types";
import { RichText } from "./RichText";

type Props = { card: PublicCard; headingLevel?: "h1" | "h2" };

export function AnswerCard({ card, headingLevel: Heading = "h2" }: Props) {
  return (
    <article>
      <Heading className="text-2xl">{card.title}</Heading>
      <CardBody card={card} />
    </article>
  );
}

export function CardBody({ card }: { card: PublicCard }) {
  return (
    <>
      <DevBadge card={card} />
      <p className="mt-3">
        <RichText text={card.body} />
      </p>
      {card.links.length > 0 && (
        <ul className="mt-3 flex flex-wrap gap-x-6 gap-y-2 font-sans text-sm">
          {card.links.map((link) => (
            <li key={link.href}>
              <a href={link.href} className="link">
                {link.label}
              </a>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}

/** Reminders for Crystal. status and note are never sent to the browser in production. */
function DevBadge({ card }: { card: PublicCard }) {
  if (!card.status && !card.note) return null;
  return (
    <p className="mt-3 border border-dashed border-field px-3 py-2 font-sans text-sm text-heading">
      <strong>{card.status === "todo" ? "TODO" : "REVIEW"}</strong> {card.note}
    </p>
  );
}
