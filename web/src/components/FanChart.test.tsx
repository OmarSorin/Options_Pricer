import { cleanup, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, expect, test, vi } from "vitest";
import { FanChart } from "./FanChart";

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

function fakeApi(paths: number[][]) {
  const fetchMock = vi.fn().mockResolvedValue(new Response(JSON.stringify({ paths })));
  vi.stubGlobal("fetch", fetchMock);
  return fetchMock;
}

test("plays many futures in one request and counts those where the call pays", async () => {
  const fetchMock = fakeApi([
    [100, 120],
    [100, 95],
    [100, 100],
    [100, 131],
  ]);
  render(<FanChart sigma={0.22} count={4} />);
  await userEvent.click(screen.getByRole("button", { name: "Play 4 futures" }));

  // Ending exactly at the strike pays nothing, so only 2 of the 4 count.
  await waitFor(() => expect(screen.getByText(/2 of 4 futures/).textContent).toBe("In 2 of 4 futures the share ends above $100, so the call pays something."));
  const url = new URL(fetchMock.mock.calls[0][0], "http://site");
  expect(url.pathname).toBe("/api/paths");
  expect(Object.fromEntries(url.searchParams)).toMatchObject({ S: "100", T: "0.25", sigma: "0.22", steps: "63", count: "4" });
  expect(document.querySelectorAll(".fan path")).toHaveLength(4);
  expect(screen.getByRole("button", { name: "Play again" })).toBeTruthy();
});

test("the chart is described in words", () => {
  render(<FanChart sigma={0.22} count={50} />);
  expect(screen.getByRole("img", { name: /50 possible paths of the share price over three months/i })).toBeTruthy();
});

test("if the API can't be reached, the visitor is told", async () => {
  vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new TypeError("Failed to fetch")));
  render(<FanChart sigma={0.22} count={50} />);
  await userEvent.click(screen.getByRole("button", { name: "Play 50 futures" }));
  expect((await screen.findByRole("alert")).textContent).toMatch(/can’t reach/i);
});
