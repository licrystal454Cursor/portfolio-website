# Ask about Crystal

A portfolio site that answers questions about Crystal Li. Visitors type a question, and the site
shows the answer card, written by Crystal, that fits best.

## Why Jev

Most "ask my resume" sites have an LLM write the answers, so they can invent experience the person
doesn't have. This one uses [Jev](https://docs.typesafe.ai), a decision model from TypeSafe AI.
Jev returns probabilities and never generates text. It chooses which card to show, and every word
about Crystal comes from [`content/cards.json`](content/cards.json). When no card answers the question,
the site says so and points to Crystal's email.

## How routing works

One request asks Jev five questions in parallel. Code then makes the decision.

```mermaid
flowchart TD
  Q[Visitor's question] --> J["One Jev call:<br>card (Choice), aboutCrystal, answered,<br>wantsContact, inappropriate (Nouls)"]
  J -- error or over 3 s --> E[Fallback message + suggestions]
  J --> I{inappropriate?}
  I -- yes --> D[Polite deflection + contact card]
  I -- no --> A{about Crystal?}
  A -- no --> O[Off-topic message + suggestions]
  A -- yes --> C{wants contact?}
  C -- yes --> CC[Contact card first, then any matched card]
  C -- no --> T{top card likely enough,<br>and cards hold an answer?}
  T -- yes --> S[Card + up to 2 related cards]
  T -- no --> F[Fallback + 2 closest cards]
```

| File | Role |
| --- | --- |
| [`lib/jev.ts`](lib/jev.ts) | The Jev call. Server only. |
| [`lib/decide.ts`](lib/decide.ts) | Turns probabilities into an outcome. Pure function. |
| [`lib/route-question.ts`](lib/route-question.ts) | Joins the two. Shared by the API route and the eval. |
| [`lib/config.ts`](lib/config.ts) | Thresholds, pinned model version and limits. |

The in-memory rate limit (20 questions a minute per IP) applies per server instance.
There are no analytics, and questions are not logged.

## Design

A retro desktop. Replies print as JSON, and one square per card is filled in by its real probability.

Each card's short label and emphasized phrases are in
[`content/highlights.json`](content/highlights.json). The results in the Numbers window are in
[`components/folders.ts`](components/folders.ts).

## Add a card

Add an object to `content/cards.json`:

| Field | Notes |
| --- | --- |
| `id` | Unique. Jev sees it as the option name, so make it descriptive. |
| `title`, `body`, `links` | What visitors see. `{CONTACT_EMAIL}` in `body` is filled in. |
| `summary` | What Jev uses to choose the card. Make it specific and unlike the others. |
| `tags` | For organizing cards. Not used in routing. |
| `exampleQuestions` | Test cases for the eval. The first is used for home page suggestions. |
| `image` | Optional `{ "src": "/images/name.png", "alt": "what it shows" }`. Put the file in `public/images`. A card with an image can have an empty `body`. |
| `status: "todo"` | Optional. Shows the card in development only, with a badge. |

To leave yourself a reminder that shows in development only, add `{ "card-id": "reminder" }` to
`content/notes.local.json`. Git ignores that file.

Finished cards also need an entry in `content/highlights.json`. Then run `npm test` and `npm run eval`.

## Eval

```bash
npm run eval -- --sweep
```

This runs every example question, plus off-topic, contact, inappropriate and unanswered questions from
`content/eval-extra.json`, through the production routing code and writes `eval-results.md`.
`--sweep` compares values of `CARD_THRESHOLD` and `ANSWERED_THRESHOLD`.

**Latest results** ([full report](eval-results.md), `jev-1.14.0`, 16 cards, 100 questions):

| Metric | Result |
| --- | --- |
| Jev's first choice is the right card | 100% (48/48) |
| Right card in Jev's top 3 | 100% (48/48) |
| Visitor sees the right card first | 100% (48/48) |
| Off-topic precision / recall | 100% / 100% |
| Contact precision / recall | 100% / 100% |
| Inappropriate precision / recall | 92.3% / 100% |
| Unanswered questions sent to the fallback, precision / recall | 100% / 83.3% |
| Average / p95 latency | 99 ms / 131 ms |
| Cost of the whole run | $0.010 |

`ANSWERED_THRESHOLD` was chosen on the 12 unanswered questions in the eval plus a set of reworded
card questions. A separate holdout was then run once, before
`INAPPROPRIATE_THRESHOLD` was raised from 0.6 to 0.7. Of 15 questions no card answers, 12 reached the
fallback, 2 the contact card and 1 a regular card. Of 15 answerable questions, 12 showed the right card,
and the check rejected none.

The on-topic wording was chosen the same way, with its own holdout of short questions, run once. Of 15
about Crystal or the site, 11 showed a card, 2 fell back and 2 were rejected as off-topic. Of 12
unrelated ones, 11 were rejected and 1 fell back.

**Known gaps.** Most questions were drafted alongside the card summaries, and two summaries were
rewritten after reviewing misses, so the card numbers are optimistic. Jev's probabilities vary by a few points between identical calls, so questions near a
threshold can change outcome. A few tersely worded questions are still rejected as off-topic.

## Run locally

Requires Node.js 22 (22.15 or newer recommended).

```bash
npm install
cp .env.example .env   # add TYPESAFE_API_KEY
npm run dev
```

`npm test`, `npm run lint` and `npm run typecheck` need no API key.

## Deploy

Import the repo into Vercel and set `TYPESAFE_API_KEY` and `CONTACT_EMAIL` in the project settings.
The build fails if `CONTACT_EMAIL` is missing. Add `public/resume.pdf` before building: resume links
stay hidden until it exists. `GITHUB_URL` in `lib/config.ts` is the repo link on the site.
