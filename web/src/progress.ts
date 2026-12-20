// The visitor's progress, kept in their own browser (localStorage). No account, no server.

export type Progress = {
  completed: number[]; // ids of finished lessons
  place: Record<number, number>; // lesson id -> the screen they were last on (counting from 1)
};

export const STORAGE_KEY = "options-from-zero-progress";
export const EMPTY_PROGRESS: Progress = { completed: [], place: {} };

/** Saved data can be damaged or from an older version of the site, so check its shape. */
function isProgress(data: any): data is Progress {
  return (
    Array.isArray(data?.completed) &&
    data.completed.every(Number.isInteger) &&
    typeof data.place === "object" &&
    data.place !== null &&
    Object.values(data.place).every(Number.isInteger)
  );
}

export function loadProgress(): Progress {
  try {
    const data = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "null");
    return isProgress(data) ? data : EMPTY_PROGRESS;
  } catch {
    return EMPTY_PROGRESS; // damaged data, or the browser blocks storage
  }
}

export function saveProgress(progress: Progress): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
  } catch {
    // Storage is blocked or full. The lessons still work, they just won't be remembered.
  }
}
