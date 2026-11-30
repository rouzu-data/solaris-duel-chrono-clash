// Canvas renderer for SOLARIS DUEL: CHRONO CLASH.
// Draws stage, fighters, effects, HUD, and overlays with a dark observatory theme.

import { CANVAS_WIDTH, CANVAS_HEIGHT, FLOOR_Y, ROUNDS_TO_WIN, getHurtbox, getMoveHitbox } from "./fighters.js";

function clamp(v, min, max) { return Math.max(min, Math.min(max, v)); }
function lerp(a, b, t) { return a + (b - a) * t; }

export function createRenderer(canvas) {
  const ctx = canvas.getContext("2d");
  ctx.imageSmoothingEnabled = true;

  function clear() {
    ctx.clearRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
  }

  function drawBackground(time) {
    const g = ctx.createLinearGradient(0, 0, 0, CANVAS_HEIGHT);
    g.addColorStop(0, "#141624");
    g.addColorStop(0.55, "#1C2133");
    g.addColorStop(1, "#252A40");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

    // Observatory dome glow
    const glow = ctx.createRadialGradient(640, 140, 30, 640, 180, 420);
    glow.addColorStop(0, "rgba(120,160,255,0.13)");
    glow.addColorStop(1, "rgba(120,160,255,0)");
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

    // Stars
    ctx.save();
    for (let i = 0; i < 70; i += 1) {
      const x = (i * 97) % CANVAS_WIDTH;
      const y = (i * 53) % 260;
      const tw = 0.4 + ((Math.sin(time * 0.001 + i) + 1) * 0.3);
      ctx.fillStyle = `rgba(220,235,255,${tw})`;
      ctx.fillRect(x, y, i % 9 === 0 ? 3 : 2, i % 9 === 0 ? 3 : 2);
    }
    ctx.restore();

    // Distant observatory arches
    ctx.strokeStyle = "rgba(140,160,210,0.18)";
    ctx.lineWidth = 2;
    for (let i = 0; i < 5; i += 1) {
      const x = 140 + i * 250;
      ctx.beginPath();
      ctx.arc(x, 320, 90, Math.PI, 0);
      ctx.stroke();
    }
    ctx.strokeStyle = "rgba(140,160,210,0.1)";
    ctx.beginPath();
    ctx.moveTo(0, 320);
    ctx.lineTo(CANVAS_WIDTH, 320);
    ctx.stroke();

    // Floor
    const floorG = ctx.createLinearGradient(0, FLOOR_Y, 0, CANVAS_HEIGHT);
    floorG.addColorStop(0, "#2B3148");
    floorG.addColorStop(1, "#161A28");
    ctx.fillStyle = floorG;
    ctx.fillRect(0, FLOOR_Y, CANVAS_WIDTH, CANVAS_HEIGHT - FLOOR_Y);

    // Floor grid
    ctx.save();
    ctx.strokeStyle = "rgba(120,150,210,0.18)";
    ctx.lineWidth = 1;
    for (let x = -100; x < CANVAS_WIDTH + 100; x += 80) {
      ctx.beginPath();
      ctx.moveTo(x, FLOOR_Y);
      ctx.lineTo(x - 120, CANVAS_HEIGHT);
      ctx.stroke();
    }
    for (let y = FLOOR_Y; y <= CANVAS_HEIGHT; y += 26) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(CANVAS_WIDTH, y);
      ctx.stroke();
    }
    ctx.restore();

    // Range markers
    ctx.strokeStyle = "rgba(255,255,255,0.06)";
    ctx.lineWidth = 2;
    for (let x = 140; x < CANVAS_WIDTH; x += 200) {
      ctx.beginPath();
      ctx.moveTo(x, FLOOR_Y - 2);
      ctx.lineTo(x, FLOOR_Y + 18);
      ctx.stroke();
    }
  }

  function drawFighter(fighter, other, state) {
    const hurt = getHurtbox(fighter);
    const move = fighter.move;
    const attacking = fighter.action === "attack" && move;
    const active = attacking && fighter.moveFrame >= move.startup && fighter.moveFrame < move.startup + move.active;
    const recovering = attacking && fighter.moveFrame >= move.startup + move.active;
    const facing = fighter.facing;
    const x = fighter.x;
    const y = fighter.y;
    const crouch = fighter.action === "block" && fighter.onGround ? 10 : 0;
    const hitFlash = fighter.hitstun > 0 && fighter.hitstun % 4 < 2;
    const bodyColor = hitFlash ? "#FFFFFF" : fighter.color;
    const accent = fighter.accent;
    const dark = fighter.dark;

    ctx.save();
    ctx.translate(x, y);

    // Shadow
    ctx.fillStyle = "rgba(0,0,0,0.35)";
    ctx.beginPath();
    ctx.ellipse(0, 8, 58, 14, 0, 0, Math.PI * 2);
    ctx.fill();

    // Reach indicator when attacking or telegraphing
    if (attacking) {
      const hb = getMoveHitbox(fighter, move);
      ctx.save();
      ctx.globalAlpha = active ? 0.35 : 0.14;
      ctx.fillStyle = move.reachColor || "rgba(255,255,255,0.15)";
      ctx.strokeStyle = active ? accent : "rgba(255,255,255,0.25)";
      ctx.lineWidth = 2;
      const rx = hb.x - x;
      const ry = hb.y - y;
      ctx.fillRect(rx, ry, hb.w, hb.h);
      ctx.strokeRect(rx, ry, hb.w, hb.h);
      ctx.restore();
    }

    // Hurtbox debug-like readable range indicator floor arc
    if (state.showRanges && attacking) {
      ctx.save();
      ctx.strokeStyle = active ? accent : "rgba(255,255,255,0.18)";
      ctx.lineWidth = 2;
      ctx.setLineDash([8, 8]);
      ctx.beginPath();
      const r = move.range + 30;
      ctx.arc(facing === 1 ? 24 : -24, -20, r, -0.55, 0.55, facing === -1);
      ctx.stroke();
      ctx.restore();
    }

    ctx.scale(facing, 1);

    // Legs
    ctx.strokeStyle = bodyColor;
    ctx.lineWidth = 14;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(-14, -54 + crouch);
    ctx.lineTo(-22, -8);
    ctx.moveTo(14, -54 + crouch);
    ctx.lineTo(20, -8);
    ctx.stroke();

    // Torso
    ctx.fillStyle = bodyColor;
    roundRect(ctx, -30, -132 + crouch, 60, 84, 14);
    ctx.fill();
    ctx.fillStyle = dark;
    roundRect(ctx, -22, -120 + crouch, 44, 56, 10);
    ctx.fill();

    // Head
    ctx.fillStyle = "#E8EDF7";
    ctx.beginPath();
    ctx.arc(0, -150 + crouch, 18, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = bodyColor;
    ctx.fillRect(-18, -160 + crouch, 36, 10);

    // Arms / weapon
    drawWeaponPose(ctx, fighter, attacking, active, recovering, crouch, accent, bodyColor);

    // Guard shield visual
    if (fighter.action === "block" || fighter.blockstun > 0) {
      drawHexShield(ctx, 58, -96 + crouch, fighter.guard / fighter.guardMax, accent);
    }

    // Nameplate
    ctx.scale(facing, 1);
    ctx.fillStyle = "rgba(0,0,0,0.35)";
    ctx.fillRect(-44, -210 + crouch, 88, 18);
    ctx.fillStyle = accent;
    ctx.font = "700 11px 'Trebuchet MS', Arial, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(fighter.name, 0, -201 + crouch);

    ctx.restore();

    // Hurtbox outline when hitstun for clarity
    if (fighter.hitstun > 0) {
      ctx.save();
      ctx.strokeStyle = "rgba(255,255,255,0.18)";
      ctx.lineWidth = 1;
      ctx.strokeRect(hurt.x, hurt.y, hurt.w, hurt.h);
      ctx.restore();
    }
  }

  function roundRect(context, x, y, w, h, r) {
    context.beginPath();
    context.moveTo(x + r, y);
    context.arcTo(x + w, y, x + w, y + h, r);
    context.arcTo(x + w, y + h, x, y + h, r);
    context.arcTo(x, y + h, x, y, r);
    context.arcTo(x, y, x + w, y, r);
    context.closePath();
  }

  function drawHexShield(context, cx, cy, ratio, color) {
    const r = 38;
    context.save();
    context.translate(cx, cy);
    context.beginPath();
    for (let i = 0; i < 6; i += 1) {
      const a = Math.PI / 6 + i * Math.PI / 3;
      const px = Math.cos(a) * r;
      const py = Math.sin(a) * r;
      if (i === 0) context.moveTo(px, py); else context.lineTo(px, py);
    }
    context.closePath();
    context.fillStyle = `rgba(120,220,255,${0.08 + ratio * 0.12})`;
    context.strokeStyle = color;
    context.lineWidth = 3;
    context.fill();
    context.stroke();
    context.fillStyle = "#E0FBFC";
    context.font = "700 12px 'Trebuchet MS', Arial, sans-serif";
    context.textAlign = "center";
    context.textBaseline = "middle";
    context.fillText("BLOCKED", 0, 0);
    context.restore();
  }

  function drawWeaponPose(context, fighter, attacking, active, recovering, crouch, accent, bodyColor) {
    const move = fighter.move;
    const t = attacking ? fighter.moveFrame / Math.max(1, move.startup + move.active + move.recovery) : 0;
    const armY = -102 + crouch;
    context.strokeStyle = bodyColor;
    context.lineWidth = 12;
    context.lineCap = "round";

    if (fighter.weapon === "glaive") {
      // back arm
      context.beginPath();
      context.moveTo(-10, armY);
      context.lineTo(-34, -78 + crouch);
      context.stroke();
      // front arm + glaive
      let ax = 44, ay = armY + 8, bladeAngle = -0.25;
      if (attacking && move.key === "light") {
        ax = active ? 84 : 58; ay = armY + 10; bladeAngle = active ? 0.05 : -0.2;
      } else if (attacking && move.key === "heavy") {
        ax = active ? 132 : 72; ay = active ? -74 + crouch : armY + 18; bladeAngle = active ? 0.15 : -0.45;
      } else if (attacking && move.key === "special") {
        ax = active ? 128 : 70; ay = armY + 6; bladeAngle = active ? 0.02 : -0.15;
      } else if (recovering) {
        ax = 52; ay = armY + 18; bladeAngle = 0.35;
      }
      context.beginPath();
      context.moveTo(12, armY);
      context.lineTo(ax - 20, ay);
      context.stroke();
      context.save();
      context.translate(ax - 20, ay);
      context.rotate(bladeAngle);
      context.strokeStyle = accent;
      context.lineWidth = 6;
      context.beginPath();
      context.moveTo(-10, 0);
      context.lineTo(95, 0);
      context.stroke();
      context.fillStyle = "#FFF3C4";
      context.beginPath();
      context.moveTo(95, 0);
      context.lineTo(68, -12);
      context.lineTo(72, 0);
      context.lineTo(68, 12);
      context.closePath();
      context.fill();
      context.restore();
    } else {
      // gauntlets
      context.beginPath();
      context.moveTo(-12, armY);
      context.lineTo(-40, -74 + crouch);
      context.stroke();
      let ax = 44, ay = armY + 10;
      if (attacking && move.key === "light") { ax = active ? 82 : 54; ay = armY + 8; }
      else if (attacking && move.key === "heavy") { ax = active ? 78 : 52; ay = active ? -146 + crouch : -110 + crouch; }
      else if (attacking && move.key === "special") { ax = active ? 64 : 54; ay = active ? -70 + crouch : armY + 14; }
      else if (recovering) { ax = 48; ay = armY + 22; }
      context.beginPath();
      context.moveTo(14, armY);
      context.lineTo(ax - 16, ay);
      context.stroke();
      context.fillStyle = accent;
      roundRect(context, ax - 22, ay - 18, 34, 34, 8);
      context.fill();
      context.strokeStyle = fighter.dark;
      context.lineWidth = 3;
      context.strokeRect(ax - 22, ay - 18, 34, 34);
      if (attacking && move.key === "special") {
        context.strokeStyle = "rgba(224,251,252,0.7)";
        context.lineWidth = 4;
        context.beginPath();
        context.arc(ax - 5, ay, 28 + (active ? (fighter.moveFrame % 6) * 2 : 0), -0.7, 0.7);
        context.stroke();
      }
    }
  }

  function drawEffects(state) {
    for (const e of state.effects) {
      const t = e.life / e.maxLife;
      if (e.type === "hit") {
        ctx.save();
        ctx.globalAlpha = t;
        ctx.strokeStyle = e.color;
        ctx.lineWidth = 4;
        ctx.beginPath();
        for (let i = 0; i < 8; i += 1) {
          const a = (i / 8) * Math.PI * 2;
          const r1 = 8 + (1 - t) * 20;
          const r2 = 22 + (1 - t) * 34;
          ctx.moveTo(e.x + Math.cos(a) * r1, e.y + Math.sin(a) * r1);
          ctx.lineTo(e.x + Math.cos(a) * r2, e.y + Math.sin(a) * r2);
        }
        ctx.stroke();
        ctx.restore();
      } else if (e.type === "spark") {
        ctx.save();
        ctx.globalAlpha = t;
        ctx.fillStyle = e.color;
        for (let i = 0; i < 5; i += 1) {
          const a = (i / 5) * Math.PI + (e.dir === 1 ? -0.4 : Math.PI - 0.4);
          const r = 12 + (1 - t) * 40;
          ctx.fillRect(e.x + Math.cos(a) * r, e.y + Math.sin(a) * r * 0.5, 8, 3);
        }
        ctx.restore();
      } else if (e.type === "block") {
        ctx.save();
        ctx.globalAlpha = t * 0.7;
        ctx.strokeStyle = "#E0FBFC";
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.arc(e.x, e.y, 26 + (1 - t) * 20, -0.8, 0.8);
        ctx.stroke();
        ctx.restore();
      } else if (e.type === "wave") {
        ctx.save();
        ctx.globalAlpha = t * 0.8;
        ctx.strokeStyle = e.color;
        ctx.lineWidth = 8;
        ctx.beginPath();
        ctx.arc(e.x, e.y, 18 + (1 - t) * 70, -0.55, 0.55);
        ctx.stroke();
        ctx.strokeStyle = "#E0FBFC";
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(e.x, e.y, 30 + (1 - t) * 70, -0.45, 0.45);
        ctx.stroke();
        ctx.restore();
      }
    }

    for (const c of state.callouts) {
      const t = c.life / c.maxLife;
      ctx.save();
      ctx.globalAlpha = clamp(t * 1.5, 0, 1);
      ctx.fillStyle = c.color;
      ctx.strokeStyle = "rgba(0,0,0,0.55)";
      ctx.lineWidth = 6;
      ctx.font = "900 42px 'Trebuchet MS', Arial, sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.strokeText(c.text, c.x, c.y);
      ctx.fillText(c.text, c.x, c.y);
      ctx.restore();
    }

    for (const p of state.projectiles) {
      ctx.save();
      ctx.fillStyle = "rgba(0,180,216,0.22)";
      ctx.fillRect(p.x - 24, p.y - 22, 48, 44);
      ctx.strokeStyle = "#E0FBFC";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(p.x, p.y, 24, -0.8, 0.8);
      ctx.stroke();
      ctx.strokeStyle = "#00B4D8";
      ctx.lineWidth = 8;
      ctx.beginPath();
      ctx.arc(p.x - p.dir * 10, p.y, 18, -0.6, 0.6);
      ctx.stroke();
      ctx.restore();
    }
  }
  function drawHud(state) {
    const [p1, p2] = state.fighters;
    ctx.save();
    // Top bar backdrop
    ctx.fillStyle = "rgba(10,14,24,0.45)";
    ctx.fillRect(30, 18, CANVAS_WIDTH - 60, 92);

    drawHealthBar(70, 34, 430, 28, p1, true, state);
    drawHealthBar(CANVAS_WIDTH - 70 - 430, 34, 430, 28, p2, false, state);

    // Names
    ctx.fillStyle = "#EEF3FF";
    ctx.font = "700 20px 'Trebuchet MS', Arial, sans-serif";
    ctx.textAlign = "left";
    ctx.fillText("VANE", 70, 82);
    ctx.fillStyle = "#FFB703";
    ctx.font = "600 12px 'Trebuchet MS', Arial, sans-serif";
    ctx.fillText("CRIMSON GLAIVE", 70, 98);

    ctx.textAlign = "right";
    ctx.fillStyle = "#EEF3FF";
    ctx.font = "700 20px 'Trebuchet MS', Arial, sans-serif";
    ctx.fillText("KORA", CANVAS_WIDTH - 70, 82);
    ctx.fillStyle = "#00B4D8";
    ctx.font = "600 12px 'Trebuchet MS', Arial, sans-serif";
    ctx.fillText("COBALT GAUNTLETS", CANVAS_WIDTH - 70, 98);

    // Timer
    ctx.textAlign = "center";
    ctx.fillStyle = "#141824";
    ctx.strokeStyle = "#8CA6D8";
    ctx.lineWidth = 3;
    roundRect(ctx, CANVAS_WIDTH / 2 - 52, 22, 104, 56, 10);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = state.timer <= 10 ? "#FF6B6B" : "#F4F8FF";
    ctx.font = "900 38px 'Trebuchet MS', Arial, sans-serif";
    ctx.textBaseline = "middle";
    ctx.fillText(String(Math.max(0, Math.ceil(state.timer))), CANVAS_WIDTH / 2, 50);
    ctx.textBaseline = "alphabetic";

    // Round pips
    drawRoundPips(CANVAS_WIDTH / 2 - 74, 88, p1.roundWins, p1.color);
    drawRoundPips(CANVAS_WIDTH / 2 + 30, 88, p2.roundWins, p2.color);

    // Guard gauges
    drawGuardGauge(70, 104, 220, 8, p1, true);
    drawGuardGauge(CANVAS_WIDTH - 290, 104, 220, 8, p2, false);

    // Mode label
    ctx.textAlign = "center";
    ctx.fillStyle = "rgba(220,232,255,0.75)";
    ctx.font = "700 12px 'Trebuchet MS', Arial, sans-serif";
    ctx.fillText(state.mode === "cpu" ? "1P vs CPU" : "2P LOCAL", CANVAS_WIDTH / 2, 106);
    ctx.restore();
  }

  function drawHealthBar(x, y, w, h, fighter, left, state) {
    const pct = clamp(fighter.health / fighter.maxHealth, 0, 1);
    const trail = clamp((fighter.displayHealth ?? fighter.health) / fighter.maxHealth, 0, 1);
    ctx.save();
    ctx.fillStyle = "#1B2234";
    ctx.strokeStyle = "rgba(255,255,255,0.25)";
    ctx.lineWidth = 2;
    roundRect(ctx, x, y, w, h, 6);
    ctx.fill();
    ctx.stroke();

    const drawW = w - 4;
    const innerX = x + 2;
    const innerY = y + 2;
    const innerH = h - 4;
    // Trail
    ctx.fillStyle = "rgba(230,57,70,0.85)";
    if (left) {
      ctx.fillRect(innerX, innerY, drawW * trail, innerH);
    } else {
      ctx.fillRect(innerX + drawW * (1 - trail), innerY, drawW * trail, innerH);
    }
    // Health
    const hg = ctx.createLinearGradient(0, innerY, 0, innerY + innerH);
    if (fighter.id === "vane") { hg.addColorStop(0, "#FF7A85"); hg.addColorStop(1, "#E63946"); }
    else { hg.addColorStop(0, "#7DE3F4"); hg.addColorStop(1, "#00B4D8"); }
    ctx.fillStyle = hg;
    if (left) ctx.fillRect(innerX, innerY, drawW * pct, innerH);
    else ctx.fillRect(innerX + drawW * (1 - pct), innerY, drawW * pct, innerH);
    ctx.restore();
  }

  function drawGuardGauge(x, y, w, h, fighter, left) {
    const pct = clamp(fighter.guard / fighter.guardMax, 0, 1);
    ctx.save();
    ctx.fillStyle = "rgba(255,255,255,0.08)";
    ctx.fillRect(x, y, w, h);
    ctx.fillStyle = left ? "rgba(255,183,3,0.9)" : "rgba(224,251,252,0.9)";
    ctx.fillRect(x, y, w * pct, h);
    ctx.restore();
  }

  function drawRoundPips(x, y, wins, color) {
    for (let i = 0; i < ROUNDS_TO_WIN; i += 1) {
      ctx.save();
      ctx.fillStyle = i < wins ? color : "rgba(255,255,255,0.15)";
      ctx.strokeStyle = "rgba(255,255,255,0.4)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(x + i * 22, y, 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
  }

  function drawOverlay(state) {
    if (state.state === "title") {
      drawCenterBanner("SOLARIS DUEL", "CHRONO CLASH", "Press Enter to Fight  •  2P Local or 1P vs CPU", "#8ECAE6");
      drawTitleFighters();
    } else if (state.state === "pause") {
      drawDim();
      drawCenterBanner("PAUSED", "OBSERVATORY HOLD", "Press P to Resume", "#E0FBFC");
    } else if (state.state === "round_over") {
      drawDim(0.25);
      const winner = state.roundWinner;
      drawCenterBanner(state.roundKo ? "K.O." : "ROUND OVER", `${winner.name} WINS ROUND ${state.round}`, "Next round starting...", winner.color);
    } else if (state.state === "match_over") {
      drawDim(0.45);
      const winner = state.matchWinner;
      const stats = winner.stats;
      drawCenterBanner("K.O. — " + winner.name + " WINS", `MATCH VICTORY  •  ROUND ${state.round}`, `Hits ${stats.hitsLanded}  •  Counters ${stats.counters}  •  Damage ${stats.damageDealt}  •  Press Enter`, winner.color);
    }
  }

  function drawDim(alpha = 0.35) {
    ctx.save();
    ctx.fillStyle = `rgba(5,8,16,${alpha})`;
    ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
    ctx.restore();
  }

  function drawCenterBanner(main, sub, hint, color) {
    ctx.save();
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = "rgba(12,16,28,0.72)";
    roundRect(ctx, 220, 236, 840, 220, 14);
    ctx.fill();
    ctx.strokeStyle = color;
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.fillStyle = color;
    ctx.font = "900 68px 'Trebuchet MS', Arial, sans-serif";
    ctx.fillText(main, CANVAS_WIDTH / 2, 305);
    ctx.fillStyle = "#F4F8FF";
    ctx.font = "700 28px 'Trebuchet MS', Arial, sans-serif";
    ctx.fillText(sub, CANVAS_WIDTH / 2, 360);
    ctx.fillStyle = "#B8C7E6";
    ctx.font = "600 20px 'Trebuchet MS', Arial, sans-serif";
    ctx.fillText(hint, CANVAS_WIDTH / 2, 408);
    ctx.restore();
  }

  function drawTitleFighters() {
    ctx.save();
    ctx.globalAlpha = 0.9;
    ctx.fillStyle = "#E63946";
    ctx.fillRect(250, 470, 120, 10);
    ctx.fillStyle = "#00B4D8";
    ctx.fillRect(910, 470, 120, 10);
    ctx.restore();
  }

  function render(state) {
    clear();
    drawBackground(state.time || 0);
    const [p1, p2] = state.fighters;
    drawFighter(p1, p2, state);
    drawFighter(p2, p1, state);
    drawEffects(state);
    drawHud(state);
    drawOverlay(state);
  }

  return { render, drawFighter, drawBackground, drawHud, drawEffects };
}
