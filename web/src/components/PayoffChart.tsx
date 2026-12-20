import { useId, useState } from "react";
import { aheadOrBehind } from "../payoff";
import { MAX_PRICE, MIN_PRICE, PriceSlider } from "./PriceSlider";

/** One line on the chart: what you end up with, in dollars, for each share price. */
export type Line = { name: string; profit: (sharePrice: number) => number };

const MAX_PROFIT = 40; // the chart goes from $40 behind to $40 ahead

// Where something goes on the chart, as a percentage from the left and from the top.
const x = (sharePrice: number) => ((sharePrice - MIN_PRICE) / (MAX_PRICE - MIN_PRICE)) * 100;
const y = (profit: number) => ((MAX_PROFIT - profit) / (2 * MAX_PROFIT)) * 100;

/** The line as an SVG path: one point for each whole dollar, joined up. */
export function toPath(profit: Line["profit"]): string {
  const points: string[] = [];
  for (let sharePrice = MIN_PRICE; sharePrice <= MAX_PRICE; sharePrice++) {
    points.push(`${x(sharePrice)},${y(profit(sharePrice))}`);
  }
  return "M" + points.join("L");
}

/**
 * A payoff chart with a slider right below it, so the handle always sits under the dots.
 * The results are also written out, so nobody has to read them off the chart.
 */
export function PayoffChart({ lines }: { lines: Line[] }) {
  const [sharePrice, setSharePrice] = useState(110);
  // The labels go in the empty upper corner: left for a line that rises, right for one that falls.
  const fallsToTheRight = lines[0].profit(MIN_PRICE) > lines[0].profit(MAX_PRICE);
  const sliderId = useId(); // two charts can be on the page while one screen replaces another

  return (
    <div className="play">
      <label htmlFor={sliderId}>
        Share price on expiry day <output>${sharePrice}</output>
      </label>

      <div className={fallsToTheRight ? "chart labels-right" : "chart"} role="img" aria-label={`Payoff chart: ${lines.map((l) => l.name).join(" and ")}`}>
        {[20, 0, -20].map((profit) => (
          <span key={profit} className={profit === 0 ? "grid-line grid-zero" : "grid-line"} style={{ top: `${y(profit)}%` }}>
            <span>{profit === 0 ? "even" : aheadOrBehind(profit)}</span>
          </span>
        ))}
        <span className="chart-marker" style={{ left: `${x(sharePrice)}%` }} />
        {/* Stretched to fill the chart. CSS keeps the line width the same however it is stretched. */}
        <svg viewBox="0 0 100 100" preserveAspectRatio="none">
          {lines.map((line, i) => (
            <path key={line.name} className={`line-${i + 1}`} d={toPath(line.profit)} />
          ))}
        </svg>
        {lines.map((line, i) => (
          <span
            key={line.name}
            className={`dot line-${i + 1}`}
            style={{ left: `${x(sharePrice)}%`, top: `${y(line.profit(sharePrice))}%` }}
          />
        ))}
      </div>

      <div className="chart-prices" aria-hidden="true">
        {[60, 80, 100, 120, 140].map((price) => (
          <span key={price} style={{ left: `${x(price)}%` }}>
            ${price}
          </span>
        ))}
      </div>
      <PriceSlider id={sliderId} value={sharePrice} onChange={setSharePrice} />

      <ul className="results">
        {lines.map((line, i) => (
          <li key={line.name}>
            <span className={`key line-${i + 1}`} />
            <span>{line.name}</span>
            <strong>{aheadOrBehind(line.profit(sharePrice))}</strong>
          </li>
        ))}
      </ul>
    </div>
  );
}
