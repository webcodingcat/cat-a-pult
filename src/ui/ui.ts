import type { GameState } from "../core/index.ts";
import type { Translate } from "../i18n/index.ts";

export type Screen = "start" | "play" | "pause" | "over";

export interface UiHandlers {
  onStart(): void;
  onPause(): void;
  onResume(): void;
  onRestart(): void;
}

export interface Ui {
  /** CSS pixels of HUD and gauge above the field, for createRenderer. */
  readonly height: number;
  show(screen: Screen): void;
  update(
    state: Readonly<GameState>,
    highScore: number,
    newHighScore?: boolean,
  ): void;
}

const UI_HEIGHT = 72;

function el<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  props: Partial<HTMLElementTagNameMap[K]> = {},
  ...children: Node[]
): HTMLElementTagNameMap[K] {
  const e = Object.assign(document.createElement(tag), props);
  e.append(...children);
  return e;
}

function stat(label: string, id: string): [HTMLElement, HTMLElement] {
  const value = el("div", { id, className: "hud-value", textContent: "0" });
  const box = el(
    "div",
    { className: "hud-stat" },
    el("div", { className: "hud-label", textContent: label }),
    value,
  );
  return [box, value];
}

/** root: #stage; the HUD is inserted before the canvas, the overlays cover the stage. */
export function createUi(
  root: HTMLElement,
  t: Translate,
  handlers: UiHandlers,
): Ui {
  const [scoreBox, scoreEl] = stat(t("score"), "score");
  const pauseBtn = el("button", {
    type: "button",
    className: "btn",
    textContent: t("pause"),
  });
  pauseBtn.addEventListener("click", () => handlers.onPause());
  const fill = el("div", { className: "gauge-fill" });
  const gauge = el("div", { className: "gauge" }, fill);
  gauge.setAttribute("role", "progressbar");
  gauge.setAttribute("aria-label", t("pressure"));
  gauge.setAttribute("aria-valuemin", "0");
  gauge.setAttribute("aria-valuemax", "100");
  gauge.setAttribute("aria-valuenow", "0");
  const hud = el(
    "div",
    { id: "hud" },
    el("div", { className: "hud-row" }, scoreBox, pauseBtn),
    gauge,
  );
  root.insertBefore(hud, root.firstChild);

  const dialog = (
    title: string,
    body: Node[],
    label: string,
    onClick: () => void,
  ) => {
    const heading = el("h2", { textContent: title });
    heading.id = `title-${title.replace(/\W+/g, "-").toLowerCase()}`;
    const button = el("button", {
      type: "button",
      className: "btn",
      textContent: label,
    });
    button.addEventListener("click", onClick);
    const card = el("div", { className: "card" }, heading, ...body, button);
    const d = el("div", { className: "overlay", hidden: true }, card);
    d.setAttribute("role", "dialog");
    d.setAttribute("aria-modal", "true");
    d.setAttribute("aria-labelledby", heading.id);
    root.append(d);
    return { d, button };
  };
  const rules = (["rulesAim", "rulesPop", "rulesPressure"] as const).map((k) =>
    el("p", { textContent: t(k) }),
  );
  const [startBestBox, startBestEl] = stat(t("highScore"), "start-high-score");
  const start = dialog(t("title"), [...rules, startBestBox], t("play"), () =>
    handlers.onStart(),
  );
  const pause = dialog(t("paused"), [], t("resume"), () => handlers.onResume());
  const overScore = el("span", { id: "over-score" });
  const overBest = el("span", { id: "over-high-score" });
  const newBest = el("p", {
    className: "new-best",
    textContent: t("newHighScore"),
    hidden: true,
  });
  const over = dialog(
    t("gameOver"),
    [
      el("p", {}, document.createTextNode(`${t("score")}: `), overScore),
      el("p", {}, document.createTextNode(`${t("highScore")}: `), overBest),
      newBest,
    ],
    t("playAgain"),
    () => handlers.onRestart(),
  );

  const screens = { start, pause, over };
  let shownScore = -1;
  let shownBest = -1;
  let shownPct = -1;
  return {
    height: UI_HEIGHT,
    show(screen) {
      for (const [name, s] of Object.entries(screens)) {
        s.d.hidden = name !== screen;
      }
      if (screen !== "play") {
        screens[screen].button.focus();
      }
    },
    update(state, highScore, isNew = false) {
      const score = state.score;
      if (score !== shownScore) {
        shownScore = score;
        scoreEl.textContent = String(score);
        overScore.textContent = String(score);
      }
      const best = Math.max(highScore, score);
      if (best !== shownBest) {
        shownBest = best;
        startBestEl.textContent = String(best);
        overBest.textContent = String(best);
      }
      newBest.hidden = !isNew;
      const pct = Math.floor(state.gauge * 100);
      if (pct !== shownPct) {
        shownPct = pct;
        gauge.setAttribute("aria-valuenow", String(pct));
        fill.style.width = `${pct}%`;
        fill.classList.toggle("danger", pct > 80);
      }
    },
  };
}
