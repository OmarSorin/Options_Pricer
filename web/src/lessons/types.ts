import type { ReactNode } from "react";

export type Answer = { text: string; correct?: boolean; feedback: string };

/** A quick question with exactly one correct answer. */
export type Check = { question: string; answers: Answer[] };

/**
 * One idea. A screen with a check can't be left until it is answered correctly.
 * `more` is optional extra depth, closed until the visitor opens it: the lesson must make
 * sense without it, on a phone or a desktop alike.
 */
export type Screen = { title: string; body?: ReactNode; check?: Check; more?: ReactNode };

/** A lesson with no screens has not been written yet. */
export type Lesson = { id: number; title: string; summary: string; screens: Screen[] };
