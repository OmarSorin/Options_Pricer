import { AnimatePresence } from "motion/react";
import { useEffect, useState } from "react";
import { Home } from "./components/Home";
import { LessonPlayer } from "./components/LessonPlayer";
import { Page } from "./components/Page";
import { lessons } from "./lessons";
import { loadProgress, saveProgress } from "./progress";

/**
 * The address says which page to show: "#/lesson/1/3" is lesson 1, screen 3. Keeping the
 * screen there means the browser's own Back button moves between screens.
 * Anything that isn't a real screen gives null, which shows the home page.
 */
function parseAddress(hash: string) {
  const match = hash.match(/^#\/lesson\/(\d+)\/(\d+)$/);
  if (!match) return null;
  const lesson = lessons.find((l) => l.id === Number(match[1]));
  const screenNumber = Number(match[2]);
  return lesson?.screens[screenNumber - 1] ? { lesson, screenNumber } : null;
}

export default function App() {
  const [hash, setHash] = useState(window.location.hash);
  const [progress, setProgress] = useState(loadProgress);
  const current = parseAddress(hash);
  const lessonId = current?.lesson.id;
  const screenNumber = current?.screenNumber;

  useEffect(() => {
    const onChange = () => setHash(window.location.hash);
    window.addEventListener("hashchange", onChange);
    return () => window.removeEventListener("hashchange", onChange);
  }, []);

  // Remember the last screen visited, so the home page can offer "Continue".
  useEffect(() => {
    if (lessonId === undefined || screenNumber === undefined) return;
    setProgress((p) => ({ ...p, place: { ...p.place, [lessonId]: screenNumber } }));
  }, [lessonId, screenNumber]);

  useEffect(() => saveProgress(progress), [progress]);

  function finish(id: number) {
    setProgress((p) => ({
      completed: p.completed.includes(id) ? p.completed : [...p.completed, id],
      place: { ...p.place, [id]: 1 }, // opening it again starts from the beginning
    }));
    window.location.hash = "#/";
  }

  return (
    <div className="stage">
      <AnimatePresence initial={false}>
        <Page key={current ? current.lesson.id : "home"}>
          {current ? (
            <LessonPlayer
              lesson={current.lesson}
              screenNumber={current.screenNumber}
              alreadyDone={progress.completed.includes(current.lesson.id)}
              goTo={(n) => (window.location.hash = `#/lesson/${current.lesson.id}/${n}`)}
              onFinish={() => finish(current.lesson.id)}
            />
          ) : (
            <Home progress={progress} />
          )}
        </Page>
      </AnimatePresence>
    </div>
  );
}
