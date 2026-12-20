import { expect, test } from "vitest";
import { callPayoff } from "./payoff";

test.each([
  [120, 20], // cheaper to use the option: saves $20
  [100, 0], // no difference
  [70, 0], // walk away: never negative
])("a $100-strike call when the share costs $%d is worth $%d", (sharePrice, expected) => {
  expect(callPayoff(sharePrice, 100)).toBe(expected);
});
