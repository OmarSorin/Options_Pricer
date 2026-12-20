import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { EMPTY_PROGRESS, loadProgress, saveProgress, STORAGE_KEY } from "./progress";

beforeEach(() => localStorage.clear());
afterEach(() => vi.restoreAllMocks());

test("a first visit has no progress", () => {
  expect(loadProgress()).toEqual(EMPTY_PROGRESS);
});

test("saved progress comes back", () => {
  const progress = { completed: [1], place: { 2: 4 } };
  saveProgress(progress);
  expect(loadProgress()).toEqual(progress);
});

test.each(["not json", "null", "[]", '{"completed": 3}', '{"completed": ["x"], "place": {}}'])(
  "damaged data (%s) counts as no progress",
  (damaged) => {
    localStorage.setItem(STORAGE_KEY, damaged);
    expect(loadProgress()).toEqual(EMPTY_PROGRESS);
  },
);

test("the site still works when the browser blocks storage", () => {
  const blocked = () => {
    throw new Error("blocked");
  };
  vi.spyOn(Storage.prototype, "getItem").mockImplementation(blocked);
  vi.spyOn(Storage.prototype, "setItem").mockImplementation(blocked);
  expect(loadProgress()).toEqual(EMPTY_PROGRESS);
  expect(() => saveProgress(EMPTY_PROGRESS)).not.toThrow();
});
