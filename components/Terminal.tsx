"use client";

import { useEffect, useRef } from "react";
import { THRESHOLDS } from "@/lib/config";
import { label } from "@/lib/highlights";
import type { PublicCard, SiteProps } from "@/lib/types";
import { AskForm } from "./AskForm";
import { AnswerJson, questionList } from "./AnswerJson";
import { FOLDER, NUMBERS, fileName } from "./folders";
import { Json, Text } from "./Json";
import { RateLimited, REASONS } from "./messages";
import { PixelName } from "./PixelName";
import { Scores } from "./Scores";
import { useAsk, type View } from "./useAsk";
import { Window } from "./Window";

const SUGGESTIONS_SHOWN = 4;

export function Terminal({ cards, suggestions, contactEmail, intro, hasResume }: SiteProps) {
  const { question, setQuestion, view, ask, open, reset } = useAsk({ loadingMs: 500, choosingMs: 800 });
  const prompt = useRef<HTMLElement>(null);
  const current = view.status === "done" ? view.result.cardIds : [];
  const opened = view.status === "done" && view.opened;

  // Brings the answer back if it was asked for from further down the page.
  useEffect(() => {
    const box = prompt.current;
    if (view.status === "idle" || !box) return;
    const { top, height } = box.getBoundingClientRect();
    if (top < 0 || top + Math.min(height, 300) > window.innerHeight) box.scrollIntoView();
  }, [view]);

  return (
    <main>
      <PixelName />
      <div className="windows">
        <Window ref={prompt} title="Ask Crystal" className="prompt">
          <AskForm question={question} onChange={setQuestion} onAsk={ask} />
          <div className="output" aria-live="polite">
            {view.status === "idle" && (
              <Json
                key="idle"
                entries={[
                  ["name", <Text key="n">Crystal Li</Text>],
                  ["intro", <Text key="i">{intro}</Text>],
                  ["answers", <span key="a" className="json-number">{cards.length}</span>],
                  ["try", questionList(suggestions.slice(0, SUGGESTIONS_SHOWN), ask)],
                ]}
              />
            )}
            {(view.status === "loading" || view.status === "choosing") && (
              <Json
                key="busy"
                entries={[
                  ["question", <Text key="q">{question}</Text>],
                  ["status", <Text key="s">Choosing from {cards.length} answers</Text>],
                ]}
              />
            )}
            {view.status === "rate-limited" && (
              <Json key="limited" entries={[["message", <Text key="m"><RateLimited /></Text>]]} />
            )}
            {view.status === "done" && (
              <AnswerJson
                key={`${view.result.cardIds.join()} ${view.result.trace?.latencyMs}`}
                result={view.result}
                question={opened ? "" : question}
                cards={cards}
                suggestions={suggestions}
                contactEmail={contactEmail}
                onAsk={ask}
              />
            )}
          </div>
          <div className="status-bar">
            <span>{status(view)}</span>
            {view.status !== "idle" && (
              <button type="button" onClick={reset}>
                Start over
              </button>
            )}
          </div>
        </Window>

        <Window title="Answers" className="files">
          <details open>
            <summary>{FOLDER}/</summary>
            <ul>
              {cards.map((card) => (
                <li key={card.id}>
                  <button
                    type="button"
                    aria-label={card.title}
                    aria-pressed={current.includes(card.id)}
                    onClick={() => open(card.id)}
                  >
                    {fileName(card.id)}
                  </button>
                </li>
              ))}
            </ul>
          </details>
        </Window>

        <Window title="Jev's pick" className="pick">
          <Scores
            cards={cards}
            shades={shades(view, cards)}
            busy={view.status === "loading"}
            won={view.status === "done" && !opened && view.result.outcome === "card" ? current[0] : undefined}
          />
          <p aria-live="polite">{verdict(view, cards)}</p>
        </Window>

        <Window title="Numbers" className="numbers">
          <dl>
            {NUMBERS.map(({ company, figure, caption }) => (
              <div key={company}>
                <dt>{figure}</dt>
                <dd>
                  {caption} <i>{company}</i>
                </dd>
              </div>
            ))}
          </dl>
          {hasResume && (
            <a className="numbers-more" href="/resume.pdf">
              More in resume.pdf
            </a>
          )}
        </Window>
      </div>
    </main>
  );
}

function status(view: View) {
  if (view.status === "loading" || view.status === "choosing") return "Asking Jev…";
  if (view.status !== "done") return "Ready";
  if (view.result.outcome === "error") return "No reply from Jev";
  const { trace } = view.result;
  return trace ? `Chosen in ${(trace.latencyMs / 1000).toFixed(3)}s` : "Opened";
}

/** Only these outcomes turn on how likely each card is. */
const trace = (view: View) =>
  (view.status === "choosing" || view.status === "done") &&
  ["card", "fallback"].includes(view.result.outcome)
    ? view.result.trace
    : null;

const shades = (view: View, cards: PublicCard[]) =>
  cards.map(
    ({ id }) => trace(view)?.signals.ranked.find((card) => card.id === id)?.probability ?? 0,
  );

function verdict(view: View, cards: PublicCard[]) {
  if (view.status === "loading" || view.status === "choosing") return "Scoring every answer…";
  if (view.status === "done" && !view.opened && view.result.outcome !== "error") {
    const card = cards.find(({ id }) => id === view.result.cardIds[0]);
    if (view.result.outcome !== "card" || !card) return REASONS[view.result.outcome];
    const top = view.result.trace?.signals.ranked[0].probability ?? 0;
    return `${Math.round(top * 100)}% “${label(card)}”. It needed ${THRESHOLDS.CARD_THRESHOLD * 100}%.`;
  }
  return "Ask something to see how likely each answer is.";
}
