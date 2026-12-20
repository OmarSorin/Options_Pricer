import { lessons } from "../lessons";
import type { Progress } from "../progress";
import { Awning } from "./Awning";

export function Home({ progress }: { progress: Progress }) {
  const isDone = (id: number) => progress.completed.includes(id);
  const linkTo = (id: number) => `#/lesson/${id}/${progress.place[id] ?? 1}`;
  const next = lessons.find((l) => l.screens.length > 0 && !isDone(l.id));

  return (
    <>
      <Awning done={lessons.map((l) => isDone(l.id))} />
      <main>
        <h1>Options from Zero</h1>
        <p className="lead">
          Learn what stock options are, how they work and what they cost, with the help of one small bakery. Six
          lessons, about five minutes each. You don’t need to know anything about finance.
        </p>
        {next ? (
          <a className="button" href={linkTo(next.id)}>
            {(progress.place[next.id] ?? 1) > 1 ? "Continue" : "Start"} lesson {next.id}
          </a>
        ) : (
          <p>You’ve finished every lesson that’s ready. More are on the way.</p>
        )}

        <h2 id="lessons-heading">Lessons</h2>
        <ol className="lessons" aria-labelledby="lessons-heading">
          {lessons.map((lesson) => (
            <li key={lesson.id} className={lesson.screens.length > 0 ? "lesson-ready" : undefined}>
              <div>
                {lesson.screens.length > 0 ? <a href={linkTo(lesson.id)}>{lesson.title}</a> : <span>{lesson.title}</span>}
                <p>{lesson.summary}</p>
              </div>
              {isDone(lesson.id) && <span className="tag tag-done">Done</span>}
              {lesson.screens.length === 0 && <span className="tag">Coming soon</span>}
            </li>
          ))}
        </ol>
      </main>
      <footer>For learning only, not financial advice. Poppyseed Bakery is invented... or is it? 👀</footer>
    </>
  );
}
