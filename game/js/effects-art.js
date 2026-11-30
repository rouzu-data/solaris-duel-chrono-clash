// High-impact comic hit feedback: multi-point sparks, slash trails, floating damage,
// hexagonal blocks, seismic waves and oversized tilted callouts.

import { clamp, inkText, radialGlow, starBurst } from "./art-utils.js";

function drawHitBurst(ctx, effect, t) {
  const growth = 1 - t;
  const radius = 30 + growth * 42;
  ctx.save();
  ctx.globalAlpha = clamp(t * 1.35, 0, 1);
  radialGlow(ctx, effect.x, effect.y, radius * 1.6, "rgba(255,214,96,0.4)");
  starBurst(ctx, effect.x, effect.y, radius, radius * 0.42, 12, "#FFD25A", "#0A0710", 5, -0.1);
  starBurst(ctx, effect.x, effect.y, radius * 0.62, radius * 0.23, 9, "#FFF9DA", "#0A0710", 3, 0.16);
  inkText(ctx, "!", effect.x, effect.y, radius * 0.82, "#FFFFFF", "#0A0710", 4);
  for (let i = 0; i < 12; i += 1) {
    const a = (i / 12) * Math.PI * 2;
    const inner = radius * 0.85;
    const outer = radius * (1.25 + (i % 3) * 0.18);
    ctx.strokeStyle = i % 2 ? "#FFFFFF" : "#FFB52E";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(effect.x + Math.cos(a) * inner, effect.y + Math.sin(a) * inner);
    ctx.lineTo(effect.x + Math.cos(a) * outer, effect.y + Math.sin(a) * outer);
    ctx.stroke();
  }
  ctx.restore();
}

function drawSpark(ctx, effect, t) {
  ctx.save();
  ctx.globalAlpha = clamp(t * 1.4, 0, 1);
  const dir = effect.dir || 1;
  for (let i = 0; i < 8; i += 1) {
    const a = (i / 8 - 0.5) * 1.9;
    const dist = 18 + (1 - t) * 58;
    const x1 = effect.x + dir * Math.cos(a) * 8;
    const y1 = effect.y + Math.sin(a) * 10;
    const x2 = effect.x + dir * Math.cos(a) * dist;
    const y2 = effect.y + Math.sin(a) * dist * 0.6;
    ctx.strokeStyle = "#0A0710";
    ctx.lineWidth = 9;
    ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
    ctx.strokeStyle = i % 2 ? "#FFF7CF" : effect.color;
    ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
  }
  ctx.restore();
}

function drawBlockBurst(ctx, effect, t) {
  ctx.save();
  ctx.translate(effect.x, effect.y);
  ctx.globalAlpha = clamp(t * 1.4, 0, 1);
  ctx.rotate(-0.08);
  ctx.beginPath();
  for (let i = 0; i < 6; i += 1) {
    const a = Math.PI / 6 + (i * Math.PI) / 3;
    const r = 46 + (1 - t) * 18;
    const px = Math.cos(a) * r;
    const py = Math.sin(a) * r * 1.1;
    if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fillStyle = "rgba(100,220,255,0.24)";
  ctx.fill();
  ctx.strokeStyle = "#0A0710"; ctx.lineWidth = 9; ctx.stroke();
  ctx.strokeStyle = "#DFFBFF"; ctx.lineWidth = 4; ctx.stroke();
  inkText(ctx, "BLOCKED", 0, 0, 19, "#E8FDFF", "#0A0710", 5);
  ctx.restore();
}

function drawSeismicWave(ctx, effect, t) {
  ctx.save();
  ctx.globalAlpha = clamp(t * 1.2, 0, 1);
  const dir = effect.dir || 1;
  for (let band = 0; band < 3; band += 1) {
    const radius = 26 + (1 - t) * (72 + band * 26);
    const x = effect.x - dir * band * 14;
    const y = effect.y + band * 5;
    radialGlow(ctx, x, y, radius + 30, "rgba(61,205,255,0.2)");
    ctx.strokeStyle = "#0A0710";
    ctx.lineWidth = 16;
    ctx.beginPath(); ctx.arc(x, y, radius, -0.85, 0.85); ctx.stroke();
    ctx.strokeStyle = band === 0 ? "#63E2FF" : effect.color;
    ctx.lineWidth = 10 - band * 2;
    ctx.beginPath(); ctx.arc(x, y, radius, -0.85, 0.85); ctx.stroke();
    ctx.strokeStyle = "#F2FEFF";
    ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.arc(x, y, radius + 6, -0.7, 0.7); ctx.stroke();
  }
  ctx.restore();
}

function drawSlashTrail(ctx, effect, t) {
  ctx.save();
  ctx.globalAlpha = clamp(t * 1.25, 0, 1);
  ctx.translate(effect.x, effect.y);
  ctx.rotate(effect.angle || -0.2);
  const radius = 96 + (1 - t) * 40;
  ctx.strokeStyle = "rgba(230,57,70,0.85)";
  ctx.lineWidth = 22;
  ctx.beginPath(); ctx.arc(0, 0, radius, -1.05, 0.55); ctx.stroke();
  ctx.strokeStyle = "#FFC857";
  ctx.lineWidth = 11;
  ctx.beginPath(); ctx.arc(0, 0, radius, -0.95, 0.45); ctx.stroke();
  ctx.strokeStyle = "#FFF8DD";
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(0, 0, radius + 4, -0.9, 0.4); ctx.stroke();
  ctx.restore();
}

function drawDamageNumber(ctx, effect, t) {
  const rise = (1 - t) * 64;
  ctx.save();
  ctx.globalAlpha = clamp(t * 1.6, 0, 1);
  const size = 40 + (1 - t) * 10;
  inkText(ctx, String(effect.value), effect.x, effect.y - rise, size, effect.color || "#FFF3C4", "#0A0710", 8, "center", -0.08);
  ctx.restore();
}

function drawProjectile(ctx, projectile) {
  ctx.save();
  radialGlow(ctx, projectile.x, projectile.y, 58, "rgba(61,210,255,0.54)");
  ctx.strokeStyle = "#0A0710"; ctx.lineWidth = 12;
  ctx.beginPath(); ctx.arc(projectile.x, projectile.y, 27, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = "rgba(18,145,190,0.82)";
  ctx.beginPath(); ctx.arc(projectile.x, projectile.y, 24, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = "#73E8FF"; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.arc(projectile.x, projectile.y, 24, -0.9, 0.9); ctx.stroke();
  ctx.strokeStyle = "#E9FDFF"; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(projectile.x - projectile.dir * 8, projectile.y, 16, -0.7, 0.7); ctx.stroke();
  for (let i = 0; i < 4; i += 1) {
    ctx.fillStyle = i % 2 ? "#E9FDFF" : "#FFD25A";
    ctx.fillRect(projectile.x - projectile.dir * (28 + i * 12), projectile.y - 3 + i * 3, 12, 4);
  }
  ctx.restore();
}

function drawCallout(ctx, callout, t) {
  ctx.save();
  ctx.globalAlpha = clamp(t * 1.5, 0, 1);
  const big = callout.text.length > 12;
  const size = big ? 44 : 58;
  const tilt = callout.text.startsWith("K.O.") ? -0.05 : -0.09;
  ctx.translate(callout.x, callout.y);
  ctx.rotate(tilt);
  ctx.font = `900 ${size}px "Arial Black", "Trebuchet MS", Arial, sans-serif`;
  const width = ctx.measureText(callout.text).width;
  ctx.fillStyle = "rgba(8,6,16,0.72)";
  ctx.beginPath();
  ctx.moveTo(-width / 2 - 30, -size * 0.72);
  ctx.lineTo(width / 2 + 34, -size * 0.86);
  ctx.lineTo(width / 2 + 20, size * 0.74);
  ctx.lineTo(-width / 2 - 22, size * 0.82);
  ctx.closePath();
  ctx.fill();
  inkText(ctx, callout.text, 0, 0, size, callout.color || "#FFF2B0", "#080610", 12);
  ctx.restore();
}

export function drawCombatEffects(ctx, state) {
  for (const effect of state.effects) {
    const t = clamp(effect.life / effect.maxLife, 0, 1);
    if (effect.type === "hit") drawHitBurst(ctx, effect, t);
    else if (effect.type === "spark") drawSpark(ctx, effect, t);
    else if (effect.type === "block") drawBlockBurst(ctx, effect, t);
    else if (effect.type === "wave") drawSeismicWave(ctx, effect, t);
    else if (effect.type === "slash") drawSlashTrail(ctx, effect, t);
    else if (effect.type === "damage") drawDamageNumber(ctx, effect, t);
  }

  for (const projectile of state.projectiles) drawProjectile(ctx, projectile);
  for (const callout of state.callouts) drawCallout(ctx, callout, callout.life / callout.maxLife);
}
