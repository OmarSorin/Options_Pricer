import type { ReactNode } from "react";

// The frame shared by the share price charts (PathChart, FanChart): price grid, strike line,
// and the labels below. Everything is placed in percentages, so it fits any screen width.

export type Range = [low: number, high: number];

/**
 * The price scale: $60 to $140 like the payoff charts, so the two look alike. It grows in
 * steps of $20 only when a path leaves that range.
 */
export function priceRange(paths: number[][]): Range {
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

/** How far down the chart a price goes, as a percentage. */
export const toY = (price: number, [low, high]: Range) => ((high - price) / (high - low)) * 100;

/** A path as an SVG line, from today on the left to expiry day on the right. */
export function pathD(prices: number[], range: Range): string {
  const days = prices.length - 1;
  return "M" + prices.map((price, day) => `${(day / days) * 100},${toY(price, range)}`).join("L");
}

type Props = { range: Range; strike: number; label: string; children?: ReactNode };

/** The chart area with its grid and strike line; the paths go inside as children. */
export function PriceAxes({ range, strike, label, children }: Props) {
  return (
    <>
      <div className="path-chart" role="img" aria-label={label}>
        {gridPrices(...range).map((price) => (
          <span key={price} className="grid-line" style={{ top: `${toY(price, range)}%` }}>
            {price !== strike && <span>${price}</span>}
          </span>
        ))}
        {/* Labelled below the chart: every path starts at $100, so a label here would be crossed. */}
        <span className="strike-line" style={{ top: `${toY(strike, range)}%` }} />
        {children}
      </div>
      <div className="path-times" aria-hidden="true">
        <span>Today</span>
        <span className="strike-key">Strike ${strike}</span>
        <span>Expiry day</span>
      </div>
    </>
  );
}
