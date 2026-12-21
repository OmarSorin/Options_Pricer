import { useRef, useState } from "react";
import { fetchPath, randomSeed } from "../api";
import { callPayoff } from "../payoff";

/** A share to follow: its name, and how jumpy its price is (volatility, 0.2 = 20% a year). */
export type Company = { name: string; sigma: number };

type Props = {
  companies: Company[]; // one line, or two to compare (raspberry first, blueberry second)
  months?: number;
  strike?: number;
  showCall?: boolean; // also say what a call at the strike pays at the end
};

/**
 * The price scale: $60 to $140 like the payoff charts, so the two look alike. It grows in
 * steps of $20 only when a path leaves that range.
 */
export function priceRange(paths: number[][]): [number, number] {
  const prices = paths.flat();
  const low = Math.min(60, Math.floor(Math.min(...prices) / 20) * 20);
  const high = Math.max(140, Math.ceil(Math.max(...prices) / 20) * 20);
  return [low, high];
}

/** Grid lines every $20, or wider apart on a stretched scale, so there are never more than 6. */
export function gridPrices(low: number, high: number): number[] {
  const step = Math.ceil((high - low) / 100) * 20;
  const prices = [];
  for (let price = low; price <= high; price += step) prices.push(price);
  return prices;
}

const dollars =(price: number) => `$${Math.round(price)}`;

/**
 * One possible future of a share price, day by day, drawn from optionlab's simulation.
 * Each press of Play draws a new path; it sweeps in from left to right, like time passing.
 */
export function PathChart({ companies, months = 3, strike = 100, showCall = false }: Props) {
  // The paths on show, and which press drew them (a new number restarts the sweep).
  const [drawn, setDrawn] = useState<{ paths: number[][]; play: number } | null>(null);
  const [failed, setFailed] = useState(false);
  const latestPlay = useRef(0); // only the newest press may show its paths

  async function play() {
    const thisPlay = ++latestPlay.current;
    setFailed(false);
    try {
      const paths = await Promise.all(companies.map((c) => fetchPath(c.sigma, months, randomSeed())));
      if (thisPlay === latestPlay.current) setDrawn({ paths, play: thisPlay });
    } catch {
      if (thisPlay === latestPlay.current) {
        setDrawn(null);
        setFailed(true);
      }
    }
  }

  const paths = drawn?.paths;
  const [low, high] = priceRange(paths ?? []);
  const x = (day: number, days: number) => (day / days) * 100;
  const y = (price: number) => ((high - price) / (high - low)) * 100;
  const monthWords = months === 3 ? "three months" : `${months} months`;

  return (
    <div className="play path-play">
      <div className="path-chart" role="img" aria-label={`Share price over ${monthWords}: ${companies.map((c) => c.name).join(" and ")}`}>
        {gridPrices(low, high).map((price) => (
          <span key={price} className="grid-line" style={{ top: `${y(price)}%` }}>
            {price !== strike && <span>${price}</span>}
          </span>
        ))}
        {/* Labelled below the chart: every path starts at $100, so a label here would be crossed. */}
        <span className="strike-line" style={{ top: `${y(strike)}%` }} />

        {/* A new key for each play restarts the sweep. */}
        {paths && (
          <div key={drawn?.play}>
            <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="sweep">
              {paths.map((prices, i) => (
                <path
                  key={i}
                  className={`line-${i + 1}`}
                  d={"M" + prices.map((price, day) => `${x(day, prices.length - 1)},${y(price)}`).join("L")}
                />
              ))}
            </svg>
            {paths.map((prices, i) => (
              <span key={i} className={`dot late line-${i + 1}`} style={{ left: "100%", top: `${y(prices[prices.length - 1])}%` }} />
            ))}
          </div>
        )}
      </div>
      <div className="path-times" aria-hidden="true">
        <span>Today</span>
        <span className="strike-key">Strike ${strike}</span>
        <span>Expiry day</span>
      </div>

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
                  <small key={drawn?.play} className="late">
                    A ${strike} call pays {pays > 0 ? `$${pays}` : "nothing"}
                  </small>
                )}
              </span>
              {end !== undefined && (
                <strong key={drawn?.play} className="late">
                  ends at {dollars(end)}
                </strong>
              )}
            </li>
          );
        })}
      </ul>

      {failed && (
        <p role="alert" className="note">
          The chart can’t reach its price server right now. Please try again in a moment.
        </p>
      )}
      <button type="button" className="button button-quiet" onClick={play}>
        {paths ? "Play again" : `Play ${monthWords}`}
      </button>
    </div>
  );
}
