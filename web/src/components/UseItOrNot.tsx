import { useState, type CSSProperties } from "react";
import { callPayoff } from "../payoff";

const MIN = 60;
const MAX = 140;

/** Lesson 1: choose the share price on expiry day, and see whether the option is worth using. */
export function UseItOrNot({ strike, premium }: { strike: number; premium: number }) {
  const [sharePrice, setSharePrice] = useState(110);
  const saved = callPayoff(sharePrice, strike);

  return (
    <div className="play">
      <label htmlFor="share-price">
        Share price on expiry day <output>${sharePrice}</output>
      </label>
      <input
        id="share-price"
        type="range"
        min={MIN}
        max={MAX}
        value={sharePrice}
        style={{ "--filled": `${((sharePrice - MIN) / (MAX - MIN)) * 100}%` } as CSSProperties}
        aria-valuetext={`$${sharePrice}`}
        onChange={(e) => setSharePrice(Number(e.target.value))}
      />
      <div className="outcome">
        <p>{decision(sharePrice, strike, saved)}</p>
        <p>
          After the ${premium} premium, you are <strong>{aheadOrBehind(saved - premium)}</strong>.
          {saved > 0 && saved < premium && ` Using it still helped: it won back $${saved} of your $${premium}.`}
        </p>
      </div>

      <PriceBar label="Buy from anyone else" price={sharePrice} best={sharePrice < strike} />
      <PriceBar label="Buy from Maya" price={strike} best={sharePrice > strike} />
    </div>
  );
}

function PriceBar({ label, price, best }: { label: string; price: number; best: boolean }) {
  return (
    <div className="price-bar">
      <span>{label}</span>
      <span>${price}</span>
      <div className={best ? "bar bar-best" : "bar"} style={{ width: `${(price / MAX) * 100}%` }} />
    </div>
  );
}

function decision(sharePrice: number, strike: number, saved: number): string {
  if (saved > 0) return `You use your option and save $${saved}.`;
  if (sharePrice === strike) return "Both prices are the same, so using it makes no difference.";
  return `You walk away, because a share costs only $${sharePrice}.`;
}

function aheadOrBehind(result: number): string {
  if (result === 0) return "exactly even";
  return result > 0 ? `$${result} ahead` : `$${-result} behind`;
}
