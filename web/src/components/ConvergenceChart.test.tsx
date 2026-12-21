import { cleanup, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, expect, test, vi } from "vitest";
import { ConvergenceChart, FUTURES, priceScale } from "./ConvergenceChart";

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

// Pretend Monte Carlo results: noisy for few futures, settling near the formula's $5.01.
const ESTIMATES: Record<string, number> = {
  "10": 3.2, "30": 6.1, "100": 4.5, "300": 5.4, "1000": 4.9, "3000": 5.08, "10000": 5.03, "30000": 4.99, "100000": 5.004,
};

function fakeApi() {
  const fetchMock = vi.fn().mockImplementation(async (address: string) => {
    const url = new URL(address, "http://site");
    if (url.pathname === "/api/price") return new Response(JSON.stringify({ price: 5.0081 }));
    const paths = url.searchParams.get("paths")!;
    return new Response(JSON.stringify({ price: ESTIMATES[paths], std_error: 7 / Math.sqrt(Number(paths)), paths: Number(paths) }));
  });
  vi.stubGlobal("fetch", fetchMock);
  return fetchMock;
}

const mcQueries = (fetchMock: ReturnType<typeof vi.fn>) =>
  fetchMock.mock.calls.map((call) => new URL(call[0], "http://site")).filter((url) => url.pathname === "/api/mc").map((url) => url.searchParams);

test("one run asks for every number of futures with the same seed, plus the formula's price", async () => {
  const fetchMock = fakeApi();
  render(<ConvergenceChart />);
  await userEvent.click(screen.getByRole("button", { name: "Run the simulation" }));
  await waitFor(() => expect(screen.getAllByRole("listitem")).toHaveLength(4));

  const queries = mcQueries(fetchMock);
  expect(queries.map((q) => Number(q.get("paths")))).toEqual(FUTURES);
  expect(new Set(queries.map((q) => q.get("seed"))).size).toBe(1); // one growing sample
  expect(Object.fromEntries(queries[0])).toMatchObject({ S: "100", K: "100", T: "0.25", r: "0.05", sigma: "0.22", option: "call" });
});

test("the results compare a few futures, many futures and the formula", async () => {
  fakeApi();
  render(<ConvergenceChart />);
  await userEvent.click(screen.getByRole("button", { name: "Run the simulation" }));
  await waitFor(() =>
    expect(screen.getAllByRole("listitem").map((item) => item.textContent)).toEqual([
      "10 futures$3.20",
      "1,000 futures$4.90",
      "100,000 futures$5.00",
      "The formula$5.01",
    ]),
  );
  expect(screen.getByRole("button", { name: "Run again" })).toBeTruthy();
});

test("a second run uses a new seed", async () => {
  const fetchMock = fakeApi();
  render(<ConvergenceChart />);
  await userEvent.click(screen.getByRole("button", { name: "Run the simulation" }));
  await userEvent.click(await screen.findByRole("button", { name: "Run again" }));
  await waitFor(() => expect(mcQueries(fetchMock)).toHaveLength(2 * FUTURES.length));
  const seeds = new Set(mcQueries(fetchMock).map((q) => q.get("seed")));
  expect(seeds.size).toBe(2);
});

test("the chart is described in words", () => {
  render(<ConvergenceChart />);
  expect(screen.getByRole("img", { name: /simulated price as the number of imagined futures grows/i })).toBeTruthy();
});

test("if the API can't be reached, the visitor is told", async () => {
  vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new TypeError("Failed to fetch")));
  render(<ConvergenceChart />);
  await userEvent.click(screen.getByRole("button", { name: "Run the simulation" }));
  expect((await screen.findByRole("alert")).textContent).toMatch(/can’t reach/i);
});

test("the price scale covers everything drawn, with at most 6 grid lines", () => {
  expect(priceScale([], [], 5)).toEqual({ low: 3, high: 7, lines: [3, 4, 5, 6, 7] });
  expect(priceScale([-1.1, 4.8], [13.2, 5.2], 5.01)).toEqual({ low: 0, high: 15, lines: [0, 5, 10, 15] });
  for (let top = 6; top <= 60; top += 0.7) {
    const { low, high, lines } = priceScale([2], [top], 5);
    expect(lines.length).toBeLessThanOrEqual(6);
    expect(low).toBeLessThanOrEqual(2);
    expect(high).toBeGreaterThanOrEqual(top);
  }
});

test("the formula's line is drawn over the simulated line, so it stays visible where they meet", async () => {
  fakeApi();
  const { container } = render(<ConvergenceChart />);
  await userEvent.click(screen.getByRole("button", { name: "Run the simulation" }));
  await waitFor(() => expect(container.querySelector(".formula-line")).toBeTruthy());
  const svg = container.querySelector(".path-chart svg")!;
  expect(svg.compareDocumentPosition(container.querySelector(".formula-line")!) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  expect(container.querySelector(".chart-legend .formula-key")?.textContent).toBe("The formula");
});
