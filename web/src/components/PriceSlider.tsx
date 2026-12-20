import type { CSSProperties } from "react";

// Every slider and chart in the lessons covers the same share prices, so they are easy to compare.
export const MIN_PRICE = 60;
export const MAX_PRICE = 140;

type Props = { id: string; value: number; onChange: (sharePrice: number) => void };

/** Picks a share price. Give it an id, and a <label> somewhere with that id in htmlFor. */
export function PriceSlider({ id, value, onChange }: Props) {
  const filled = ((value - MIN_PRICE) / (MAX_PRICE - MIN_PRICE)) * 100;
  return (
    <input
      id={id}
      type="range"
      min={MIN_PRICE}
      max={MAX_PRICE}
      value={value}
      style={{ "--filled": `${filled}%` } as CSSProperties}
      aria-valuetext={`$${value}`} // screen readers say "$110", not "62 percent"
      onChange={(e) => onChange(Number(e.target.value))}
    />
  );
}
