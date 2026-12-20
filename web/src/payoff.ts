// The only option maths in the frontend. Prices always come from optionlab, through the API.

/** What a call is worth on its end date: how much it saves you, and never less than 0. */
export function callPayoff(sharePrice: number, strike: number): number {
  return Math.max(sharePrice - strike, 0);
}

/** What a put is worth on its end date: how much more than the market price you sell for. */
export function putPayoff(sharePrice: number, strike: number): number {
  return Math.max(strike - sharePrice, 0);
}

/** A result in plain words: 15 is "$15 ahead", -5 is "$5 behind". */
export function aheadOrBehind(result: number): string {
  if (result === 0) return "exactly even";
  return result > 0 ? `$${result} ahead` : `$${-result} behind`;
}
