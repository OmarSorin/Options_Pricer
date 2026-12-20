import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, test } from "vitest";
import { callPayoff } from "../payoff";
import { PayoffChart, toPath } from "./PayoffChart";

afterEach(cleanup);

const call = { name: "Your option", profit: (s: number) => callPayoff(s, 100) - 5 };
const share = { name: "One share", profit: (s: number) => s - 100 };

test("the results follow the slider, for every line", () => {
  render(<PayoffChart lines={[call, share]} />);
  const results = () => screen.getAllByRole("listitem").map((item) => item.textContent);

  fireEvent.change(screen.getByRole("slider"), { target: { value: "130" } });
  expect(results()).toEqual(["Your option$25 ahead", "One share$30 ahead"]);

  fireEvent.change(screen.getByRole("slider"), { target: { value: "70" } });
  expect(results()).toEqual(["Your option$5 behind", "One share$30 behind"]);
});

test("the slider is labelled, and the chart is described in words", () => {
  render(<PayoffChart lines={[call]} />);
  expect(screen.getByRole("slider", { name: /share price on expiry day/i })).toBeTruthy();
  expect(screen.getByRole("img", { name: /your option/i })).toBeTruthy();
});

// Positions are percentages of the chart: x from $60 to $140, y from $40 ahead down to $40 behind.
test("a line is drawn in the right place", () => {
  const points = toPath(share.profit).slice(1).split("L");
  expect(points[0]).toBe("0,100"); // $60: $40 behind, bottom left
  expect(points[40]).toBe("50,50"); // $100: even, the middle
  expect(points[80]).toBe("100,0"); // $140: $40 ahead, top right
});
