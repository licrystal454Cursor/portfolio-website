const LINK = /(https?:\/\/[^\s]+|[\w.+-]+@[\w-]+(?:\.[\w-]+)+)/;

/** Renders text unchanged, with URLs and email addresses made clickable. */
export function RichText({ text }: { text: string }) {
  // split() with one capture group puts the matches at odd indexes.
  return text.split(LINK).map((part, i) =>
    i % 2 === 0 ? (
      part
    ) : (
      <a key={i} href={part.startsWith("http") ? part : `mailto:${part}`} className="link break-words">
        {part}
      </a>
    ),
  );
}
