import { fetchPath, randomSeed } from "../api";
import { callPayoff } from "../payoff";
import { pathD, PriceAxes, priceRange, toY } from "./PriceAxes";
import { usePlay } from "./usePlay";

/** A share to follow: its name, and how jumpy its price is (volatility, 0.2 = 20% a year). */
export type Company = { name: string; sigma: number };

type Props = {
  companies: Company[]; // one line, or two to compare (raspberry first, blueberry second)
  months?: number;
  strike?: number;
  showCall?: boolean; // also say what a call at the strike pays at the end
};

const dollars = (price: number) => `$${Math.round(price)}`;

/**
 * One possible future of a share price, day by day, drawn from optionlab's simulation.
 * Each press of Play draws a new path; it sweeps in from left to right, like time passing.
 */
export function PathChart({ companies, months = 3, strike = 100, showCall = false }: Props) {
  const { shown, failed, play, results } = usePlay(() => Promise.all(companies.map((c) => fetchPath(c.sigma, months, randomSeed()))));

  const paths = shown?.value;
  const range = priceRange(paths ?? []);
  const monthWords = months === 3 ? "three months" : `${months} months`;

  return (
    <div className="play path-play">
      {/* Above the chart, so it is on screen when the text says "press play", even on a phone. */}
      <button type="button" className="button button-quiet" onClick={play}>
        {paths ? "Play again" : `Play ${monthWords}`}
      </button>
      {failed && (
        <p role="alert" className="note">
          The chart can’t reach its price server right now. Please try again in a moment.
        </p>
      )}
      <PriceAxes range={range} strike={strike} label={`Share price over ${monthWords}: ${companies.map((c) => c.name).join(" and ")}`}>
        {/* A new key for each play restarts the sweep. */}
        {paths && (
          <div key={shown.play}>
            <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="sweep">
              {paths.map((prices, i) => (
                <path key={i} className={`line-${i + 1}`} d={pathD(prices, range)} />
              ))}
            </svg>
            {paths.map((prices, i) => (
              <span key={i} className={`dot late line-${i + 1}`} style={{ left: "100%", top: `${toY(prices[prices.length - 1], range)}%` }} />
            ))}
          </div>
        )}
      </PriceAxes>

      <div ref={results} className="play-results">
        <ul className="results" aria-live="polite">
          {companies.map((company, i) => {
            const end = paths?.[i][paths[i].length - 1];
            const pays = end === undefined ? 0 : Math.round(callPayoff(end, strike));
            return (
              <li key={company.name}>
                <span className={`key line-${i + 1}`} />
                <span className="path-name">
                  {company.name}
                  {showCall && end !== undefined && (
                    <small key={shown?.play} className="late">
                      {/* Not "a $100 call": beginners read that as a call costing $100. The text around
                          the chart says which call this is. */}
                      Its call pays {pays > 0 ? `$${pays}` : "nothing"}
                    </small>
                  )}
                </span>
                {end !== undefined && (
                  <strong key={shown?.play} className="late">
                    ends at {dollars(end)}
                  </strong>
                )}
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}
