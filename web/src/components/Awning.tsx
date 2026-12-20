/**
 * The striped shop awning at the top of every page, which is also the progress bar:
 * one stripe per lesson (home) or per screen (lesson), coloured in once it is done.
 * Hidden from screen readers, because the page says the same thing in words.
 */
export function Awning({ done }: { done: boolean[] }) {
  return (
    <div className="awning" aria-hidden="true">
      {done.map((isDone, i) => (
        <span key={i} className={isDone ? "stripe stripe-done" : "stripe"} />
      ))}
    </div>
  );
}
