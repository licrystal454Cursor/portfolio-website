"use client";

import { useEffect, useRef } from "react";
import { prefersReducedMotion } from "./useAsk";
import { isFilled } from "./dither";

const WORDS = ["CRYSTAL ", "LI"];
/** The font is monospaced, so a whole space is wider than it needs to be. */
const SPACE_TRIMMED = 55;
const FRAME_MS = 70;

/** The name in black pixels, with a band of dithering that sweeps across it and follows the pointer. */
export function PixelName() {
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => (canvas.current ? paint(canvas.current) : undefined), []);
  return (
    <h1 aria-label="Crystal Li">
      <canvas ref={canvas} aria-hidden />
    </h1>
  );
}

function paint(canvas: HTMLCanvasElement) {
  const cleanup = new AbortController();
  const { signal } = cleanup;
  const ink = canvas.getContext("2d");
  if (!ink) return;
  let letters = new Uint8ClampedArray();
  let pointer: { x: number; y: number } | null = null;
  let frame = 0;
  let last = 0;

  /** Draws the name once at pixel size, to know which pixels belong to a letter. */
  function size() {
    const width = canvas.clientWidth;
    const cell = width < 700 ? 2 : Math.round(width / 300);
    canvas.width = Math.floor(width / cell);
    const family = getComputedStyle(canvas).fontFamily;
    const mask = document.createElement("canvas");
    const pen = mask.getContext("2d", { willReadFrequently: true });
    if (!pen) return;
    pen.font = `100px ${family}`;
    const natural = pen.measureText(WORDS.join(""));
    const second = pen.measureText(WORDS[0]).width - SPACE_TRIMMED;
    const scale = canvas.width / (natural.width - SPACE_TRIMMED);
    const fontSize = Math.floor(100 * scale);
    mask.width = canvas.width;
    mask.height = canvas.height = Math.ceil(natural.actualBoundingBoxAscent * scale);
    pen.font = `${fontSize}px ${family}`;
    pen.textBaseline = "alphabetic";
    pen.fillText(WORDS[0], 0, mask.height);
    pen.fillText(WORDS[1], second * scale, mask.height);
    letters = pen.getImageData(0, 0, mask.width, mask.height).data;
    draw(0);
  }

  function draw(now: number) {
    const { width, height } = canvas;
    if (!ink || letters.length !== width * height * 4) return;
    ink.clearRect(0, 0, width, height);
    const sweep = ((now / 5000) % 1.6) - 0.3;
    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        if (letters[(y * width + x) * 4 + 3] < 128) continue;
        const band = Math.exp(-(((x / width + y / height / 8 - sweep) * 9) ** 2));
        const near = pointer ? Math.exp(-((x - pointer.x) ** 2 + (y - pointer.y) ** 2) / 260) : 0;
        if (isFilled(x, y, 1 - 0.75 * Math.max(now ? band : 0, near))) ink.fillRect(x, y, 1, 1);
      }
    }
  }

  function tick(now: number) {
    frame = requestAnimationFrame(tick);
    if (now - last < FRAME_MS || prefersReducedMotion()) return;
    last = now;
    draw(now);
  }

  window.addEventListener("resize", size, { signal });
  window.addEventListener(
    "pointermove",
    (event) => {
      const box = canvas.getBoundingClientRect();
      const scale = canvas.width / box.width;
      pointer = { x: (event.clientX - box.left) * scale, y: (event.clientY - box.top) * scale };
    },
    { signal },
  );
  const observer = new IntersectionObserver(([entry]) => {
    cancelAnimationFrame(frame);
    if (entry.isIntersecting) frame = requestAnimationFrame(tick);
  });
  observer.observe(canvas);

  size();
  // Waits for the pixel font, which nothing else on the page may have asked for yet.
  void document.fonts.load(`20px ${getComputedStyle(canvas).fontFamily}`).then(() => {
    if (!signal.aborted) size();
  });

  return () => {
    cleanup.abort();
    observer.disconnect();
    cancelAnimationFrame(frame);
  };
}
