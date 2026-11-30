type Props = { questions: string[]; onAsk: (question: string) => void };

export function Chips({ questions, onAsk }: Props) {
  return (
    <ul className="flex flex-wrap gap-3">
      {questions.map((question) => (
        <li key={question}>
          <button type="button" className="chip" onClick={() => onAsk(question)}>
            {question}
          </button>
        </li>
      ))}
    </ul>
  );
}
