import { cleanup, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, expect, test, vi } from "vitest";
import { PathChart } from "./PathChart";
import { gridPrices, priceRange } from "./PriceAxes";

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

/** A stand-in for the API: every path request gets the next path from the list. */
function fakeApi(...paths: number[][]) {
  const fetchMock = vi.fn();
  for (const prices of paths) {
    fetchMock.mockResolvedValueOnce(new Response(JSON.stringify({ prices })));
  }
  vi.stubGlobal("fetch", fetchMock);
  return fetchMock;
}

const calm = { name: "Poppyseed Bakery", sigma: 0.2 };
const jumpy = { name: "Comet Café", sigma: 0.6 };
const results = () => screen.getAllByRole("listitem").map((item) => item.textContent);

test("before playing, the chart names each company and offers to play", () => {
  render(<PathChart companies={[calm]} />);
  expect(results()).toEqual(["Poppyseed Bakery"]);
  expect(screen.getByRole("button", { name: "Play three months" })).toBeTruthy();
});

test("playing asks optionlab for a three-month path and shows where it ends", async () => {
  const fetchMock = fakeApi([100, 104, 98, 111.6]);
  render(<PathChart companies={[calm]} showCall />);
  await userEvent.click(screen.getByRole("button", { name: "Play three months" }));

  await waitFor(() => expect(results()).toEqual(["Poppyseed BakeryA $100 call pays $12ends at $112"]));
  const url = new URL(fetchMock.mock.calls[0][0], "http://site");
  expect(url.pathname).toBe("/api/path");
  expect(Object.fromEntries(url.searchParams)).toMatchObject({ S: "100", T: "0.25", r: "0.05", sigma: "0.2", steps: "63" });
  expect(Number.isInteger(Number(url.searchParams.get("seed")))).toBe(true);
  expect(screen.getByRole("button", { name: "Play again" })).toBeTruthy();
});

test("a call that ends below the strike pays nothing", async () => {
  fakeApi([100, 97, 91.2]);
  render(<PathChart companies={[calm]} showCall />);
  await userEvent.click(screen.getByRole("button", { name: "Play three months" }));
  await waitFor(() => expect(results()).toEqual(["Poppyseed BakeryA $100 call pays nothingends at $91"]));
});

test("two companies get two paths, each with its own seed and volatility", async () => {
  const fetchMock = fakeApi([100, 103], [100, 131]);
  render(<PathChart companies={[calm, jumpy]} />);
  await userEvent.click(screen.getByRole("button", { name: "Play three months" }));

  await waitFor(() => expect(results()).toEqual(["Poppyseed Bakeryends at $103", "Comet Caféends at $131"]));
  const params = fetchMock.mock.calls.map((call) => new URL(call[0], "http://site").searchParams);
  expect(params.map((p) => p.get("sigma"))).toEqual(["0.2", "0.6"]);
  expect(params[0].get("seed")).not.toBe(params[1].get("seed"));
});

test("if the API can't be reached, the visitor is told and can try again", async () => {
  vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new TypeError("Failed to fetch")));
  render(<PathChart companies={[calm]} />);
  await userEvent.click(screen.getByRole("button", { name: "Play three months" }));
  expect((await screen.findByRole("alert")).textContent).toMatch(/can’t reach/i);
  expect(screen.getByRole("button", { name: "Play three months" })).toBeTruthy();
});

test("the chart is described in words", () => {
  render(<PathChart companies={[calm, jumpy]} />);
  expect(screen.getByRole("img", { name: /share price over three months: poppyseed bakery and comet café/i })).toBeTruthy();
});

test("the price scale is $60 to $140, and grows in steps of $20 only when a path leaves it", () => {
  expect(priceRange([[100, 120, 90]])).toEqual([60, 140]);
  expect(priceRange([[100, 151.2, 90]])).toEqual([60, 160]);
  expect(priceRange([[100, 45, 130]])).toEqual([40, 140]);
  expect(priceRange([])).toEqual([60, 140]);
});

test("grid lines are $20 apart, or wider on a stretched scale, never more than 6", () => {
  expect(gridPrices(60, 140)).toEqual([60, 80, 100, 120, 140]);
  expect(gridPrices(40, 160)).toEqual([40, 80, 120, 160]);
  expect(gridPrices(60, 260)).toEqual([60, 100, 140, 180, 220, 260]);
  for (let high = 140; high <= 1000; high += 20) expect(gridPrices(60, high).length).toBeLessThanOrEqual(6);
});

test("each play brings the results into view, scrolling no more than needed", async () => {
  fakeApi([100, 104], [100, 99]);
  const scrollIntoView = vi.fn();
  Element.prototype.scrollIntoView = scrollIntoView;
  render(<PathChart companies={[calm]} />);
  expect(scrollIntoView).not.toHaveBeenCalled();

  await userEvent.click(screen.getByRole("button", { name: "Play three months" }));
  await waitFor(() => expect(scrollIntoView).toHaveBeenCalledTimes(1));
  expect(scrollIntoView.mock.contexts[0]).toBe(screen.getByRole("list").parentElement);
  expect(scrollIntoView.mock.calls[0][0]).toMatchObject({ block: "nearest" });

  await userEvent.click(screen.getByRole("button", { name: "Play again" }));
  await waitFor(() => expect(scrollIntoView).toHaveBeenCalledTimes(2));
});
