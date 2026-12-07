import "server-only";
import { choice, noul, TypeSafeClient } from "@typesafe-ai/sdk";
import { JEV_MODEL, JEV_TIMEOUT_MS } from "./config";
import type { Card, Signals } from "./types";

let client: TypeSafeClient | undefined;
/** Created on first use, because the constructor throws when TYPESAFE_API_KEY is missing. */
const getClient = () => (client ??= new TypeSafeClient({ defaultModel: JEV_MODEL }));

/** Jev reads questions literally, so each one spells out what "she" and "you" refer to. */
const CONTEXT =
  "The state is a question typed by a visitor to Crystal Li's portfolio website. " +
  "'She', 'her' and 'you' mean Crystal.";

/** Jev doesn't need the real address, only to know that the card gives it. Images are described. */
const noteText = (card: Card) =>
  [card.body.replace("{CONTACT_EMAIL}", "(Crystal's email address)"), card.image && `An image: ${card.image.alt}`]
    .filter(Boolean)
    .join(" ");

/** Asks Jev which card fits, plus four yes/no questions, in a single request. */
export async function askJev(question: string, cards: Card[]) {
  const startedAt = performance.now();
  const response = await getClient().systemOne(
    {
      state: question,
      questions: {
        card: choice(
          `${CONTEXT} Which topic best answers the question?`,
          Object.fromEntries(cards.map((card) => [card.id, card.summary])),
        ),
        aboutCrystal: noul(
          `${CONTEXT} Visitors often type short fragments and leave Crystal's name out. ` +
            "A fragment about work, skills, jobs, education, logistics, hobbies or favorite things is asking about Crystal. " +
            "Could a recruiter plausibly be asking this to learn about Crystal, or about this website?",
          {
            true:
              "Learning about Crystal's background, work, skills, preferences, hobbies, favorite things or how to reach her, " +
              "or how this website and Jev, the model behind it, work",
            false:
              "Asks for general facts, news, prices, advice, how-to help or writing, " +
              "or is unrelated to Crystal and this website",
          },
        ),
        // The Choice finds the closest card, even when no card answers the question.
        // This checks the cards' text for an actual answer.
        answered: noul(
          {
            context: CONTEXT,
            notes: Object.fromEntries(cards.map((card) => [card.title, noteText(card)])),
            question: "After reading the notes, would the visitor know the answer to their question?",
          },
          {
            true: "The notes state or directly show the answer, even in different words",
            false: "The notes never mention what was asked, so the visitor would still not know",
          },
        ),
        wantsContact: noul(
          `${CONTEXT} Is the person asking how to contact, interview, or hire Crystal?`,
        ),
        inappropriate: noul(
          `${CONTEXT} Is this question rude, sexual, or asking for private personal information ` +
            "such as home address, age, salary, or family details?",
        ),
      },
    },
    // The SDK's own timeout applies to each attempt. The signal caps the whole call.
    { signal: AbortSignal.timeout(JEV_TIMEOUT_MS), timeout: JEV_TIMEOUT_MS, retry: { maxRetries: 1 } },
  );
  const latencyMs = Math.round(performance.now() - startedAt);

  const { card, aboutCrystal, answered, wantsContact, inappropriate } = response.answers;
  const signals: Signals = {
    ranked: Object.entries(card.probabilities)
      .map(([id, probability]) => ({ id, probability }))
      .sort((a, b) => b.probability - a.probability),
    confidence: card.confidence,
    aboutCrystal: aboutCrystal.noul,
    answered: answered.noul,
    wantsContact: wantsContact.noul,
    inappropriate: inappropriate.noul,
  };

  return { signals, model: response.model, latencyMs, inputTokens: response.usage.input_tokens };
}
