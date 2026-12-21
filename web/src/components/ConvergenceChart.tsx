import { fetchMonteCarlo, fetchPrice, POPPYSEED_SIGMA, randomSeed, SHARE_PRICE, type PriceRequest } from "../api";
import { usePlay } from "./usePlay";

/** How many imagined futures each point uses: evenly spaced on a log scale, 10 to 100,000. */
export const FUTURES = [10, 30, 100, 300, 1_000, 3_000, 10_000, 30_000, 100_000];
const IN_WORDS = [10, 1_000, 100_000]; // the points the results list spells out

// Maya's call from the earlier lessons.
const MAYAS_CALL: PriceRequest = { S: SHARE_PRICE, K: 100, months: 3, sigma: POPPYSEED_SIGMA, option: "call" };

/** Price scale: whole dollars around everything drawn, at least $2 either side of the formula. */
export function priceScale(lows: number[], highs: number[], formula: number) {
  const bottom = Math.max(0, Math.min(...lows, formula - 2));
  const top = Math.max(...highs, formula + 2);
  // Try steps of $1, $2, $5, $10, $20, ... and take the first that needs at most 6 grid lines
  // once both ends are rounded out to a whole step.
  for (let i = 0; ; i++) {
    const step = [1, 2, 5][i % 3] * 10 ** Math.floor(i / 3);
    const low = Math.floor(bottom / step) * step;
    const high = Math.ceil(top / step) * step;
    if ((high - low) / step <= 5) {
      const lines = [];
      for (let price = low; price <= high; price += step) lines.push(price);
      return { low, high, lines };
    }
  }
}

const money = (price: number) => `$${price.toFixed(2)}`;

/**
 * Monte Carlo pricing as a picture: the simulated price of Maya's call as the number of
 * imagined futures grows, closing in on the formula's price. Every run uses one seed for all
 * its points, so each point adds futures to the ones before (one growing sample).
 */
export function ConvergenceChart() {
  const { shown, failed, play, results } = usePlay(async () => {
    const seed = randomSeed();
    const [formula, ...estimates] = await Promise.all([
      fetchPrice(MAYAS_CALL),
      ...FUTURES.map((paths) => fetchMonteCarlo(MAYAS_CALL, paths, seed)),
    ]);
    return { formula, estimates };
  });

  const result = shown?.value;
  // The likely range of the true price after n futures: the estimate ± 1.96 standard errors.
  const lows = result?.estimates.map((e) => e.price - 1.96 * e.std_error) ?? [];
  const highs = result?.estimates.map((e) => e.price + 1.96 * e.std_error) ?? [];
  const formula = result?.formula ?? 5;
  const { low, high, lines } = priceScale(lows, highs, formula);

  const x = (futures: number) => ((Math.log10(futures) - 1) / 4) * 100;
  const y = (price: number) => ((high - Math.min(Math.max(price, low), high)) / (high - low)) * 100;
  const line = (prices: number[]) => prices.map((price, i) => `${x(FUTURES[i])},${y(price)}`).join("L");

  return (
    <div className="play path-play">
      <button type="button" className="button button-quiet" onClick={play}>
        {result ? "Run again" : "Run the simulation"}
      </button>
      {failed && (
        <p role="alert" className="note">
          The simulation can’t reach its price server right now. Please try again in a moment.
        </p>
      )}
      <div className="path-chart" role="img" aria-label="Simulated price as the number of imagined futures grows, next to the formula’s price">
        {lines.map((price) => (
          <span key={price} className="grid-line" style={{ top: `${y(price)}%` }}>
            <span>${price}</span>
          </span>
        ))}
        {result && (
          <div key={shown.play}>
            <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="sweep">
              <path className="band" d={`M${line(highs)}L${line(lows).split("L").reverse().join("L")}Z`} />
              <path className="line-1" d={`M${line(result.estimates.map((e) => e.price))}`} />
            </svg>
            {/* After the simulated line, so it is drawn on top where the two meet. */}
            <span className="strike-line formula-line" style={{ top: `${y(formula)}%` }} />
            <span className="dot late line-1" style={{ left: "100%", top: `${y(result.estimates[FUTURES.length - 1].price)}%` }} />
          </div>
        )}
      </div>
      <div className="futures-axis" aria-hidden="true">
        {IN_WORDS.map((n) => (
          <span key={n} style={{ left: `${x(n)}%` }}>
            {n.toLocaleString("en-US")}
          </span>
        ))}
      </div>
      <p className="axis-caption">Number of imagined futures</p>
      <div ref={results} className="play-results">
        <div className="chart-legend" aria-hidden="true">
          <span>
            <span className="key line-1" /> Simulated price
          </span>
          <span>
            <span className="band-key" /> Likely range
          </span>
          <span className="strike-key formula-key">The formula</span>
        </div>

        {result && (
          <ul key={shown.play} className="results late" aria-live="polite">
            {IN_WORDS.map((futures) => (
              <li key={futures}>
                <span>{futures.toLocaleString("en-US")} futures</span>
                <strong>{money(result.estimates[FUTURES.indexOf(futures)].price)}</strong>
              </li>
            ))}
            <li>
              <span>The formula</span>
              <strong>{money(formula)}</strong>
            </li>
          </ul>
        )}
      </div>
    </div>
  );
}
