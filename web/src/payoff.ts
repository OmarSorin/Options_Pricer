// The only option maths in the frontend. Prices always come from optionlab, through the API.

/** What a call is worth on its end date: how much it saves you, and never less than 0. */
export function callPayoff(sharePrice: number, strike: number): number {
  return Math.max(sharePrice - strike, 0);
}
