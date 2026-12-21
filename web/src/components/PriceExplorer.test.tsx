import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, expect, test, vi } from "vitest";
import { PriceExplorer } from "./PriceExplorer";

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

/** A stand-in for the API that always answers with this price, and records what was asked. */
function fakeApi(price: number) {
  const fetchMock = vi.fn().mockImplementation(async () => new Response(JSON.stringify({ price })));
  vi.stubGlobal("fetch", fetchMock);
  return fetchMock;
}

const lastQuery = (fetchMock: ReturnType<typeof vi.fn>): Record<string, string> => {
  const url = new URL(fetchMock.mock.lastCall![0], "http://site");
  return { path: url.pathname, ...Object.fromEntries(url.searchParams) };
};

test("starts at Maya's call and shows optionlab's price for it", async () => {
  const fetchMock = fakeApi(5.0081);
  render(<PriceExplorer vary="share" />);
  await waitFor(() => expect(screen.getByText("$5.01")).toBeTruthy());
  expect(lastQuery(fetchMock)).toEqual({ path: "/api/price", S: "100", K: "100", T: "0.25", r: "0.05", sigma: "0.22", option: "call" });
});

test.each([
  ["share", /share price today/i, "120", { S: "120" }],
  ["months", /time until expiry/i, "12", { T: "1" }],
  ["strike", /strike price/i, "90", { K: "90" }],
  ["volatility", /volatility/i, "50", { sigma: "0.5" }],
] as const)("moving the %s slider asks for the new price", async (vary, label, value, changed) => {
  const fetchMock = fakeApi(7);
  render(<PriceExplorer vary={vary} />);
  fireEvent.change(screen.getByRole("slider", { name: label }), { target: { value } });
  await waitFor(() => expect(lastQuery(fetchMock)).toMatchObject(changed));
});

test("the slider says its value in words", () => {
  fakeApi(5);
  render(<PriceExplorer vary="months" />);
  const slider = screen.getByRole("slider", { name: /time until expiry/i });
  expect(slider.getAttribute("aria-valuetext")).toBe("3 months");
  fireEvent.change(slider, { target: { value: "1" } });
  expect(slider.getAttribute("aria-valuetext")).toBe("1 month");
});

test("a put can be priced too", async () => {
  const fetchMock = fakeApi(3.7659);
  render(<PriceExplorer vary="share" option="put" />);
  await waitFor(() => expect(screen.getByText("$3.77")).toBeTruthy());
  expect(lastQuery(fetchMock).option).toBe("put");
  expect(screen.getByText(/fair price of this put/i)).toBeTruthy();
});

test("if the API can't be reached, the visitor is told", async () => {
  vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new TypeError("Failed to fetch")));
  render(<PriceExplorer vary="share" />);
  expect((await screen.findByRole("alert")).textContent).toMatch(/can’t reach/i);
});

test("the price sits above the slider, so a phone shows it while the slider moves", async () => {
  fakeApi(5.0081);
  const { container } = render(<PriceExplorer vary="volatility" />);
  await waitFor(() => expect(screen.getByText("$5.01")).toBeTruthy());
  const price = screen.getByText("$5.01");
  const slider = screen.getByRole("slider");
  expect(price.compareDocumentPosition(slider) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  expect(container.querySelector(".price-bar")).toBeTruthy();
});
