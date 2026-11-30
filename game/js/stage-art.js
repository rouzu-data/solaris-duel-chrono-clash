// Lantern Sky-Bridge stage: twilight festival sky, market stalls, observatories and timber floor.
// Every element is drawn procedurally so the stage ships as code with zero assets and zero network calls.

import { CANVAS_WIDTH, CANVAS_HEIGHT, FLOOR_Y } from "./fighters.js";
import { clamp, hash01, lerp, polygon, radialGlow, roundRect } from "./art-utils.js";

function drawSky(ctx, t) {
  const sky = ctx.createLinearGradient(0, 0, 0, FLOOR_Y);
  sky.addColorStop(0, "#070a26");
  sky.addColorStop(0.38, "#171b48");
  sky.addColorStop(0.68, "#4a3159");
  sky.addColorStop(1, "#a55b56");
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, CANVAS_WIDTH, FLOOR_Y);

  radialGlow(ctx, 640, 430, 610, "rgba(255,168,88,0.34)", "rgba(255,120,90,0)");
  radialGlow(ctx, 1010, 250, 250, "rgba(255,214,150,0.13)", "rgba(255,214,150,0)");

  // Dense but restrained star field; brighter stars near the top corners.
  for (let i = 0; i < 118; i += 1) {
    const x = hash01(i * 2 + 1) * CANVAS_WIDTH;
    const y = hash01(i * 2 + 2) * 330;
    const size = hash01(i + 90) > 0.9 ? 2.6 : 1.3;
    const pulse = 0.5 + 0.5 * Math.sin(t * (0.7 + hash01(i) * 1.4) + i);
    ctx.fillStyle = `rgba(226,238,255,${0.28 + pulse * 0.55})`;
    ctx.fillRect(x, y, size, size);
    if (size > 2) {
      ctx.strokeStyle = `rgba(255,241,204,${0.2 + pulse * 0.3})`;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(x - 3, y + 1); ctx.lineTo(x + 5, y + 1);
      ctx.moveTo(x + 1, y - 3); ctx.lineTo(x + 1, y + 5);
      ctx.stroke();
    }
  }

  // Crescent moon above the right observatory.
  const moonGlow = ctx.createRadialGradient(1040, 168, 8, 1040, 168, 96);
  moonGlow.addColorStop(0, "rgba(255,236,187,0.4)");
  moonGlow.addColorStop(1, "rgba(255,236,187,0)");
  ctx.fillStyle = moonGlow;
  ctx.fillRect(944, 72, 192, 192);
  ctx.fillStyle = "#FFE9B6";
  ctx.beginPath();
  ctx.arc(1040, 168, 32, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#1b204a";
  ctx.beginPath();
  ctx.arc(1055, 157, 30, 0, Math.PI * 2);
  ctx.fill();
}

function drawHorizonCity(ctx) {
  // Layered rooftops in a hazy violet silhouette.
  ctx.fillStyle = "rgba(23,20,50,0.72)";
  ctx.beginPath();
  ctx.moveTo(0, 548);
  for (let x = 0; x <= CANVAS_WIDTH; x += 32) {
    const h = 452 + hash01(x * 0.11) * 74;
    ctx.lineTo(x, h);
  }
  ctx.lineTo(CANVAS_WIDTH, 560);
  ctx.lineTo(0, 560);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = "rgba(12,14,35,0.82)";
  for (let i = 0; i < 18; i += 1) {
    const x = i * 78 - 20;
    const h = 470 + hash01(i * 3.7) * 58;
    ctx.fillRect(x, h, 58, 565 - h);
    ctx.fillStyle = "rgba(255,187,102,0.22)";
    for (let wy = h + 12; wy < 550; wy += 20) {
      if (hash01(i * 17 + wy) > 0.45) ctx.fillRect(x + 10, wy, 7, 9);
    }
    ctx.fillStyle = "rgba(12,14,35,0.82)";
  }

  const haze = ctx.createLinearGradient(0, 440, 0, 590);
  haze.addColorStop(0, "rgba(255,154,105,0)");
  haze.addColorStop(0.65, "rgba(255,154,105,0.14)");
  haze.addColorStop(1, "rgba(26,24,52,0.5)");
  ctx.fillStyle = haze;
  ctx.fillRect(0, 440, CANVAS_WIDTH, 150);
}

function drawObservatory(ctx, cx, baseY, scale, mirror) {
  ctx.save();
  ctx.translate(cx, baseY);
  ctx.scale(mirror * scale, scale);

  // Stone tower, ribs and copper dome.
  polygon(ctx, [[-52, 0], [-42, -150], [42, -150], [52, 0]], "#1a1c3b", "#080a1c", 3);
  ctx.fillStyle = "rgba(255,205,150,0.12)";
  for (let x = -34; x <= 34; x += 17) ctx.fillRect(x, -140, 4, 138);
  ctx.fillStyle = "#252346";
  ctx.beginPath();
  ctx.arc(0, -152, 50, Math.PI, 0);
  ctx.fill();
  ctx.strokeStyle = "#0a0a1c";
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.strokeStyle = "rgba(255,196,126,0.45)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(0, -152, 38, Math.PI + 0.2, -0.2);
  ctx.stroke();
  ctx.fillStyle = "#FFD98F";
  ctx.fillRect(-4, -220, 8, 22);
  polygon(ctx, [[-4, -198], [42, -210], [48, -202], [4, -188]], "#3a3560", "#0a0a1c", 2);

  // Lit arched windows.
  for (let i = -1; i <= 1; i += 1) {
    const wx = i * 28;
    ctx.fillStyle = "#0b0c22";
    ctx.beginPath();
    ctx.arc(wx, -104, 8, Math.PI, 0);
    ctx.lineTo(wx + 8, -78);
    ctx.lineTo(wx - 8, -78);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "rgba(255,181,94,0.65)";
    ctx.beginPath();
    ctx.arc(wx, -104, 4.5, Math.PI, 0);
    ctx.lineTo(wx + 4.5, -82);
    ctx.lineTo(wx - 4.5, -82);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}

function drawLanternString(ctx, x1, y1, x2, y2, count, sag, phase, palette, t) {
  ctx.save();
  ctx.strokeStyle = "rgba(13,10,24,0.9)";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.quadraticCurveTo((x1 + x2) / 2, Math.max(y1, y2) + sag * 1.8, x2, y2);
  ctx.stroke();
  ctx.strokeStyle = "rgba(255,190,110,0.2)";
  ctx.lineWidth = 1;
  ctx.stroke();

  for (let i = 1; i <= count; i += 1) {
    const u = i / (count + 1);
    const cx = lerp(x1, x2, u);
    const cy = lerp(y1, y2, u) + Math.sin(Math.PI * u) * sag;
    const sway = Math.sin(t * 1.15 + phase + i * 0.8) * 3.5;
    const color = palette[i % palette.length];
    const hang = 13 + (i % 3) * 4;

    ctx.strokeStyle = "rgba(12,9,22,0.85)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx + sway * 0.4, cy + hang);
    ctx.stroke();

    const lx = cx + sway;
    const ly = cy + hang + 12;
    radialGlow(ctx, lx, ly, 46, color === "#FF4D5A" ? "rgba(255,77,90,0.36)" : "rgba(255,190,72,0.4)");
    roundRect(ctx, lx - 11, ly - 14, 22, 28, 7);
    ctx.fillStyle = color;
    ctx.fill();
    ctx.strokeStyle = "#160A16";
    ctx.lineWidth = 2.5;
    ctx.stroke();
    ctx.fillStyle = "rgba(255,246,210,0.82)";
    ctx.beginPath();
    ctx.ellipse(lx, ly, 5, 8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#1B1020";
    ctx.fillRect(lx - 8, ly - 16, 16, 4);
    ctx.fillRect(lx - 7, ly + 13, 14, 4);
    ctx.strokeStyle = color;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(lx, ly + 17);
    ctx.lineTo(lx + sway * 0.3, ly + 25);
    ctx.stroke();
  }
  ctx.restore();
}

function drawMarketStall(ctx, x, baseY, width, awningA, awningB, mirror) {
  ctx.save();
  ctx.translate(x, baseY);
  ctx.scale(mirror, 1);
  const h = 92;

  // Timber frame and shadowed stall interior.
  polygon(ctx, [[-width / 2, 0], [-width / 2 + 8, -h], [width / 2 - 8, -h], [width / 2, 0]], "#241a2c", "#0b0817", 3);
  ctx.fillStyle = "#120e20";
  ctx.fillRect(-width / 2 + 12, -h + 8, width - 24, 44);
  ctx.strokeStyle = "#6A4331";
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(-width / 2 + 4, 0); ctx.lineTo(-width / 2 + 10, -h);
  ctx.moveTo(width / 2 - 4, 0); ctx.lineTo(width / 2 - 10, -h);
  ctx.stroke();

  // Striped fabric awning with scalloped hem.
  for (let i = 0; i < 7; i += 1) {
    const sx = -width / 2 - 8 + (i * (width + 16)) / 7;
    const sw = (width + 16) / 7 + 1;
    polygon(ctx, [[sx, -h - 4], [sx + sw, -h - 4], [sx + sw - 6, -h + 16], [sx - 6, -h + 16]], i % 2 ? awningA : awningB);
  }
  ctx.fillStyle = "#0B0817";
  ctx.fillRect(-width / 2 - 14, -h - 8, width + 28, 6);

  // Warm lanterns and grouped crates.
  radialGlow(ctx, width / 2 - 18, -h + 24, 38, "rgba(255,176,76,0.38)");
  ctx.fillStyle = "#FFC46B";
  ctx.beginPath();
  ctx.ellipse(width / 2 - 18, -h + 24, 7, 11, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "#0B0817";
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = "#5C3C2C";
  ctx.fillRect(-width / 2 + 10, -18, 30, 18);
  ctx.fillRect(-width / 2 + 38, -12, 24, 12);
  ctx.strokeStyle = "#0B0817";
  ctx.lineWidth = 2;
  ctx.strokeRect(-width / 2 + 10, -18, 30, 18);
  ctx.strokeRect(-width / 2 + 38, -12, 24, 12);
  ctx.restore();
}

function drawBridge(ctx, t) {
  // Far stone parapet separates the market from the fighting deck.
  ctx.fillStyle = "#2B2740";
  ctx.fillRect(0, FLOOR_Y - 32, CANVAS_WIDTH, 32);
  ctx.fillStyle = "#44364A";
  ctx.fillRect(0, FLOOR_Y - 36, CANVAS_WIDTH, 8);
  ctx.strokeStyle = "#12101F";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(0, FLOOR_Y - 28);
  ctx.lineTo(CANVAS_WIDTH, FLOOR_Y - 28);
  ctx.stroke();
  for (let x = 0; x < CANVAS_WIDTH; x += 96) {
    ctx.fillStyle = "rgba(13,11,24,0.7)";
    ctx.fillRect(x + 6, FLOOR_Y - 30, 5, 28);
    ctx.fillStyle = "rgba(255,190,116,0.16)";
    ctx.fillRect(x + 70, FLOOR_Y - 26, 18, 3);
  }

  const deck = ctx.createLinearGradient(0, FLOOR_Y, 0, CANVAS_HEIGHT);
  deck.addColorStop(0, "#4A3731");
  deck.addColorStop(0.45, "#382824");
  deck.addColorStop(1, "#1C171F");
  ctx.fillStyle = deck;
  ctx.fillRect(0, FLOOR_Y, CANVAS_WIDTH, CANVAS_HEIGHT - FLOOR_Y);

  // Perspective timber planks: all seams converge toward the far bridge center.
  const vanishX = 640;
  const vanishY = FLOOR_Y - 70;
  ctx.lineWidth = 2;
  for (let i = -14; i <= 14; i += 1) {
    ctx.strokeStyle = i % 3 === 0 ? "rgba(16,11,16,0.65)" : "rgba(20,14,18,0.42)";
    ctx.beginPath();
    ctx.moveTo(vanishX + i * 10, vanishY);
    ctx.lineTo(vanishX + i * 118, CANVAS_HEIGHT);
    ctx.stroke();
  }
  for (let row = 0; row < 8; row += 1) {
    const y = FLOOR_Y + 10 + row * row * 2.1;
    if (y > CANVAS_HEIGHT) break;
    ctx.strokeStyle = `rgba(18,12,17,${0.35 + row * 0.04})`;
    ctx.lineWidth = 2 + row * 0.35;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(CANVAS_WIDTH, y + (hash01(row) - 0.5) * 6);
    ctx.stroke();
    ctx.strokeStyle = "rgba(255,190,118,0.08)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, y + 3);
    ctx.lineTo(CANVAS_WIDTH, y + 3);
    ctx.stroke();
  }

  // Brass distance markers and inlaid rivets.
  for (let i = -3; i <= 3; i += 1) {
    const x = 640 + i * 180;
    const y = FLOOR_Y + 20 + Math.abs(i) * 11;
    ctx.fillStyle = "rgba(255,191,92,0.24)";
    ctx.fillRect(x - 2, y, 4, 24 + Math.abs(i) * 6);
    ctx.fillStyle = "rgba(255,222,156,0.45)";
    ctx.font = "700 10px 'Trebuchet MS', Arial, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(`${Math.abs(i) * 4}m`, x, y + 42 + Math.abs(i) * 6);
  }

  // Warm footlight pool keeps both silhouettes readable.
  radialGlow(ctx, 640, FLOOR_Y + 12, 470, "rgba(255,176,96,0.14)", "rgba(255,176,96,0)");
  const shimmer = 0.5 + 0.5 * Math.sin(t * 0.9);
  ctx.fillStyle = `rgba(255,213,148,${0.05 + shimmer * 0.03})`;
  ctx.fillRect(0, FLOOR_Y, CANVAS_WIDTH, 3);
}

function drawAtmosphere(ctx) {
  const vignette = ctx.createRadialGradient(640, 380, 260, 640, 380, 780);
  vignette.addColorStop(0, "rgba(0,0,0,0)");
  vignette.addColorStop(1, "rgba(3,3,14,0.58)");
  ctx.fillStyle = vignette;
  ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

  ctx.fillStyle = "rgba(255,225,170,0.025)";
  for (let i = 0; i < 26; i += 1) {
    const x = hash01(i * 5.3) * CANVAS_WIDTH;
    const y = 250 + hash01(i * 9.1) * 330;
    ctx.fillRect(x, y, 2 + hash01(i) * 2, 1);
  }
}

export function drawStage(ctx, timeMs) {
  const t = clamp(timeMs, 0, 20000) * 0.001;
  drawSky(ctx, t);
  drawHorizonCity(ctx);
  drawObservatory(ctx, 168, 556, 1.05, 1);
  drawObservatory(ctx, 1112, 556, 0.88, -1);

  drawLanternString(ctx, 20, 188, 1260, 196, 12, 34, 0.2, ["#FFB347", "#FF4D5A", "#FFD166"], t);
  drawLanternString(ctx, 86, 264, 1194, 250, 11, 26, 1.7, ["#FF5A5F", "#FFC857", "#FF7B54"], t);

  drawMarketStall(ctx, 158, 556, 196, "#7A2436", "#D99A4E", 1);
  drawMarketStall(ctx, 408, 556, 150, "#263C74", "#C85D4A", 1);
  drawMarketStall(ctx, 872, 556, 150, "#C85D4A", "#263C74", -1);
  drawMarketStall(ctx, 1122, 556, 196, "#D99A4E", "#7A2436", -1);

  drawBridge(ctx, t);
  drawAtmosphere(ctx);
}
