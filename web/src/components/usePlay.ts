import { useRef, useState } from "react";

/**
 * Loads something new from the API each time `play` is called (a chart's Play button).
 * Only the newest press may show its result, so a slow answer to an older press never
 * replaces a newer one. `shown.play` numbers the presses; using it as a React key restarts
 * the drawing animation.
 */
export function usePlay<T>(load: () => Promise<T>) {
  const [shown, setShown] = useState<{ value: T; play: number } | null>(null);
  const [failed, setFailed] = useState(false);
  const latestPlay = useRef(0);

  async function play() {
    const thisPlay = ++latestPlay.current;
    setFailed(false);
    try {
      const value = await load();
      if (thisPlay === latestPlay.current) setShown({ value, play: thisPlay });
    } catch {
      if (thisPlay === latestPlay.current) {
        setShown(null);
        setFailed(true);
      }
    }
  }

  return { shown, failed, play };
}
