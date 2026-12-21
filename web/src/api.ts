// The only place the site talks to the API. Every price and price path comes from optionlab.

/** Every lesson starts from a Poppyseed share at $100, with interest at 5% a year. */
export const SHARE_PRICE = 100;
export const RATE = 0.05;
const TRADING_DAYS_PER_MONTH = 21; // about 252 a year

/** One possible path of a share price that starts at $100: one price per trading day. */
export async function fetchPath(sigma: number, months: number, seed: number): Promise<number[]> {
  const params = new URLSearchParams({
    S: String(SHARE_PRICE),
    T: String(months / 12),
    r: String(RATE),
    sigma: String(sigma),
    steps: String(months * TRADING_DAYS_PER_MONTH),
    seed: String(seed),
  });
  const response = await fetch(`/api/path?${params}`);
  if (!response.ok) throw new Error(`The API answered ${response.status}`);
  return (await response.json()).prices;
}

/** A new seed for every play, so each press draws a different path. */
export function randomSeed(): number {
  return Math.floor(Math.random() * 2 ** 32);
}
