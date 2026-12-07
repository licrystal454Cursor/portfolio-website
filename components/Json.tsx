"use client";

import { useState, type ReactNode } from "react";

/** A value in the printout: something to show, or more lines inside braces. */
export type Value = ReactNode | Nested;
export type Entry = [key: string, value: Value];

class Nested {
  constructor(
    readonly brackets: "{}" | "[]",
    readonly entries: Entry[],
    /** Folded until clicked, with this text as the button. */
    readonly fold?: string,
  ) {}
}

export const object = (entries: Entry[]) => new Nested("{}", entries);
export const list = (items: ReactNode[]) =>
  new Nested("[]", items.map((item, i): Entry => [`${i}`, item]));
export const folded = (entries: Entry[], fold: string) => new Nested("{}", entries, fold);

/** A quoted value. The quotes are drawn by CSS so copying the text gives just the words. */
export const Text = ({ children }: { children: ReactNode }) => (
  <span className="json-text">{children}</span>
);

type Line = { id: string; depth: number; content: ReactNode };

/** Prints entries as numbered lines of JSON. */
export function Json({ entries }: { entries: Entry[] }) {
  const [open, setOpen] = useState<ReadonlySet<string>>(new Set());
  const toggle = (id: string) =>
    setOpen((ids) => {
      const next = new Set(ids);
      if (!next.delete(id)) next.add(id);
      return next;
    });

  const lines: Line[] = [{ id: "open", depth: 0, content: "{" }];
  function print(parent: Nested, path: string, depth: number) {
    parent.entries.forEach(([key, value], i) => {
      const id = `${path}/${key}`;
      const comma = i < parent.entries.length - 1 ? "," : "";
      const name = parent.brackets === "{}" && (
        <>
          <b className="json-key">{key}</b>:{" "}
        </>
      );
      if (!(value instanceof Nested)) {
        lines.push({ id, depth, content: <>{name}{value}{comma}</> });
        return;
      }
      const [start, end] = value.brackets;
      const isOpen = value.fold === undefined || open.has(id);
      const button = value.fold !== undefined && (
        <button type="button" aria-expanded={isOpen} aria-label={key} onClick={() => toggle(id)}>
          {isOpen ? "hide" : value.fold}
        </button>
      );
      lines.push({
        id,
        depth,
        content: (
          <>
            {name}
            {start} {button} {!isOpen && `${end}${comma}`}
          </>
        ),
      });
      if (!isOpen) return;
      print(value, id, depth + 1);
      lines.push({ id: `${id}/end`, depth, content: `${end}${comma}` });
    });
  }
  print(object(entries), "", 1);
  lines.push({ id: "end", depth: 0, content: "}" });

  return (
    <div className="json">
      {lines.map(({ id, depth, content }, i) => (
        <div key={id} style={{ "--depth": depth, "--line": i } as React.CSSProperties}>
          <div>
            {content}
          </div>
        </div>
      ))}
    </div>
  );
}
