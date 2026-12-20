import { expect, test } from "vitest";
import { aheadOrBehind, callPayoff, putPayoff } from "./payoff";

test.each([
  [120, 20], // cheaper to use the option: saves $20
  [100, 0], // no difference
  [70, 0], // walk away: never negative
])("a $100-strike call when the share costs $%d is worth $%d", (sharePrice, expected) => {
  expect(callPayoff(sharePrice, 100)).toBe(expected);
});

test.each([
  [70, 30], // sell for $100 what others buy for $70
  [100, 0],
  [120, 0], // keep the share: never negative
])("a $100-strike put when the share costs $%d is worth $%d", (sharePrice, expected) => {
  expect(putPayoff(sharePrice, 100)).toBe(expected);
});

// Put-call parity at expiry: max(S - K, 0) - max(K - S, 0) = S - K, whatever the share price.
test("a call minus a put is always the share price minus the strike", () => {
  for (let sharePrice = 60; sharePrice <= 140; sharePrice++) {
    expect(callPayoff(sharePrice, 100) - putPayoff(sharePrice, 100)).toBe(sharePrice - 100);
  }
});

test.each([
  [15, "$15 ahead"],
  [0, "exactly even"],
  [-5, "$5 behind"],
])("a result of %d reads as %s", (result, words) => {
  expect(aheadOrBehind(result)).toBe(words);
});
