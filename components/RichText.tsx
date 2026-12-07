import type { CSSProperties } from "react";

const LINK = /(https?:\/\/[^\s]+|[\w.+-]+@[\w-]+(?:\.[\w-]+)+)/;
const escapeRegExp = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

type Props = { text: string; emphasize?: string[] };

/** Renders text unchanged, with the given phrases marked and URLs and email addresses clickable. */
export function RichText({ text, emphasize = [] }: Props) {
  if (emphasize.length === 0) return <Linked text={text} />;

  const pattern = new RegExp(`(${emphasize.map(escapeRegExp).join("|")})`);
  // split() with one capture group puts the matches at odd indexes.
  return text.split(pattern).map((part, i) =>
    i % 2 === 0 ? (
      <Linked key={i} text={part} />
    ) : (
      <mark key={i} style={{ "--i": (i - 1) / 2 } as CSSProperties}>
        {part}
      </mark>
    ),
  );
}

function Linked({ text }: { text: string }) {
  return text.split(LINK).map((part, i) =>
    i % 2 === 0 ? (
      part
    ) : (
      <a key={i} href={part.startsWith("http") ? part : `mailto:${part}`}>
        {part}
      </a>
    ),
  );
}
