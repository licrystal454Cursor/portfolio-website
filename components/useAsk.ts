"use client";

import { useRef, useState } from "react";
import type { RouteResult } from "@/lib/types";

export type View =
  | { status: "idle" }
  | { status: "loading" }
  /** Jev has answered, and the page is showing how its confidence was spread. */
  | { status: "choosing"; result: RouteResult }
  | { status: "done"; result: RouteResult; opened: boolean }
  | { status: "rate-limited" };

type Timing = {
  /** The shortest time the loading animation runs, so it doesn't flash. */
  loadingMs: number;
  /** How long to show how a card was chosen before showing the card. */
  choosingMs: number;
};

const FAILED: RouteResult = { outcome: "error", cardIds: [], relatedIds: [], trace: null };

export const prefersReducedMotion = () =>
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const wait = (ms: number) => new Promise((done) => setTimeout(done, ms));

export function useAsk({ loadingMs, choosingMs }: Timing) {
  const [question, setQuestion] = useState("");
  const [view, setView] = useState<View>({ status: "idle" });
  const latest = useRef(0);

  async function ask(text: string) {
    const trimmed = text.trim();
    if (!trimmed) return;

    const key = ++latest.current;
    const still = prefersReducedMotion();
    setQuestion(trimmed);
    setView({ status: "loading" });

    const [result] = await Promise.all([fetchAnswer(trimmed), wait(still ? 0 : loadingMs)]);
    // Ignore replies that arrive after something newer was asked or opened.
    if (key !== latest.current) return;
    if (result === "rate-limited") return setView({ status: "rate-limited" });

    // Only a "card" answer was chosen by the spread of Jev's confidence.
    if (result.outcome === "card" && result.trace && !still) {
      setView({ status: "choosing", result });
      await wait(choosingMs);
      if (key !== latest.current) return;
    }
    setView({ status: "done", result, opened: false });
  }

  /** Shows a card the visitor picked, without asking Jev. */
  function open(id: string) {
    latest.current++;
    const result: RouteResult = { outcome: "card", cardIds: [id], relatedIds: [], trace: null };
    setView({ status: "done", result, opened: true });
  }

  function reset() {
    latest.current++;
    setQuestion("");
    setView({ status: "idle" });
  }

  return { question, setQuestion, view, ask, open, reset };
}

async function fetchAnswer(question: string): Promise<RouteResult | "rate-limited"> {
  try {
    const response = await fetch("/api/ask", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ question }),
    });
    if (response.status === 429) return "rate-limited";
    return response.ok ? await response.json() : FAILED;
  } catch {
    return FAILED;
  }
}
