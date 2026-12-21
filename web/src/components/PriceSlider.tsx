import type { CSSProperties } from "react";

// Every slider and chart in the lessons covers the same share prices, so they are easy to compare.
export const MIN_PRICE = 60;
export const MAX_PRICE = 140;

type Props = {
  id: string;
  value: number;
  onChange: (value: number) => void;
  min?: number;
  max?: number;
  step?: number;
  valueText?: (value: number) => string; // what screen readers say, e.g. "$110" or "3 months"
};

/**
 * Picks a share price by default, or any other number given min, max and valueText.
 * Give it an id, and a <label> somewhere with that id in htmlFor.
 */
export function PriceSlider({ id, value, onChange, min = MIN_PRICE, max = MAX_PRICE, step = 1, valueText = (v) => `$${v}` }: Props) {
  const filled = ((value - min) / (max - min)) * 100;
  return (
    <input
      id={id}
      type="range"
      min={min}
      max={max}
      step={step}
      value={value}
      style={{ "--filled": `${filled}%` } as CSSProperties}
      aria-valuetext={valueText(value)} // screen readers say "$110", not "62 percent"
      onChange={(e) => onChange(Number(e.target.value))}
    />
  );
}
