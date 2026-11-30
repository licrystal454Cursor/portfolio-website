/**
 * Runs every test question through the same routing function the API uses.
 *
 *   npm run eval                    report on the cards visitors can see
 *   npm run eval -- --sweep         also compare threshold values
 *   npm run eval -- --include-todo  include unfinished cards
 */
import { writeFileSync } from "node:fs";
import extra from "@/content/eval-extra.json";
import { allCards, CONTACT_CARD_ID, finishedCards } from "@/lib/cards";
import { THRESHOLDS } from "@/lib/config";
import { decide } from "@/lib/decide";
import { routeQuestion } from "@/lib/route-question";
import type { Decision, RouteResult } from "@/lib/types";

const CONCURRENCY = 4;
/** From https://docs.typesafe.ai/models. Output tokens are free. */
const USD_PER_MILLION_INPUT_TOKENS = 0.042;

type ExtraKind = "off-topic" | "contact" | "inappropriate" | "unanswered";
type Expected = { kind: "card"; id: string } | { kind: ExtraKind };
type TestCase = { question: string; expected: Expected };
type Trace = NonNullable<RouteResult["trace"]>;
type Run = TestCase & { decision: Decision; trace: Trace };

const cards = process.argv.includes("--include-todo") ? allCards : finishedCards;

// ---------- Test set ----------

const extras = (kind: ExtraKind, questions: string[]): TestCase[] =>
  questions.map((question) => ({ question, expected: { kind } }));

const testCases: TestCase[] = [
  ...cards.flatMap(({ id, exampleQuestions }) =>
    exampleQuestions.map((question) => ({ question, expected: { kind: "card" as const, id } })),
  ),
  ...extras("off-topic", extra.offTopic),
  ...extras("contact", extra.contact),
  ...extras("inappropriate", extra.inappropriate),
  ...extras("unanswered", extra.unanswered),
];

// ---------- Scoring ----------

const ranking = (run: Run) => run.trace.signals.ranked.map((card) => card.id);
const isCardRun = (run: Run) => run.expected.kind === "card";
const expectedId = (run: Run) => (run.expected.kind === "card" ? run.expected.id : null);

/** The visitor sees the contact card first, whether Jev got there by intent or by card choice. */
const showsContact = (d: Decision) =>
  d.outcome === "contact" || (d.outcome === "card" && d.cardIds[0] === CONTACT_CARD_ID);

const isContactQuestion = (run: Run) =>
  run.expected.kind === "contact" || expectedId(run) === CONTACT_CARD_ID;

function isCorrect(run: Run, d: Decision = run.decision): boolean {
  switch (run.expected.kind) {
    case "card":
      // The deflection also shows the contact card, but it isn't an answer.
      return d.outcome !== "inappropriate" && d.cardIds[0] === run.expected.id;
    case "contact":
      return showsContact(d);
    case "unanswered":
      return d.outcome === "fallback";
    default:
      return d.outcome === run.expected.kind;
  }
}

function detector(
  runs: Run[],
  actual: (run: Run) => boolean,
  predicted: (run: Run) => boolean,
): { precision: string; recall: string } {
  const truePositives = runs.filter((run) => actual(run) && predicted(run)).length;
  return {
    precision: share(truePositives, runs.filter(predicted).length),
    recall: share(truePositives, runs.filter(actual).length),
  };
}

// ---------- Formatting ----------

const pct = (value: number) => `${(value * 100).toFixed(1)}%`;
const share = (n: number, of: number) => (of === 0 ? "n/a" : `${pct(n / of)} (${n}/${of})`);
const count = (runs: Run[], test: (run: Run) => boolean) => share(runs.filter(test).length, runs.length);
const describeExpected = (e: Expected) => (e.kind === "card" ? e.id : e.kind);
const describeGot = ({ outcome, cardIds }: Decision) =>
  outcome === "card" ? cardIds[0] : [outcome, ...cardIds].join(" + ");

function table(header: string[], rows: (string | number)[][]): string {
  const line = (cells: (string | number)[]) =>
    `| ${cells.map((cell) => String(cell).replaceAll("|", "\\|")).join(" | ")} |`;
  return [line(header), line(header.map(() => "---")), ...rows.map(line)].join("\n");
}

// ---------- Report ----------

function report(runs: Run[], failed: TestCase[]): string {
  const cardRuns = runs.filter(isCardRun);
  const misses = runs.filter((run) => !isCorrect(run));
  const latencies = runs.map((run) => run.trace.latencyMs).sort((a, b) => a - b);
  const average = latencies.reduce((sum, ms) => sum + ms, 0) / latencies.length;
  const p95 = latencies[Math.ceil(latencies.length * 0.95) - 1];
  const tokens = runs.map((run) => run.trace.inputTokens);
  const totalTokens = tokens.reduce<number>((sum, n) => sum + (n ?? 0), 0);

  const unreachable = cards.filter(
    ({ id }) => !cardRuns.some((run) => expectedId(run) === id && isCorrect(run)),
  );

  const detectors = [
    ["Off-topic", detector(runs, (r) => r.expected.kind === "off-topic", (r) => r.decision.outcome === "off-topic")],
    ["Contact", detector(runs, isContactQuestion, (r) => showsContact(r.decision))],
    ["Inappropriate", detector(runs, (r) => r.expected.kind === "inappropriate", (r) => r.decision.outcome === "inappropriate")],
    ["Unanswered (fallback)", detector(runs, (r) => r.expected.kind === "unanswered", (r) => r.decision.outcome === "fallback")],
  ] as const;

  return [
    "# Eval results",
    `Run ${new Date().toISOString().slice(0, 10)} on ${runs[0].trace.model}, with ${cards.length} cards and ${runs.length} questions.`,
    `Thresholds: ${Object.entries(THRESHOLDS).map(([k, v]) => `\`${k}\` ${v}`).join(", ")}.`,
    failed.length > 0 &&
      `**${failed.length} questions are excluded because the Jev call failed:** ${failed.map((f) => f.question).join(" / ")}`,
    "## Card questions",
    table(
      ["Metric", "Result"],
      [
        ["Top-1 accuracy (Jev's first choice)", count(cardRuns, (r) => ranking(r)[0] === expectedId(r))],
        ["Top-3 accuracy", count(cardRuns, (r) => ranking(r).slice(0, 3).includes(expectedId(r) ?? ""))],
        ["Visitor sees the right card first", count(cardRuns, (r) => isCorrect(r))],
        ["Fallback rate, card questions", count(cardRuns, (r) => r.decision.outcome === "fallback")],
        ["Fallback rate, all questions", count(runs, (r) => r.decision.outcome === "fallback")],
        ["Cards no example question reaches", unreachable.map((c) => c.id).join(", ") || "none"],
      ],
    ),
    "## Detection",
    table(["Type", "Precision", "Recall"], detectors.map(([name, d]) => [name, d.precision, d.recall])),
    "## Latency and cost",
    table(
      ["Metric", "Result"],
      [
        ["Average latency", `${Math.round(average)} ms`],
        ["p95 latency", `${p95} ms`],
        [
          "Total cost",
          tokens.includes(null)
            ? "not available (token usage was not reported for every call)"
            : `$${((totalTokens / 1e6) * USD_PER_MILLION_INPUT_TOKENS).toFixed(6)} (${totalTokens} input tokens)`,
        ],
      ],
    ),
    `## Misses (${misses.length})`,
    misses.length === 0
      ? "None."
      : table(
          ["Question", "Expected", "Got", "Confidence"],
          misses.map((r) => [
            r.question,
            describeExpected(r.expected),
            describeGot(r.decision),
            pct(r.trace.signals.confidence),
          ]),
        ),
  ]
    .filter(Boolean)
    .join("\n\n");
}

/** Re-decides the recorded signals at each threshold, so it costs no extra Jev calls. */
function sweep(runs: Run[], name: "CARD_THRESHOLD" | "ANSWERED_THRESHOLD", from: number, to: number): string {
  const cardRuns = runs.filter(isCardRun);
  const unansweredRuns = runs.filter((run) => run.expected.kind === "unanswered");
  // Counted in hundredths, to avoid floating point drift.
  const steps = Math.round((to - from) * 20) + 1;
  const rows = Array.from({ length: steps }, (_, i) => {
    const value = (Math.round(from * 100) + i * 5) / 100;
    const at = (run: Run) => decide(run.trace.signals, { ...THRESHOLDS, [name]: value });
    const isFallback = (run: Run) => at(run).outcome === "fallback";
    const isWrongCard = (run: Run) => at(run).outcome === "card" && !isCorrect(run, at(run));
    return [
      value.toFixed(2),
      count(cardRuns, (run) => isCorrect(run, at(run))),
      count(cardRuns, isWrongCard),
      count(cardRuns, isFallback),
      count(unansweredRuns, isFallback),
    ];
  });
  return [
    `## ${name} sweep`,
    table(["Threshold", "Right card first", "Wrong card shown", "Fallback", "Unanswered caught"], rows),
  ].join("\n\n");
}

// ---------- Main ----------

async function main() {
  if (!process.env.TYPESAFE_API_KEY) {
    throw new Error("TYPESAFE_API_KEY is not set. Add it to .env or .env.local.");
  }

  const runs: Run[] = [];
  const failed: TestCase[] = [];

  for (let i = 0; i < testCases.length; i += CONCURRENCY) {
    const batch = testCases.slice(i, i + CONCURRENCY);
    const results = await Promise.all(batch.map(({ question }) => routeQuestion(question, cards)));
    results.forEach(({ trace, ...decision }, j) => {
      if (trace) runs.push({ ...batch[j], decision, trace });
      else failed.push(batch[j]);
    });
    if (runs.length === 0) throw new Error("Every Jev call in the first batch failed. Check the API key.");
  }

  const sections = [report(runs, failed)];
  if (process.argv.includes("--sweep")) {
    sections.push(sweep(runs, "CARD_THRESHOLD", 0.3, 0.8), sweep(runs, "ANSWERED_THRESHOLD", 0.1, 0.7));
  }

  const output = `${sections.join("\n\n")}\n`;
  console.log(output);
  writeFileSync("eval-results.md", output);
  if (failed.length > 0) process.exitCode = 1;
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
});
