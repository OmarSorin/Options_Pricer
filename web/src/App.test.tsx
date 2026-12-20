// These tests use the site the way a visitor does: find things by their visible text, click them.
import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MotionGlobalConfig } from "motion/react";
import { afterEach, beforeEach, expect, test } from "vitest";
import App from "./App";
import { lessons } from "./lessons";
import { loadProgress, saveProgress } from "./progress";

const lesson1 = lessons[0];
MotionGlobalConfig.skipAnimations = true; // screens change at once, so tests do not wait

beforeEach(() => {
  localStorage.clear();
  // jsdom has no scrolling. Newer browsers return a Promise here, so the stand-in does too.
  window.scrollTo = (() => Promise.resolve()) as typeof window.scrollTo;
  Element.prototype.scrollIntoView = () => {};
  window.location.hash = "";
});
afterEach(cleanup);

function openAt(hash: string) {
  window.location.hash = hash;
  render(<App />);
}

async function waitForHeading(name: string) {
  await waitFor(() => expect(screen.getByRole("heading", { level: 1 }).textContent).toBe(name));
}

const button = (name: string | RegExp) => screen.getByRole("button", { name });
const isLocked = (b: HTMLElement) => b.getAttribute("aria-disabled") === "true";

test("home lists six lessons and links only to the ones that are written", () => {
  render(<App />);
  const items = within(screen.getByRole("list", { name: "Lessons" })).getAllByRole("listitem");
  expect(items).toHaveLength(6);
  items.forEach((item, i) => {
    const written = lessons[i].screens.length > 0;
    expect(within(item).queryAllByRole("link")).toHaveLength(written ? 1 : 0);
  });
});

test("every quick check has exactly one right answer, and feedback for every answer", () => {
  const checks = lessons.flatMap((l) => l.screens).flatMap((s) => (s.check ? [s.check] : []));
  expect(checks.length).toBeGreaterThan(0);
  for (const check of checks) {
    expect(check.answers.filter((a) => a.correct)).toHaveLength(1);
    expect(check.answers.every((a) => a.feedback.length > 0)).toBe(true);
  }
});

const writtenLessons = lessons.filter((lesson) => lesson.screens.length > 0);

test.each(writtenLessons)("a visitor can go through lesson $id from start to finish, and it is remembered", async (lesson) => {
  const user = userEvent.setup();
  render(<App />);
  await user.click(screen.getByRole("link", { name: lesson.title }));

  for (const [i, current] of lesson.screens.entries()) {
    await waitForHeading(current.title);
    if (current.check) {
      expect(isLocked(button("Next"))).toBe(true);
      await user.click(button(current.check.answers.find((a) => a.correct)!.text));
    }
    const isLast = i === lesson.screens.length - 1;
    await user.click(button(isLast ? "Finish lesson" : "Next"));
  }

  await waitForHeading("Options from Zero");
  expect(loadProgress().completed).toEqual([lesson.id]);
  expect(screen.getByText("Done")).toBeTruthy();
});

test("a wrong answer explains why, and the visitor can try again", async () => {
  const user = userEvent.setup();
  const index = lesson1.screens.findIndex((s) => s.check);
  const { answers } = lesson1.screens[index].check!;
  const wrong = answers.find((a) => !a.correct)!;
  const right = answers.find((a) => a.correct)!;
  openAt(`#/lesson/1/${index + 1}`);

  await user.click(button(wrong.text));
  expect(screen.getByRole("status").textContent).toContain(wrong.feedback);
  expect(isLocked(button("Next"))).toBe(true);

  await user.click(button(right.text));
  expect(screen.getByRole("status").textContent).toContain(right.feedback);
  expect(isLocked(button("Next"))).toBe(false);
});

test("pressing Next too early stays on the screen and says what to do", async () => {
  const user = userEvent.setup();
  const index = lesson1.screens.findIndex((s) => s.check);
  openAt(`#/lesson/1/${index + 1}`);

  await user.click(button("Next"));
  expect(window.location.hash).toBe(`#/lesson/1/${index + 1}`);
  expect(screen.getByRole("status").textContent).toContain("Choose an answer to go on.");

  await user.click(button(lesson1.screens[index].check!.answers.find((a) => !a.correct)!.text));
  await user.click(button("Next"));
  expect(screen.getByRole("status").textContent).toContain("Try another answer to go on.");
});

test("home offers the first lesson that is not finished yet", () => {
  saveProgress({ completed: [1], place: {} });
  render(<App />);
  expect(screen.getByRole("link", { name: "Start lesson 2" })).toBeTruthy();
});

test("home offers to continue where the visitor stopped", async () => {
  openAt("#/lesson/1/3");
  cleanup();
  window.location.hash = "";
  render(<App />);
  const link = await screen.findByRole("link", { name: "Continue lesson 1" });
  expect(link.getAttribute("href")).toBe("#/lesson/1/3");
});

test.each(["#/lesson/99", "#/lesson/1/99", "#/lesson/1/0", "#/nonsense"])(
  "a broken link (%s) shows the home page",
  (hash) => {
    openAt(hash);
    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe("Options from Zero");
  },
);

test.each([
  [130, /you use your option/i, "$25 ahead"],
  [102, /you use your option/i, "$3 behind"], // still worth using: it wins back $2 of the $5
  [105, /you use your option/i, "exactly even"],
  [100, /makes no difference/i, "$5 behind"],
  [70, /you walk away/i, "$5 behind"],
])("the lesson 1 slider at $%d tells the right story", (price, decision, result) => {
  const index = lesson1.screens.findIndex((s) => s.title === "Three months later");
  openAt(`#/lesson/1/${index + 1}`);
  fireEvent.change(screen.getByRole("slider"), { target: { value: String(price) } });
  expect(screen.getByText(decision)).toBeTruthy();
  expect(screen.getByText(result)).toBeTruthy();
});

// The numbers the lesson text promises, read from the charts themselves.
test.each([
  [2, "Your call as a picture", 105, ["exactly even"]], // the break-even price
  [2, "Call or share?", 60, ["$5 behind", "$40 behind"]],
  [2, "Call or share?", 100, ["$5 behind", "exactly even"]], // the catch
  [3, "Your put as a picture", 80, ["$16 ahead"]],
  [3, "Your share and your put", 60, ["$4 behind", "$40 behind"]], // the loss has a limit
  [3, "Your share and your put", 130, ["$26 ahead", "$30 ahead"]], // still gains, $4 less
])("lesson %d, %s: a share price of $%d gives %j", (id, title, price, results) => {
  const index = lessons[id - 1].screens.findIndex((s) => s.title === title);
  openAt(`#/lesson/${id}/${index + 1}`);
  fireEvent.change(screen.getByRole("slider"), { target: { value: String(price) } });
  const shown = [...document.querySelectorAll(".results strong")].map((e) => e.textContent);
  expect(shown).toEqual(results);
});
