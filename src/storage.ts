const key = "cat-a-pult.highscore";

export type ScoreStore = Pick<Storage, "getItem" | "setItem">;

const defaultStore = (): ScoreStore | undefined => {
  try {
    return window.localStorage;
  } catch {
    return undefined;
  }
};

/** 0 when nothing, unreadable content, another version, or storage that throws. */
export function loadHighScore(
  store: ScoreStore | undefined = defaultStore(),
): number {
  try {
    const raw = store?.getItem(key);
    if (!raw) return 0;
    const data: unknown = JSON.parse(raw);
    if (typeof data !== "object" || data === null) return 0;
    const { version, score } = data as { version?: unknown; score?: unknown };
    if (
      version !== 1 ||
      typeof score !== "number" ||
      !Number.isFinite(score) ||
      score < 0
    ) {
      return 0;
    }
    return score;
  } catch {
    return 0;
  }
}

/** Writes when score beats the stored one; returns true then. Never throws. */
export function saveHighScore(
  score: number,
  store: ScoreStore | undefined = defaultStore(),
): boolean {
  try {
    if (!store || score <= loadHighScore(store)) return false;
    store.setItem(key, JSON.stringify({ version: 1, score }));
    return true;
  } catch {
    return false;
  }
}
