import type { Metadata } from "next";
import Link from "next/link";
import { CardJson } from "@/components/AnswerJson";
import { PixelName } from "@/components/PixelName";
import { Window } from "@/components/Window";
import { getCard } from "@/lib/cards";
import { GITHUB_URL } from "@/lib/config";
import { toPublicCard } from "@/lib/site";

export const metadata: Metadata = { title: "How this site works | Crystal Li" };

const card = toPublicCard(getCard("how-this-site-works"));

export default function AboutThisSite() {
  return (
    <main>
      <PixelName />
      <div className="about">
        <Window title="How this works">
          <CardJson card={card} />
          <div className="status-bar">
            <Link href="/">Ask a question</Link>
            {GITHUB_URL && <a href={GITHUB_URL}>Source code on GitHub</a>}
          </div>
        </Window>
      </div>
    </main>
  );
}
