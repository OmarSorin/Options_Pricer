import { motion, useIsPresent } from "motion/react";
import { useEffect, type ReactNode } from "react";

/**
 * A whole page: home, or one lesson. The new page fades in on top of the old one, which
 * stays solid underneath until it is covered, so the background never flickers.
 */
export function Page({ children }: { children: ReactNode }) {
  const isPresent = useIsPresent(); // false while this page is on its way out

  // The braces matter: without them the effect returns scrollTo's result, which is a Promise in
  // newer browsers, and React would try to call it as the clean-up function.
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  return (
    <motion.div
      className="page"
      style={{ zIndex: isPresent ? 1 : 0 }}
      inert={!isPresent} // a page that is leaving can't be clicked or focused
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0.99 }} // gives the new page time to cover this one
      transition={{ duration: 0.3, ease: "easeOut" }}
    >
      {children}
    </motion.div>
  );
}
