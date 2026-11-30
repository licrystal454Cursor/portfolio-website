import { APIError } from "@typesafe-ai/sdk";
import { visibleCards } from "./cards";
import { decide } from "./decide";
import { askJev } from "./jev";
import type { Card, RouteResult } from "./types";

/** The whole pipeline: one Jev call, then one decision. Used by the API route and the eval. */
export async function routeQuestion(
  question: string,
  cards: Card[] = visibleCards,
): Promise<RouteResult> {
  try {
    const trace = await askJev(question, cards);
    return { ...decide(trace.signals), trace };
  } catch (error) {
    // Log the kind of failure only. Visitors' questions are never logged.
    console.error("Jev call failed:", describe(error));
    return { outcome: "error", cardIds: [], relatedIds: [], trace: null };
  }
}

/** API error bodies can echo the request, so only the status is used for those. */
function describe(error: unknown): string {
  if (error instanceof APIError) return `HTTP ${error.status}`;
  return error instanceof Error ? error.message : "unknown error";
}
