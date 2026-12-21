import { fetchPaths, randomSeed } from "../api";
import { pathD, PriceAxes, priceRange } from "./PriceAxes";
import { usePlay } from "./usePlay";

type Props = { sigma: number; count: number; months?: number; strike?: number };

/**
 * Many possible futures of one share price at once, drawn faintly on top of each other, and
 * how many of them end above the strike (where a call would pay something).
 */
export function FanChart({ sigma, count, months = 3, strike = 100 }: Props) {
  // One request for all the paths: a new random seed each press, path i uses seed + i.
  const { shown, failed, play, results } = usePlay(() => fetchPaths(sigma, months, randomSeed(), count));

  const paths = shown?.value;
  const range = priceRange(paths ?? []);
  const monthWords = months === 3 ? "three months" : `${months} months`;
  const paying = paths?.filter((prices) => prices[prices.length - 1] > strike).length;

  return (
    <div className="play path-play">
      <button type="button" className="button button-quiet" onClick={play}>
        {paths ? "Play again" : `Play ${count} futures`}
      </button>
      {failed && (
        <p role="alert" className="note">
          The chart can’t reach its price server right now. Please try again in a moment.
        </p>
      )}
      <PriceAxes range={range} strike={strike} label={`${count} possible paths of the share price over ${monthWords}`}>
        {paths && (
          <svg key={shown.play} viewBox="0 0 100 100" preserveAspectRatio="none" className="sweep fan">
            {paths.map((prices, i) => (
              <path key={i} className="line-1" d={pathD(prices, range)} />
            ))}
          </svg>
        )}
      </PriceAxes>

      <div ref={results} className="play-results">
        <p aria-live="polite">
          {paths && (
            <span key={shown.play} className="late">
              In {paying} of {count} futures the share ends above ${strike}, so the call pays something.
            </span>
          )}
        </p>
      </div>
    </div>
  );
}
