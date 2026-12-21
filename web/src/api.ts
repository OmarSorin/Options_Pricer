// The only place the site talks to the API. Every price and price path comes from optionlab.

/** Every lesson starts from a Poppyseed share at $100, with interest at 5% a year. */
export const SHARE_PRICE = 100;
export const RATE = 0.05;
// Poppyseed's volatility: it makes Maya's three-month $100 call worth $5.01, her $5 premium.
// tests/test_lesson_prices.py checks the prices the lesson text quotes at this value.
export const POPPYSEED_SIGMA = 0.22;
// Comet Café, the jumpy rival in lesson 5: its three-month $100 call is worth $10.52.
export const COMET_SIGMA = 0.5;
const TRADING_DAYS_PER_MONTH = 21; // about 252 a year

export type PriceRequest = { S: number; K: number; months: number; sigma: number; option: "call" | "put" };

/** The fair price of an option, from optionlab's Black-Scholes formula. */
export async function fetchPrice({ S, K, months, sigma, option }: PriceRequest): Promise<number> {
  const params = new URLSearchParams({
    S: String(S),
    K: String(K),
    T: String(months / 12),
    r: String(RATE),
    sigma: String(sigma),
    option,
  });
  const response = await fetch(`/api/price?${params}`);
  if (!response.ok) throw new Error(`The API answered ${response.status}`);
  return (await response.json()).price;
}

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

export type MCResult = { price: number; std_error: number; paths: number };

/** A Monte Carlo price: the average payoff over `paths` imagined futures, with its standard error. */
export async function fetchMonteCarlo({ S, K, months, sigma, option }: PriceRequest, paths: number, seed: number): Promise<MCResult> {
  const params = new URLSearchParams({
    S: String(S),
    K: String(K),
    T: String(months / 12),
    r: String(RATE),
    sigma: String(sigma),
    option,
    paths: String(paths),
    seed: String(seed),
  });
  const response = await fetch(`/api/mc?${params}`);
  if (!response.ok) throw new Error(`The API answered ${response.status}`);
  return response.json();
}

/** Several possible paths at once (path i uses seed + i), for a fan of futures. */
export async function fetchPaths(sigma: number, months: number, seed: number, count: number): Promise<number[][]> {
  const params = new URLSearchParams({
    S: String(SHARE_PRICE),
    T: String(months / 12),
    r: String(RATE),
    sigma: String(sigma),
    steps: String(months * TRADING_DAYS_PER_MONTH),
    seed: String(seed),
    count: String(count),
  });
  const response = await fetch(`/api/paths?${params}`);
  if (!response.ok) throw new Error(`The API answered ${response.status}`);
  return (await response.json()).paths;
}

/** A new seed for every play, so each press draws a different path. */
export function randomSeed(): number {
  return Math.floor(Math.random() * 2 ** 32);
}
