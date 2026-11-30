import "server-only";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import type { Card, PublicCard } from "./types";

/** Optional in development. Required in production, where every dead end points to it. */
export function getContactEmail(): string | null {
  const email = process.env.CONTACT_EMAIL?.trim() || null;
  if (!email && process.env.NODE_ENV === "production") {
    throw new Error("CONTACT_EMAIL must be set to build the site for production.");
  }
  return email;
}

/** Resume links are hidden until public/resume.pdf exists. Evaluated at build time. */
export const hasResume = () => existsSync(join(process.cwd(), "public", "resume.pdf"));

/** Crystal's private reminders by card id, from an optional file that is never committed. */
function readNotes(): Record<string, string> {
  const path = join(process.cwd(), "content", "notes.local.json");
  return existsSync(path) ? JSON.parse(readFileSync(path, "utf8")) : {};
}

/** Drops fields the browser doesn't need and fills in {CONTACT_EMAIL}. */
export function toPublicCard({ id, title, body, links, status }: Card): PublicCard {
  const isDev = process.env.NODE_ENV === "development";
  return {
    id,
    title,
    body: body.replace("{CONTACT_EMAIL}", () => getContactEmail() ?? "[CONTACT_EMAIL is not set]"),
    links: links.filter((link) => link.href !== "/resume.pdf" || hasResume()),
    ...(isDev && { status, note: readNotes()[id] }),
  };
}
