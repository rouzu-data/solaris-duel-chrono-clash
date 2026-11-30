// Complete arcade HUD and comic-book round overlays, all painted inside the canvas.

import { CANVAS_WIDTH, CANVAS_HEIGHT, ROUNDS_TO_WIN } from "./fighters.js";
import { clamp, bevelPanel, inkText, polygon, radialGlow, roundRect } from "./art-utils.js";

export const MODE_PILL = { x: 566, y: 114, w: 148, h: 28 };

function drawPortrait(ctx, x, y, fighter) {
  const flip = fighter.id === "vane" ? 1 : -1;
  ctx.save();
  ctx.translate(x, y);

  bevelPanel(ctx, 0, 0, 82, 82, "#1B1730", "#080610", "rgba(255,230,180,0.35)", 8);
  const bg = ctx.createLinearGradient(0, 0, 0, 82);
  bg.addColorStop(0, fighter.id === "vane" ? "#682332" : "#174B6B");
  bg.addColorStop(1, "#100D20");
  ctx.fillStyle = bg;
  ctx.fillRect(5, 5, 72, 72);

  ctx.save();
  ctx.translate(41, 43);
  ctx.scale(flip, 1);
  const main = fighter.id === "vane" ? "#D43447" : "#0B78A3";
  const trim = fighter.id === "vane" ? "#FFC857" : "#9DEAFF";
  polygon(ctx, [[-28, 38], [-22, 12], [24, 12], [32, 38]], main, "#080610", 4);
  polygon(ctx, [[-6, 10], [8, 10], [12, 30], [-10, 30]], trim, "#080610", 3);
  polygon(ctx, [[-19, -22], [-15, -36], [13, -36], [22, -21], [18, 4], [4, 16], [-13, 12], [-21, -5]], "#F0C49B", "#080610", 4);
  polygon(ctx, [[-21, -22], [-15, -39], [15, -39], [23, -22], [8, -28], [-6, -24]], fighter.id === "vane" ? "#361520" : "#101B39", "#080610", 3);
  ctx.fillStyle = "#FFFFFF";
  ctx.fillRect(-18, -25, 37, 5);
  ctx.fillStyle = "#0A0710";
  ctx.fillRect(3, -13, 5, 4);
  ctx.fillRect(-9, -13, 5, 4);
  ctx.strokeStyle = "#0A0710";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(-13, -19); ctx.lineTo(-1, -16);
  ctx.moveTo(5, -20); ctx.lineTo(19, -23);
  ctx.stroke();
  ctx.restore();

  // Corner bolts.
  ctx.fillStyle = trim;
  for (const [bx, by] of [[8, 8], [74, 8], [8, 74], [74, 74]]) {
    ctx.beginPath(); ctx.arc(bx, by, 2.5, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}

function octagon(ctx, cx, cy, r) {
  ctx.beginPath();
  for (let i = 0; i < 8; i += 1) {
    const a = Math.PI / 8 + (i * Math.PI) / 4;
    const x = cx + Math.cos(a) * r;
    const y = cy + Math.sin(a) * r;
    if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
  }
  ctx.closePath();
}

function drawHealthBar(ctx, x, y, w, h, fighter, left) {
  const pct = clamp(fighter.health / fighter.maxHealth, 0, 1);
  const trail = clamp((fighter.displayHealth ?? fighter.health) / fighter.maxHealth, 0, 1);

  bevelPanel(ctx, x, y, w, h, "#141425", "#070510", "rgba(255,255,255,0.25)", 7);
  const ix = x + 5;
  const iy = y + 5;
  const iw = w - 10;
  const ih = h - 10;

  ctx.fillStyle = "rgba(220,52,62,0.92)";
  if (left) ctx.fillRect(ix, iy, iw * trail, ih);
  else ctx.fillRect(ix + iw * (1 - trail), iy, iw * trail, ih);

  const fill = ctx.createLinearGradient(0, iy, 0, iy + ih);
  if (fighter.id === "vane") { fill.addColorStop(0, "#FF8590"); fill.addColorStop(0.5, "#E63946"); fill.addColorStop(1, "#A31D2B"); }
  else { fill.addColorStop(0, "#A6F0FF"); fill.addColorStop(0.5, "#12B7DC"); fill.addColorStop(1, "#087199"); }
  ctx.fillStyle = fill;
  if (left) ctx.fillRect(ix, iy, iw * pct, ih);
  else ctx.fillRect(ix + iw * (1 - pct), iy, iw * pct, ih);

  ctx.strokeStyle = "rgba(255,255,255,0.22)";
  ctx.lineWidth = 1;
  for (let i = 1; i < 10; i += 1) {
    const sx = ix + (iw * i) / 10;
    ctx.beginPath(); ctx.moveTo(sx, iy); ctx.lineTo(sx, iy + ih); ctx.stroke();
  }
  ctx.fillStyle = "rgba(255,255,255,0.18)";
  ctx.fillRect(ix, iy, iw, 3);

  const hp = `${Math.round(fighter.health * 10)} / ${Math.round(fighter.maxHealth * 10)}`;
  ctx.font = "900 16px 'Arial Black', 'Trebuchet MS', Arial, sans-serif";
  ctx.textAlign = left ? "right" : "left";
  ctx.textBaseline = "middle";
  ctx.lineJoin = "round";
  ctx.strokeStyle = "#080610"; ctx.lineWidth = 5;
  ctx.strokeText(hp, left ? x + w - 12 : x + 12, y + h / 2);
  ctx.fillStyle = "#FFF6DD";
  ctx.fillText(hp, left ? x + w - 12 : x + 12, y + h / 2);
}

function drawRoundPips(ctx, x, y, wins, color, align) {
  for (let i = 0; i < ROUNDS_TO_WIN; i += 1) {
    const px = x + align * i * 24;
    ctx.beginPath(); ctx.arc(px, y, 8, 0, Math.PI * 2);
    ctx.fillStyle = i < wins ? color : "rgba(255,255,255,0.14)";
    ctx.fill();
    ctx.strokeStyle = "#090711"; ctx.lineWidth = 3; ctx.stroke();
    ctx.strokeStyle = "rgba(255,236,180,0.55)"; ctx.lineWidth = 1; ctx.stroke();
  }
}

function drawModePill(ctx, mode) {
  const { x, y, w, h } = MODE_PILL;
  bevelPanel(ctx, x, y, w, h, "#0D1024", "#070510", "rgba(255,220,150,0.3)", 14);
  ctx.save();
  ctx.beginPath();
  roundRect(ctx, x + 2, y + 2, w - 4, h - 4, 12);
  ctx.clip();
  ctx.fillStyle = mode === "2p" ? "#D43447" : "#16203C";
  ctx.fillRect(x + 2, y + 2, w / 2 - 2, h - 4);
  ctx.fillStyle = mode === "cpu" ? "#0B8CB4" : "#16203C";
  ctx.fillRect(x + w / 2, y + 2, w / 2 - 2, h - 4);
  ctx.restore();
  ctx.font = "900 11px 'Arial Black', 'Trebuchet MS', Arial, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = "#FFF7E4";
  ctx.fillText("2P LOCAL", x + w / 4, y + h / 2 + 1);
  ctx.fillText("VS CPU", x + (w * 3) / 4, y + h / 2 + 1);
  ctx.strokeStyle = "#070510";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x + w / 2, y + 3); ctx.lineTo(x + w / 2, y + h - 3);
  ctx.stroke();
}

function drawEnergyGauge(ctx, x, y, w, fighter, left, badge) {
  const pct = clamp(fighter.guard / fighter.guardMax, 0, 1);
  const level = clamp(Math.ceil(fighter.guard / 45), 1, 3);
  bevelPanel(ctx, x, y, w, 24, "#101426", "#070510", "rgba(255,255,255,0.2)", 6);
  const ix = x + 4;
  const iy = y + 4;
  const iw = w - 8;
  const ih = 16;
  ctx.fillStyle = "rgba(255,255,255,0.07)";
  ctx.fillRect(ix, iy, iw, ih);
  const glow = ctx.createLinearGradient(ix, iy, ix + iw, iy + ih);
  glow.addColorStop(0, fighter.id === "vane" ? "#8B2434" : "#075D80");
  glow.addColorStop(0.6, fighter.id === "vane" ? "#FFB02E" : "#4DDCFF");
  glow.addColorStop(1, "#FFF0B8");
  ctx.fillStyle = glow;
  if (left) ctx.fillRect(ix, iy, iw * pct, ih);
  else ctx.fillRect(ix + iw * (1 - pct), iy, iw * pct, ih);
  ctx.strokeStyle = "rgba(255,245,210,0.35)";
  ctx.lineWidth = 1;
  for (let i = 1; i < 6; i += 1) {
    const sx = ix + (iw * i) / 6;
    ctx.beginPath(); ctx.moveTo(sx, iy); ctx.lineTo(sx, iy + ih); ctx.stroke();
  }

  ctx.textBaseline = "middle";
  ctx.textAlign = left ? "left" : "right";
  ctx.font = "900 13px 'Arial Black', 'Trebuchet MS', Arial, sans-serif";
  ctx.fillStyle = "#FFF2CF";
  ctx.fillText("ENERGY / SUPER", left ? x : x + w, y + 38);
  ctx.textAlign = left ? "right" : "left";
  ctx.fillStyle = fighter.id === "vane" ? "#FFC857" : "#8CEBFF";
  ctx.fillText(`LV ${level}`, left ? x + w : x, y + 38);

  ctx.font = "800 12px 'Trebuchet MS', Arial, sans-serif";
  ctx.textAlign = left ? "left" : "right";
  ctx.fillStyle = "#0A0710";
  roundRect(ctx, left ? x : x + w - 188, y + 48, 188, 22, 5);
  ctx.fill();
  ctx.strokeStyle = fighter.id === "vane" ? "#FFC857" : "#7BDEFF";
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = "#F6E8C8";
  ctx.fillText(badge, left ? x + 10 : x + w - 10, y + 60);
}

export function drawArcadeHud(ctx, state) {
  const [p1, p2] = state.fighters;
  ctx.save();

  // Framed top console with gold bevel and ink edge.
  ctx.fillStyle = "rgba(7,8,22,0.88)";
  ctx.fillRect(0, 0, CANVAS_WIDTH, 150);
  const rim = ctx.createLinearGradient(0, 146, 0, 154);
  rim.addColorStop(0, "#FFD98F");
  rim.addColorStop(1, "#7A4A2C");
  ctx.fillStyle = rim;
  ctx.fillRect(0, 147, CANVAS_WIDTH, 3);
  ctx.fillStyle = "#080610";
  ctx.fillRect(0, 150, CANVAS_WIDTH, 2);

  drawPortrait(ctx, 16, 16, p1);
  drawPortrait(ctx, CANVAS_WIDTH - 98, 16, p2);

  drawHealthBar(ctx, 108, 24, 402, 32, p1, true);
  drawHealthBar(ctx, CANVAS_WIDTH - 510, 24, 402, 32, p2, false);

  ctx.textAlign = "left";
  ctx.textBaseline = "alphabetic";
  inkText(ctx, "VANE", 110, 78, 24, "#FFF2DA", "#080610", 6, "left");
  ctx.font = "800 12px 'Trebuchet MS', Arial, sans-serif";
  ctx.fillStyle = "#FFC857";
  ctx.fillText("LONG-REACH GLAIVE", 110, 99);

  ctx.textAlign = "right";
  inkText(ctx, "KORA", CANVAS_WIDTH - 110, 78, 24, "#FFF2DA", "#080610", 6, "right");
  ctx.font = "800 12px 'Trebuchet MS', Arial, sans-serif";
  ctx.fillStyle = "#8CEBFF";
  ctx.fillText("HEAVY GAUNTLETS", CANVAS_WIDTH - 110, 99);

  // Octagonal timer.
  octagon(ctx, 640, 54, 42);
  ctx.fillStyle = "#0A0B1C";
  ctx.fill();
  ctx.strokeStyle = "#080610"; ctx.lineWidth = 8; ctx.stroke();
  ctx.strokeStyle = "#FFD06A"; ctx.lineWidth = 3; ctx.stroke();
  inkText(ctx, String(Math.max(0, Math.ceil(state.timer))), 640, 54, 42, state.timer <= 10 ? "#FF6B6B" : "#FFF6DA", "#080610", 7);
  ctx.font = "800 10px 'Trebuchet MS', Arial, sans-serif";
  ctx.textAlign = "center";
  ctx.fillStyle = "rgba(255,232,190,0.75)";
  ctx.fillText("ROUND TIME", 640, 100);

  drawRoundPips(ctx, 574, 104, p1.roundWins, p1.color, 1);
  drawRoundPips(ctx, 706, 104, p2.roundWins, p2.color, -1);
  ctx.font = "900 12px 'Arial Black', Arial, sans-serif";
  ctx.fillStyle = "#FFF0CF";
  ctx.fillText(`${p1.roundWins}`, 550, 108);
  ctx.fillText(`${p2.roundWins}`, 730, 108);
  drawModePill(ctx, state.mode);

  // Bottom-corner super gauges.
  drawEnergyGauge(ctx, 28, CANVAS_HEIGHT - 78, 330, p1, true, "GLAIVE LUNGE [G]");
  drawEnergyGauge(ctx, CANVAS_WIDTH - 358, CANVAS_HEIGHT - 78, 330, p2, false, "SEISMIC WAVE [K]");

  ctx.textAlign = "center";
  ctx.font = "700 11px 'Trebuchet MS', Arial, sans-serif";
  ctx.fillStyle = "rgba(255,236,200,0.58)";
  ctx.fillText("ENTER START  •  P PAUSE  •  M MODE  •  FULL 2P KEYBOARD + MOUSE", CANVAS_WIDTH / 2, CANVAS_HEIGHT - 8);
  ctx.restore();
}

function drawComicPanel(ctx, main, sub, hint, color) {
  ctx.save();
  const cx = CANVAS_WIDTH / 2;
  const cy = 356;
  radialGlow(ctx, cx, cy, 480, "rgba(255,190,80,0.18)");
  for (let i = 0; i < 18; i += 1) {
    const a = (i / 18) * Math.PI * 2;
    ctx.strokeStyle = i % 2 ? "rgba(255,202,101,0.16)" : "rgba(255,90,90,0.12)";
    ctx.lineWidth = 12;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a) * 180, cy + Math.sin(a) * 120);
    ctx.lineTo(cx + Math.cos(a) * 620, cy + Math.sin(a) * 410);
    ctx.stroke();
  }
  ctx.translate(cx, cy);
  ctx.rotate(-0.018);
  polygon(ctx, [[-560, -112], [566, -126], [552, 118], [-556, 108]], "rgba(10,8,24,0.92)", "#080610", 12);
  polygon(ctx, [[-548, -104], [556, -118], [542, 108], [-546, 98]], "rgba(43,30,56,0.9)", color, 4);
  ctx.strokeStyle = "rgba(255,231,180,0.5)";
  ctx.lineWidth = 2;
  ctx.strokeRect(-524, -92, 1044, 180);
  ctx.restore();

  const mainSize = main.length > 24 ? 46 : 68;
  inkText(ctx, main, cx, 316, mainSize, color, "#080610", 12, "center", -0.02);
  inkText(ctx, sub, cx, 376, 26, "#FFF4D8", "#080610", 7);
  inkText(ctx, hint, cx, 424, 18, "#E8D9C2", "#080610", 5);
}

export function drawComicOverlay(ctx, state) {
  if (state.state === "title") {
    drawComicPanel(ctx, "SOLARIS DUEL", "CHRONO CLASH", "PRESS ENTER TO FIGHT  •  M TO TOGGLE MODE", "#FFC857");
  } else if (state.state === "pause") {
    drawComicPanel(ctx, "PAUSED", "LANTERN SKY-BRIDGE HOLD", "PRESS P TO RESUME", "#8CEBFF");
  } else if (state.state === "round_over") {
    const winner = state.roundWinner;
    if (!winner) return;
    const stats = winner.stats;
    drawComicPanel(
      ctx,
      `K.O. — ${winner.name} WINS ROUND ${state.round}!`,
      `HITS ${stats.hitsLanded}  •  COUNTERS ${stats.counters}  •  DMG ${stats.damageDealt}  •  LEFT ${Math.ceil(state.timer)}s`,
      "NEXT ROUND LOADING...",
      winner.color,
    );
  } else if (state.state === "match_over") {
    const winner = state.matchWinner;
    if (!winner) return;
    const stats = winner.stats;
    drawComicPanel(
      ctx,
      `K.O. — ${winner.name} TAKES THE MATCH!`,
      `HITS ${stats.hitsLanded}  •  COUNTERS ${stats.counters}  •  DMG ${stats.damageDealt}  •  ROUNDS ${winner.roundWins}`,
      "PRESS ENTER FOR A REMATCH",
      winner.color,
    );
  }
}
