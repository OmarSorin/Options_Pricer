import { useEffect, useId, useState } from "react";
import { fetchPrice, POPPYSEED_SIGMA, SHARE_PRICE } from "../api";
import { PriceSlider } from "./PriceSlider";

type Vary = "share" | "months" | "strike" | "volatility";

// Maya's deal from lessons 1 to 3: share price $100, strike $100, expiry in three months, on
// Poppyseed's share (volatility in percent here, so the slider moves in whole steps).
const MAYA = { share: SHARE_PRICE, strike: 100, months: 3, volatility: Math.round(POPPYSEED_SIGMA * 100) };

const SLIDERS: Record<Vary, { label: string; min: number; max: number; words: (value: number) => string }> = {
  share: { label: "Share price today", min: 60, max: 140, words: (v) => `$${v}` },
  months: { label: "Time until expiry", min: 1, max: 12, words: (v) => (v === 1 ? "1 month" : `${v} months`) },
  strike: { label: "Strike price", min: 80, max: 120, words: (v) => `$${v}` },
  volatility: { label: "Volatility", min: 10, max: 80, words: (v) => `${v}%` },
};

function money(price: number): string {
  return price < 0.005 ? "less than 1¢" : `$${price.toFixed(2)}`;
}

/**
 * One slider that changes one thing about Maya's deal, and the option's fair price, which
 * optionlab works out (through the API) every time the slider moves.
 */
export function PriceExplorer({ vary, option = "call" }: { vary: Vary; option?: "call" | "put" }) {
  const slider = SLIDERS[vary];
  const [value, setValue] = useState(MAYA[vary]);
  const [price, setPrice] = useState<number | null>(null);
  const [failed, setFailed] = useState(false);
  const sliderId = useId();

  const deal = { ...MAYA, [vary]: value };

  useEffect(() => {
    let current = true; // an older, slower answer must not replace a newer one
    fetchPrice({ S: deal.share, K: deal.strike, months: deal.months, sigma: deal.volatility / 100, option })
      .then((answer) => {
        if (current) {
          setPrice(answer);
          setFailed(false);
        }
      })
      .catch(() => {
        if (current) setFailed(true);
      });
    return () => {
      current = false;
    };
  }, [deal.share, deal.strike, deal.months, deal.volatility, option]);

  const unchanged = [
    vary !== "share" && `share price $${deal.share}`,
    vary !== "strike" && `strike $${deal.strike}`,
    vary !== "months" && SLIDERS.months.words(deal.months),
  ].filter(Boolean);

  return (
    <div className="play">
      {/* The price comes first, so a phone shows it while the slider moves. */}
      <div className="price-bar" aria-live="polite">
        <span>Fair price of this {option}</span>
        <span>{price === null ? "…" : money(price)}</span>
      </div>

      <label htmlFor={sliderId}>
        {slider.label} <output>{slider.words(value)}</output>
      </label>
      <PriceSlider id={sliderId} value={value} onChange={setValue} min={slider.min} max={slider.max} valueText={slider.words} />
      <p className="note">Everything else as in Maya’s deal: {unchanged.join(", ")}.</p>
      {failed && (
        <p role="alert" className="note">
          The prices can’t reach their server right now. Please try again in a moment.
        </p>
      )}
    </div>
  );
}
