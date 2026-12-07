import { LINKEDIN_URL } from "@/lib/config";
import type { Outcome } from "@/lib/types";

/** Why a question got the kind of reply it did. */
export const REASONS: Record<Outcome, string> = {
  card: "The top card was likely enough to answer this.",
  contact: "This looked like a request to get in touch.",
  "off-topic": "This didn't look like a question about Crystal.",
  inappropriate: "This looked rude or too personal to answer.",
  fallback: "No card was likely enough to answer this.",
  error: "",
};

export function Message({ outcome, contactEmail }: { outcome: Outcome; contactEmail: string | null }) {
  switch (outcome) {
    case "off-topic":
      return <p className="message">I only know about Crystal. Try one of these:</p>;
    case "inappropriate":
      return <p className="message">That&rsquo;s not something this site answers.</p>;
    case "fallback":
    case "error":
      return (
        <p className="message">
          I don&rsquo;t have a good answer for that one.{" "}
          {contactEmail ? (
            <>
              Email Crystal at <a href={`mailto:${contactEmail}`}>{contactEmail}</a>.
            </>
          ) : (
            <>
              Reach Crystal on <a href={LINKEDIN_URL}>LinkedIn</a>.
            </>
          )}
        </p>
      );
    default:
      return null;
  }
}

export function RateLimited() {
  return <p className="message">That&rsquo;s a lot of questions. Try again in a minute.</p>;
}
