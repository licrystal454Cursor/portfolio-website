import type { Metadata } from "next";
import Link from "next/link";
import { AnswerCard } from "@/components/AnswerCard";
import { getCard } from "@/lib/cards";
import { GITHUB_URL } from "@/lib/config";
import { toPublicCard } from "@/lib/site";

export const metadata: Metadata = { title: "How this site works | Crystal Li" };

export default function AboutThisSite() {
  return (
    <main className="flex-1 pt-16 pb-12 sm:pt-24">
      <Link href="/" className="link font-sans text-sm">
        Ask a question
      </Link>
      <div className="mt-8">
        <AnswerCard card={toPublicCard(getCard("how-this-site-works"))} headingLevel="h1" />
      </div>
      {GITHUB_URL && (
        <a href={GITHUB_URL} className="link mt-6 inline-block font-sans text-sm">
          Source code on GitHub
        </a>
      )}
    </main>
  );
}
