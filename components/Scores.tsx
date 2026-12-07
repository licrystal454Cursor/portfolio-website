"use client";

import { useEffect, useRef } from "react";
import { label } from "@/lib/highlights";
import type { PublicCard } from "@/lib/types";
import { prefersReducedMotion } from "./useAsk";
import { isFilled } from "./dither";

const SIZE = 20;
const FRAME_MS = 60;

type Props = {
  cards: PublicCard[];
  /** One probability per card. */
  shades: number[];
  busy: boolean;
  won: string | undefined;
};

/** One square per answer, filled in as far as Jev thought it was the right one. */
export function Scores({ cards, shades, busy, won }: Props) {
  const grid = useRef<HTMLDivElement>(null);
  const shown = useRef<number[]>([]);

  useEffect(() => {
    const squares = [...(grid.current?.querySelectorAll("canvas") ?? [])];
    const still = prefersReducedMotion();
    let frame = 0;
    let last = 0;

    function step() {
      let settled = !busy;
      squares.forEach((square, i) => {
        const now = shown.current[i] ?? 0;
        let next = shades[i] ?? 0;
        if (busy && !still) next = Math.random() * 0.6;
        else if (!still && Math.abs(next - now) > 0.02) {
          next = now + (next - now) * 0.3;
          settled = false;
        }
        shown.current[i] = next;
        fill(square, next);
      });
      return settled || still;
    }
    function tick(time: number) {
      if (time - last > FRAME_MS) {
        last = time;
        if (step()) return;
      }
      frame = requestAnimationFrame(tick);
    }
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [shades, busy]);

  return (
    <div ref={grid} className="scores" aria-hidden>
      {cards.map((card) => (
        <div key={card.id} className={card.id === won ? "won" : undefined}>
          <canvas width={SIZE} height={SIZE} />
          <span>{label(card)}</span>
        </div>
      ))}
    </div>
  );
}

function fill(square: HTMLCanvasElement, shade: number) {
  const ink = square.getContext("2d");
  if (!ink) return;
  ink.clearRect(0, 0, SIZE, SIZE);
  for (let y = 0; y < SIZE; y++) {
    for (let x = 0; x < SIZE; x++) if (isFilled(x, y, shade)) ink.fillRect(x, y, 1, 1);
  }
}
