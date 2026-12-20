import { lesson1 } from "./lesson1";
import { lesson2 } from "./lesson2";
import { lesson3 } from "./lesson3";
import type { Lesson } from "./types";

export const lessons: Lesson[] = [
  lesson1,
  lesson2,
  lesson3,
  { id: 4, title: "What makes an option cost more", summary: "Price, time and the strike.", screens: [] },
  { id: 5, title: "Volatility", summary: "Why a jumpy share makes a dearer option.", screens: [] },
  { id: 6, title: "How computers price options", summary: "Thousands of imagined futures, and one famous formula.", screens: [] },
];
