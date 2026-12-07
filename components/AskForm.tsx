import type { Ref } from "react";
import { MAX_QUESTION_LENGTH } from "@/lib/config";

type Props = {
  question: string;
  onChange: (question: string) => void;
  onAsk: (question: string) => void;
  ref?: Ref<HTMLFormElement>;
};

export function AskForm({ question, onChange, onAsk, ref }: Props) {
  return (
    <form
      ref={ref}
      className="ask-form"
      onSubmit={(event) => {
        event.preventDefault();
        onAsk(question);
      }}
    >
      <input
        aria-label="Your question"
        value={question}
        onChange={(event) => onChange(event.target.value)}
        maxLength={MAX_QUESTION_LENGTH}
        placeholder="Ask about Crystal’s work"
        autoComplete="off"
        enterKeyHint="send"
      />
      <button type="submit">Ask</button>
    </form>
  );
}
