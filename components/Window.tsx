"use client";

import { useRef } from "react";

type Props = {
  title: string;
  className?: string;
  children: React.ReactNode;
  ref?: React.Ref<HTMLElement>;
};

let topLayer = 1;

/** A window that can be dragged by its title bar and comes to the front when pressed. */
export function Window({ title, className = "", children, ref }: Props) {
  const offset = useRef({ x: 0, y: 0 });

  function drag(event: React.PointerEvent<HTMLElement>) {
    const bar = event.currentTarget;
    const frame = bar.parentElement;
    // On touch screens, dragging scrolls the page.
    if (!frame || event.button !== 0 || event.pointerType === "touch") return;
    event.preventDefault();
    bar.setPointerCapture(event.pointerId);
    const from = { x: event.clientX - offset.current.x, y: event.clientY - offset.current.y };
    const box = frame.getBoundingClientRect();
    // The title bar stays on screen, so a window can always be dragged back.
    const left = offset.current.x - box.left;
    const limits = { min: left, max: left + document.documentElement.clientWidth - box.width };
    const top = offset.current.y - (box.top + window.scrollY);

    const move = (e: PointerEvent) => {
      offset.current = {
        x: Math.max(limits.min, Math.min(limits.max, e.clientX - from.x)),
        y: Math.max(top, e.clientY - from.y),
      };
      frame.style.translate = `${offset.current.x}px ${offset.current.y}px`;
    };
    const stop = () => {
      bar.removeEventListener("pointermove", move);
      bar.removeEventListener("pointerup", stop);
      bar.removeEventListener("pointercancel", stop);
    };
    bar.addEventListener("pointermove", move);
    bar.addEventListener("pointerup", stop);
    bar.addEventListener("pointercancel", stop);
  }

  return (
    <section
      ref={ref}
      aria-label={title}
      className={`window ${className}`}
      onPointerDown={(event) => {
        event.currentTarget.style.zIndex = `${++topLayer}`;
      }}
    >
      <div className="window-bar" aria-hidden onPointerDown={drag}>
        <span>{title}</span>
      </div>
      <div className="window-body">{children}</div>
    </section>
  );
}
