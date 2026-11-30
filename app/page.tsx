import { Ask } from "@/components/Ask";
import { getCard, suggestions, visibleCards } from "@/lib/cards";
import { getContactEmail, toPublicCard } from "@/lib/site";

/** The first sentence of the intro card. */
const intro = getCard("intro").body.match(/^.*?[.!?](?=\s|$)/)?.[0];

export default function Home() {
  return (
    <main className="flex-1 pt-16 pb-12 sm:pt-24">
      <h1 className="text-4xl">Crystal Li</h1>
      <p className="mt-4 text-lg">{intro}</p>
      <Ask
        cards={visibleCards.map(toPublicCard)}
        suggestions={suggestions}
        contactEmail={getContactEmail()}
      />
    </main>
  );
}
