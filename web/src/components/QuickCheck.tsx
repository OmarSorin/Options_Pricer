import { useReducedMotion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import type { Check } from "../lessons/types";

type Props = {
  check: Check;
  pressedEarly: boolean; // the visitor pressed Next before finding the right answer
  onChoose: (correct: boolean) => void;
};

/** A multiple-choice question. Every answer explains itself, and you can try again freely. */
export function QuickCheck({ check, pressedEarly, onChoose }: Props) {
  const [chosen, setChosen] = useState<number | null>(null);
  const feedback = useRef<HTMLDivElement>(null);
  const reduceMotion = useReducedMotion();
  const answer = chosen === null ? null : check.answers[chosen];

  // On a short phone the feedback can start below the visible part of the page.
  useEffect(() => {
    if (chosen === null && !pressedEarly) return;
    feedback.current?.scrollIntoView({ block: "nearest", behavior: reduceMotion ? "auto" : "smooth" });
  }, [chosen, pressedEarly, reduceMotion]);

  function choose(index: number) {
    setChosen(index);
    onChoose(Boolean(check.answers[index].correct));
  }

  function answerClass(index: number) {
    if (index !== chosen) return "answer";
    return check.answers[index].correct ? "answer answer-right" : "answer answer-wrong shake";
  }

  return (
    <>
      <p>{check.question}</p>
      <div className="answers">
        {check.answers.map((a, i) => (
          <button key={a.text} type="button" className={answerClass(i)} aria-pressed={i === chosen} onClick={() => choose(i)}>
            {a.text}
            <Mark correct={Boolean(a.correct)} />
          </button>
        ))}
      </div>
      {/* role="status" makes screen readers read the feedback out when it appears. */}
      <div ref={feedback} role="status" className="feedback">
        {answer && (
          // The key makes each answer's feedback a new element, so its entrance plays again.
          <p key={chosen} className="appear">
            <strong>{answer.correct ? "Correct." : "Not quite."}</strong> {answer.feedback}
          </p>
        )}
        {pressedEarly && <p className="appear">{answer ? "Try another answer to go on." : "Choose an answer to go on."}</p>}
      </div>
    </>
  );
}

/** A tick or a cross. It is always there, and CSS draws its line when the answer is chosen. */
function Mark({ correct }: { correct: boolean }) {
  return (
    <svg className="mark" viewBox="0 0 24 24" aria-hidden="true">
      <path pathLength="1" d={correct ? "M4 12.5l5.5 5.5L20 7" : "M6 6l12 12M18 6L6 18"} />
    </svg>
  );
}
