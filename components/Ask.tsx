"use client";

import { useRef, useState } from "react";
import { MAX_QUESTION_LENGTH } from "@/lib/config";
import type { PublicCard, RouteResult } from "@/lib/types";
import { Answer } from "./Answer";
import { Chips } from "./Chips";

type Props = { cards: PublicCard[]; suggestions: string[]; contactEmail: string | null };

type View =
  | { kind: "idle" }
  | { kind: "loading" }
  | { kind: "rate-limited" }
  | { kind: "answer"; result: RouteResult; key: number };

const FAILED: RouteResult = { outcome: "error", cardIds: [], relatedIds: [], trace: null };

export function Ask({ cards, suggestions, contactEmail }: Props) {
  const [question, setQuestion] = useState("");
  const [view, setView] = useState<View>({ kind: "idle" });
  const latestRequest = useRef(0);
  const form = useRef<HTMLFormElement>(null);

  async function ask(text: string) {
    const trimmed = text.trim();
    if (!trimmed) return;

    const key = ++latestRequest.current;
    setQuestion(trimmed);
    setView({ kind: "loading" });
    form.current?.scrollIntoView({ block: "start" });

    const next = await fetchAnswer(trimmed, key);
    // Ignore replies that arrive after a newer question was asked.
    if (key === latestRequest.current) setView(next);
  }

  const answerHasSuggestions =
    view.kind === "answer" && ["off-topic", "error"].includes(view.result.outcome);

  return (
    <>
      <form
        ref={form}
        className="mt-10 flex scroll-mt-6 flex-col gap-3 sm:flex-row"
        onSubmit={(event) => {
          event.preventDefault();
          void ask(question);
        }}
      >
        <label htmlFor="question" className="sr-only">
          Your question
        </label>
        <input
          id="question"
          value={question}
          onChange={(event) => setQuestion(event.target.value)}
          maxLength={MAX_QUESTION_LENGTH}
          placeholder="Ask anything about Crystal's experience…"
          autoComplete="off"
          enterKeyHint="send"
          className="min-w-0 flex-1 rounded-md border border-field bg-page px-4 py-4 font-sans text-base text-heading placeholder:text-body sm:text-lg"
        />
        <button
          type="submit"
          className="cursor-pointer rounded-md bg-accent px-8 py-4 font-sans font-semibold text-on-accent"
        >
          Ask
        </button>
      </form>

      <div aria-live="polite" className="not-empty:my-10">
        {view.kind === "loading" && <p className="font-sans text-sm">Finding Crystal&rsquo;s answer…</p>}
        {view.kind === "rate-limited" && <p>That&rsquo;s a lot of questions. Try again in a minute.</p>}
        {view.kind === "answer" && (
          <Answer
            key={view.key}
            result={view.result}
            cards={cards}
            suggestions={suggestions}
            contactEmail={contactEmail}
            onAsk={ask}
          />
        )}
      </div>

      {/* Below the answer, so the answer is on screen right after asking, even on a phone. */}
      {!answerHasSuggestions && (
        <div className="mt-6">
          <Chips questions={suggestions} onAsk={ask} />
        </div>
      )}
    </>
  );
}

async function fetchAnswer(question: string, key: number): Promise<View> {
  try {
    const response = await fetch("/api/ask", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ question }),
    });
    if (response.status === 429) return { kind: "rate-limited" };
    const result: RouteResult = response.ok ? await response.json() : FAILED;
    return { kind: "answer", result, key };
  } catch {
    return { kind: "answer", result: FAILED, key };
  }
}
