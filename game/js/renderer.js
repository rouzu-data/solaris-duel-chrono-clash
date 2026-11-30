// Canvas renderer for SOLARIS DUEL: CHRONO CLASH v2.
// Composes the Lantern Sky-Bridge stage, comic fighters, combat feedback, arcade HUD and round cards.
// Drawing jobs are split by concern in stage-art.js, fighter-art.js, effects-art.js and hud-art.js.

import { CANVAS_WIDTH, CANVAS_HEIGHT } from "./fighters.js";
import { drawStage } from "./stage-art.js";
import { drawFighter } from "./fighter-art.js";
import { drawCombatEffects } from "./effects-art.js";
import { drawArcadeHud, drawComicOverlay, MODE_PILL } from "./hud-art.js";

export function createRenderer(canvas) {
  const ctx = canvas.getContext("2d");
  ctx.imageSmoothingEnabled = true;

  function clear() {
    ctx.clearRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
  }

  function render(state) {
    clear();
    drawStage(ctx, state.time || 0);

    const [p1, p2] = state.fighters;
    drawFighter(ctx, p1, p2, state);
    drawFighter(ctx, p2, p1, state);

    drawCombatEffects(ctx, state);
    drawArcadeHud(ctx, state);
    drawComicOverlay(ctx, state);
  }

  function isInsideModePill(x, y) {
    return x >= MODE_PILL.x && x <= MODE_PILL.x + MODE_PILL.w
      && y >= MODE_PILL.y && y <= MODE_PILL.y + MODE_PILL.h;
  }

  function modeFromPillX(x) {
    return x < MODE_PILL.x + MODE_PILL.w / 2 ? "2p" : "cpu";
  }

  return { render, isInsideModePill, modeFromPillX };
}
