import { motion, useIsPresent, type Variants } from "motion/react";
import { useEffect, useRef, type ReactNode } from "react";

const DISTANCE = 56; // pixels each screen slides

// direction is 1 going forward and -1 going back, so Back plays the same path in reverse.
const slide: Variants = {
  enter: (direction: number) => ({ x: direction * DISTANCE, opacity: 0 }),
  rest: { x: 0, opacity: 1 },
  exit: (direction: number) => ({
    x: -direction * DISTANCE,
    opacity: 0,
    transition: { opacity: { duration: 0.12 } }, // fades fast, so the two texts hardly overlap
  }),
};

/** One screen of a lesson. It slides in when it appears and out when it is replaced. */
export function LessonScreen({ title, direction, children }: { title: string; direction: number; children: ReactNode }) {
  const heading = useRef<HTMLHeadingElement>(null);
  const isPresent = useIsPresent(); // false while this screen is on its way out

  // A new screen starts at the top, and keyboard and screen-reader users start at its heading.
  useEffect(() => {
    window.scrollTo(0, 0);
    heading.current?.focus({ preventScroll: true });
  }, []);

  return (
    <motion.article
      inert={!isPresent}
      custom={direction}
      variants={slide}
      initial="enter"
      animate="rest"
      exit="exit"
      // A spring can change its target halfway, so quick taps never have to wait for it.
      transition={{ x: { type: "spring", bounce: 0, duration: 0.4 }, opacity: { duration: 0.25 } }}
    >
      <h1 ref={heading} tabIndex={-1}>
        {title}
      </h1>
      {children}
    </motion.article>
  );
}
