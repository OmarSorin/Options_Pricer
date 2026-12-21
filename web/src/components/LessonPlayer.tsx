import { AnimatePresence, useReducedMotion } from "motion/react";
import { useState } from "react";
import type { Lesson } from "../lessons/types";
import { Awning } from "./Awning";
import { LessonScreen } from "./LessonScreen";
import { QuickCheck } from "./QuickCheck";

type Props = {
  lesson: Lesson;
  screenNumber: number; // counting from 1, as in the address bar
  alreadyDone: boolean;
  goTo: (screenNumber: number) => void;
  onFinish: () => void;
};

/** Shows one screen of a lesson at a time, with Back and Next. */
export function LessonPlayer({ lesson, screenNumber, alreadyDone, goTo, onFinish }: Props) {
  const [solved, setSolved] = useState<number[]>([]); // screens whose check was answered correctly
  const [pressedEarly, setPressedEarly] = useState(false); // Next was pressed while locked
  const [shaking, setShaking] = useState(false);
  const lastMove = useDirection(screenNumber);
  // Visitors who ask their system for less motion get direction 0: screens fade without sliding.
  const direction = useReducedMotion() ? 0 : lastMove;

  const screen = lesson.screens[screenNumber - 1];
  const isLast = screenNumber === lesson.screens.length;
  const mayContinue = !screen.check || alreadyDone || solved.includes(screenNumber);

  function next() {
    setPressedEarly(!mayContinue);
    setShaking(!mayContinue);
    if (mayContinue) isLast ? onFinish() : goTo(screenNumber + 1);
  }

  return (
    <>
      <Awning done={lesson.screens.map((_, i) => i < screenNumber)} />
      <main className="lesson">
        <nav aria-label="Lesson">
          <a href="#/">All lessons</a>
          <span>
            Screen {screenNumber} of {lesson.screens.length}
          </span>
        </nav>

        <div className="stage">
          {/* Keeps the old screen on the page until its exit animation has finished. */}
          <AnimatePresence initial={false} custom={direction}>
            <LessonScreen key={screenNumber} title={screen.title} direction={direction}>
              {screen.body}
              {screen.check && (
                <QuickCheck
                  check={screen.check}
                  pressedEarly={pressedEarly}
                  onChoose={(correct) => {
                    setPressedEarly(false);
                    if (correct) setSolved((before) => [...before, screenNumber]);
                  }}
                />
              )}
              {screen.more && (
                <details className="more">
                  <summary>More detail</summary>
                  {screen.more}
                </details>
              )}
            </LessonScreen>
          </AnimatePresence>
        </div>

        <div className="steps">
          {screenNumber > 1 && (
            <button
              type="button"
              className="button button-quiet"
              onClick={() => {
                setPressedEarly(false);
                goTo(screenNumber - 1);
              }}
            >
              Back
            </button>
          )}
          {/* aria-disabled, not disabled: a locked button should still answer when pressed. */}
          <button
            type="button"
            className={shaking ? "button shake" : "button"}
            aria-disabled={!mayContinue}
            onClick={next}
            onAnimationEnd={() => setShaking(false)}
          >
            {isLast ? "Finish lesson" : "Next"}
          </button>
        </div>
      </main>
    </>
  );
}

/** 1 if the last move was forward, -1 if it was back (including the browser's Back button). */
function useDirection(screenNumber: number): number {
  const [last, setLast] = useState({ screenNumber, direction: 1 });
  if (last.screenNumber === screenNumber) return last.direction;
  const direction = screenNumber > last.screenNumber ? 1 : -1;
  setLast({ screenNumber, direction });
  return direction;
}
