import type { Outcome, RouteResult } from "@/lib/types";

const percent = (p: number) => `${Math.round(p * 100)}%`;

const REASONS: Record<Outcome, string> = {
  card: "The top card was likely enough to answer this.",
  contact: "This looked like a request to get in touch.",
  "off-topic": "This didn't look like a question about Crystal.",
  inappropriate: "This looked rude or too personal to answer.",
  fallback: "No card was likely enough to answer this.",
  error: "",
};

type Props = {
  outcome: Outcome;
  trace: NonNullable<RouteResult["trace"]>;
  titles: Map<string, string>;
};

export function HowChosen({ outcome, trace, titles }: Props) {
  const { signals, latencyMs, model } = trace;
  const checks = [
    ["About Crystal", signals.aboutCrystal],
    ["Answered by a card", signals.answered],
    ["Wants to get in touch", signals.wantsContact],
    ["Inappropriate", signals.inappropriate],
  ] as const;

  return (
    <details className="border-t border-rule pt-4 font-sans text-sm">
      <summary className="w-fit cursor-pointer text-accent">How was this answer chosen?</summary>
      <p className="mt-4">{REASONS[outcome]}</p>
      <ol className="mt-4 space-y-3">
        {signals.ranked.slice(0, 3).map(({ id, probability }) => (
          <li key={id}>
            <div className="flex justify-between gap-4">
              <span>{titles.get(id) ?? id}</span>
              <span className="tabular-nums">{percent(probability)}</span>
            </div>
            <div className="mt-1 h-1.5 rounded-full bg-rule" aria-hidden>
              <div className="h-full rounded-full bg-accent" style={{ width: percent(probability) }} />
            </div>
          </li>
        ))}
      </ol>
      <dl className="mt-4 flex flex-wrap gap-x-6 gap-y-2">
        {checks.map(([label, value]) => (
          <Stat key={label} label={label} value={percent(value)} />
        ))}
        <Stat label="Confidence" value={percent(signals.confidence)} />
        <Stat label="Jev latency" value={`${latencyMs} ms`} />
        <Stat label="Model" value={model} />
      </dl>
    </details>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex gap-2">
      <dt>{label}</dt>
      <dd className="text-heading tabular-nums">{value}</dd>
    </div>
  );
}
