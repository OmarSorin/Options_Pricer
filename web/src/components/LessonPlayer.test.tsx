import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MotionGlobalConfig } from "motion/react";
import { afterEach, beforeEach, expect, test } from "vitest";
import type { Lesson } from "../lessons/types";
import { LessonPlayer } from "./LessonPlayer";

MotionGlobalConfig.skipAnimations = true;

beforeEach(() => {
  window.scrollTo = (() => Promise.resolve()) as typeof window.scrollTo;
});
afterEach(cleanup);

const lesson: Lesson = {
  id: 1,
  title: "Test lesson",
  summary: "",
  screens: [
    { title: "Plain screen", body: <p>The main idea.</p> },
    { title: "Deeper screen", body: <p>The main idea.</p>, more: <p>The extra detail.</p> },
  ],
};

function show(screenNumber: number) {
  render(<LessonPlayer lesson={lesson} screenNumber={screenNumber} alreadyDone={false} goTo={() => {}} onFinish={() => {}} />);
}

test("a screen without extra detail shows no 'More detail'", () => {
  show(1);
  expect(screen.queryByText("More detail")).toBeNull();
});

test("'More detail' starts closed and opens when pressed", async () => {
  show(2);
  const details = screen.getByText("More detail").closest("details")!;
  expect(details.open).toBe(false);
  await userEvent.click(screen.getByText("More detail"));
  expect(details.open).toBe(true);
  expect(screen.getByText("The extra detail.")).toBeTruthy();
});
