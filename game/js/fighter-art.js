// Expressive 310px comic-book fighter art: layered cel shapes, 4px ink, animated stances,
// original weapon silhouettes and readable faces. Combat inputs and boxes live in combat.js.

import { clamp, radialGlow } from "./art-utils.js";

const INK = "#080610";
const INK_WIDTH = 4;

function inkPoly(ctx, points, fill, width = INK_WIDTH) {
  ctx.lineJoin = "round";
  ctx.lineCap = "round";
  if (fill) {
    ctx.beginPath();
    ctx.moveTo(points[0][0], points[0][1]);
    for (let i = 1; i < points.length; i += 1) ctx.lineTo(points[i][0], points[i][1]);
    ctx.closePath();
    ctx.fillStyle = fill;
    ctx.fill();
  }
}

function inkStroke(ctx, points, fill, width = INK_WIDTH) {
  ctx.lineJoin = "round";
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(points[0][0], points[0][1]);
  for (let i = 1; i < points.length; i += 1) ctx.lineTo(points[i][0], points[i][1]);
  ctx.strokeStyle = INK;
  ctx.lineWidth = width + 4;
  ctx.stroke();
  ctx.strokeStyle = fill;
  ctx.lineWidth = width;
  ctx.stroke();
}

function inkCircle(ctx, x, y, r, fill) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.strokeStyle = INK;
  ctx.lineWidth = INK_WIDTH;
  ctx.stroke();
}

function drawReachIndicator(ctx, fighter, move, active, accent) {
  ctx.save();
  ctx.globalAlpha = active ? 0.34 : 0.16;
  ctx.fillStyle = move.reachColor || accent;
  ctx.strokeStyle = active ? accent : "rgba(255,255,255,0.4)";
  ctx.lineWidth = 3;
  ctx.setLineDash([12, 9]);
  ctx.beginPath();
  ctx.moveTo(8, -112);
  ctx.arc(0, -104, move.range * 0.86, -0.5, 0.5);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

function drawLegs(ctx, pose, colors) {
  const { crouch, walk, lean } = pose;
  const backFoot = -76 + walk * 0.6;
  const frontFoot = 86 - walk * 0.6;
  const kneeBack = -52 + walk * 0.4;
  const kneeFront = 58 - walk * 0.3;

  inkStroke(ctx, [[-14, -148 + crouch], [kneeBack, -96 + crouch], [backFoot, -14]], colors.pants, 22);
  inkStroke(ctx, [[14 + lean * 0.3, -148 + crouch], [kneeFront, -94 + crouch], [frontFoot, -12]], colors.pants, 24);

  // Knee armor and heavy laced boots.
  inkPoly(ctx, [[kneeBack - 13, -104 + crouch], [kneeBack + 13, -104 + crouch], [kneeBack + 9, -82 + crouch], [kneeBack - 10, -82 + crouch]], colors.trim);
  ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.stroke();
  inkPoly(ctx, [[kneeFront - 14, -102 + crouch], [kneeFront + 14, -102 + crouch], [kneeFront + 10, -78 + crouch], [kneeFront - 11, -78 + crouch]], colors.trim);
  ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.stroke();

  inkPoly(ctx, [[backFoot - 17, -26], [backFoot + 12, -26], [backFoot + 18, -3], [backFoot - 26, -3]], colors.boot);
  ctx.strokeStyle = INK; ctx.lineWidth = INK_WIDTH; ctx.stroke();
  inkPoly(ctx, [[frontFoot - 16, -24], [frontFoot + 15, -24], [frontFoot + 24, -3], [frontFoot - 22, -3]], colors.boot);
  ctx.strokeStyle = INK; ctx.lineWidth = INK_WIDTH; ctx.stroke();
  ctx.fillStyle = colors.trim;
  ctx.fillRect(backFoot - 19, -8, 36, 4);
  ctx.fillRect(frontFoot - 18, -8, 40, 4);
}

function drawVaneTorso(ctx, pose, colors, flash) {
  const { crouch, lean } = pose;
  const y = crouch;
  const body = flash ? "#FFFFFF" : colors.main;

  inkPoly(ctx, [[-36 + lean, -226 + y], [34 + lean, -226 + y], [46 + lean, -188 + y], [30 + lean, -142 + y], [-30 + lean, -142 + y], [-44 + lean, -186 + y]], body);
  ctx.strokeStyle = INK; ctx.lineWidth = INK_WIDTH; ctx.stroke();

  // Cel highlight and deep shadow panels.
  inkPoly(ctx, [[-30 + lean, -220 + y], [-6 + lean, -220 + y], [-14 + lean, -150 + y], [-26 + lean, -150 + y]], "rgba(255,224,196,0.34)");
  inkPoly(ctx, [[16 + lean, -216 + y], [34 + lean, -190 + y], [26 + lean, -148 + y], [8 + lean, -150 + y]], colors.shadow);

  // Gold-trimmed V collar and crossed shoulder straps.
  inkStroke(ctx, [[-28 + lean, -220 + y], [0 + lean, -188 + y], [28 + lean, -220 + y]], colors.trim, 7);
  inkStroke(ctx, [[-22 + lean, -216 + y], [18 + lean, -160 + y]], colors.trim, 4);
  ctx.fillStyle = colors.trim;
  ctx.fillRect(-31 + lean, -156 + y, 62, 9);
  ctx.fillStyle = INK;
  ctx.fillRect(-5 + lean, -157 + y, 10, 11);

  // Gold pauldron over the lead shoulder.
  inkPoly(ctx, [[20 + lean, -230 + y], [56 + lean, -224 + y], [64 + lean, -194 + y], [30 + lean, -200 + y]], colors.trim);
  ctx.strokeStyle = INK; ctx.lineWidth = INK_WIDTH; ctx.stroke();
  inkPoly(ctx, [[27 + lean, -224 + y], [50 + lean, -220 + y], [52 + lean, -208 + y], [31 + lean, -211 + y]], "rgba(255,248,214,0.7)");
}

function drawKoraTorso(ctx, pose, colors, flash) {
  const { crouch, lean } = pose;
  const y = crouch;
  const body = flash ? "#FFFFFF" : colors.main;

  inkPoly(ctx, [[-48 + lean, -232 + y], [46 + lean, -232 + y], [58 + lean, -190 + y], [34 + lean, -142 + y], [-34 + lean, -142 + y], [-58 + lean, -190 + y]], body);
  ctx.strokeStyle = INK; ctx.lineWidth = INK_WIDTH; ctx.stroke();
  inkPoly(ctx, [[-42 + lean, -224 + y], [-8 + lean, -224 + y], [-12 + lean, -152 + y], [-30 + lean, -152 + y]], "rgba(174,232,255,0.26)");
  inkPoly(ctx, [[18 + lean, -220 + y], [42 + lean, -192 + y], [28 + lean, -150 + y], [6 + lean, -152 + y]], colors.shadow);

  // Heavy shoulder plates with gold chevrons.
  for (const side of [-1, 1]) {
    const sx = side * 44 + lean;
    inkPoly(ctx, [[sx - 24, -236 + y], [sx + 24, -236 + y], [sx + 30, -198 + y], [sx - 26, -198 + y]], colors.trim);
    ctx.strokeStyle = INK; ctx.lineWidth = INK_WIDTH; ctx.stroke();
    inkPoly(ctx, [[sx - 14, -228 + y], [sx, -216 + y], [sx + 14, -228 + y], [sx + 10, -210 + y], [sx, -202 + y], [sx - 10, -210 + y]], colors.main);
  }

  // Armored belt and oversized buckle.
  ctx.fillStyle = INK;
  ctx.fillRect(-36 + lean, -156 + y, 72, 18);
  ctx.fillStyle = colors.trim;
  ctx.fillRect(-33 + lean, -153 + y, 66, 12);
  ctx.fillStyle = colors.shadow;
  ctx.fillRect(-11 + lean, -155 + y, 22, 16);
  ctx.strokeStyle = "#0A0814"; ctx.lineWidth = 3; ctx.strokeRect(-11 + lean, -155 + y, 22, 16);

  // Chest insignia.
  inkPoly(ctx, [[lean, -210 + y], [14 + lean, -188 + y], [lean, -168 + y], [-14 + lean, -188 + y]], "rgba(129,232,255,0.82)");
  ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.stroke();
}

function drawFace(ctx, fighter, pose, colors, flash) {
  const { crouch, lean } = pose;
  const cx = lean;
  const cy = -268 + crouch;
  const skin = flash ? "#FFFFFF" : (fighter.id === "vane" ? "#EFC09C" : "#D8A47F");

  inkPoly(ctx, [
    [cx - 23, cy - 15], [cx - 19, cy - 36], [cx + 14, cy - 37], [cx + 27, cy - 22],
    [cx + 24, cy + 5], [cx + 9, cy + 24], [cx - 12, cy + 21], [cx - 25, cy + 2],
  ], skin);
  ctx.strokeStyle = INK; ctx.lineWidth = INK_WIDTH; ctx.stroke();

  // Ear, jaw shade and cheek planes.
  inkCircle(ctx, cx - 22, cy + 1, 7, skin);
  inkPoly(ctx, [[cx + 12, cy - 34], [cx + 26, cy - 20], [cx + 21, cy + 8], [cx + 8, cy + 20]], "rgba(120,60,52,0.22)");
  inkPoly(ctx, [[cx - 19, cy - 33], [cx - 2, cy - 35], [cx - 7, cy - 12], [cx - 20, cy - 8]], "rgba(255,244,220,0.28)");

  // Hair / brow mass.
  const hair = fighter.id === "vane" ? "#321522" : "#101A38";
  inkPoly(ctx, [[cx - 25, cy - 22], [cx - 20, cy - 42], [cx + 16, cy - 43], [cx + 29, cy - 27], [cx + 14, cy - 32], [cx - 5, cy - 26]], hair);
  ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.stroke();

  // Two expressive eyes and a fierce slanting brow.
  ctx.fillStyle = "#FFFFFF";
  ctx.beginPath(); ctx.ellipse(cx - 6, cy - 7, 6, 4.5, -0.1, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(cx + 14, cy - 9, 7, 5, -0.12, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.stroke();
  ctx.fillStyle = fighter.id === "vane" ? "#7A171F" : "#0A6E8C";
  ctx.beginPath(); ctx.arc(cx - 4, cy - 7, 2.6, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(cx + 17, cy - 9, 3, 0, Math.PI * 2); ctx.fill();
  inkStroke(ctx, [[cx - 14, cy - 17], [cx - 1, cy - 13]], INK, 6);
  inkStroke(ctx, [[cx + 6, cy - 19], [cx + 22, cy - 23]], INK, 7);

  // Nose, mouth and a small original battle mark.
  inkStroke(ctx, [[cx + 15, cy - 6], [cx + 19, cy + 3], [cx + 11, cy + 4]], INK, 2.5);
  inkStroke(ctx, [[cx + 4, cy + 14], [cx + 17, cy + 14]], INK, 3);
  ctx.fillStyle = fighter.id === "vane" ? "#B22C38" : "#12647D";
  ctx.fillRect(cx - 15, cy + 7, 6, 2);

  if (fighter.id === "vane") {
    // White headband with trailing ribbon tails.
    inkStroke(ctx, [[cx - 25, cy - 24], [cx + 22, cy - 29]], "#FFFFFF", 9);
    inkStroke(ctx, [[cx - 20, cy - 22], [cx - 46 + Math.sin(pose.t * 6) * 5, cy - 34]], "#FFFFFF", 6);
    inkStroke(ctx, [[cx - 20, cy - 19], [cx - 40 + Math.sin(pose.t * 6 + 1) * 6, cy - 13]], "#FFFFFF", 5);
  } else {
    // Cobalt sentinel brow plate and temple studs.
    inkPoly(ctx, [[cx - 25, cy - 33], [cx + 22, cy - 38], [cx + 27, cy - 28], [cx - 22, cy - 24]], colors.main);
    ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.stroke();
    inkCircle(ctx, cx - 18, cy + 7, 3, colors.trim);
  }
}

function drawVaneArms(ctx, fighter, pose, colors, flash) {
  const { crouch, lean, attacking, active, move } = pose;
  const y = crouch;
  const shoulderBack = [-30 + lean, -218 + y];
  const shoulderFront = [34 + lean, -216 + y];

  // Back arm.
  inkStroke(ctx, [shoulderBack, [-56 + lean, -174 + y], [-34 + lean, -148 + y]], flash ? "#FFFFFF" : colors.main, 17);
  // Flowing scarf ribbon sits behind the front arm.
  const flap = Math.sin(pose.t * 4.6) * 12;
  inkPoly(ctx, [[-22 + lean, -238 + y], [-84 + lean + flap, -258 + y], [-132 + lean + flap, -230 + y], [-112 + lean, -222 + y], [-66 + lean, -226 + y], [-18 + lean, -222 + y]], colors.main);
  ctx.strokeStyle = INK; ctx.lineWidth = INK_WIDTH; ctx.stroke();
  inkPoly(ctx, [[-30 + lean, -226 + y], [-92 + lean - flap, -216 + y], [-136 + lean - flap, -185 + y], [-102 + lean, -196 + y], [-54 + lean, -208 + y]], colors.shadow);
  ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.stroke();

  let handX = 78 + lean;
  let handY = -170 + y;
  let bladeAngle = -0.42;
  if (attacking && move.key === "light") { handX = active ? 116 : 90; handY = -174 + y; bladeAngle = active ? -0.02 : -0.28; }
  if (attacking && move.key === "heavy") { handX = active ? 118 : 78; handY = active ? -132 + y : -184 + y; bladeAngle = active ? 0.52 : -0.62; }
  if (attacking && move.key === "special") { handX = active ? 146 : 92; handY = -162 + y; bladeAngle = active ? 0.02 : -0.2; }

  inkStroke(ctx, [shoulderFront, [52 + lean, -180 + y], [handX, handY]], flash ? "#FFFFFF" : colors.main, 18);
  inkCircle(ctx, handX, handY, 11, colors.trim);

  ctx.save();
  ctx.translate(handX, handY);
  ctx.rotate(bladeAngle);

  // Crimson-and-gold energy glaive.
  inkStroke(ctx, [[-72, 12], [104, -4]], "#5B1A24", 9);
  ctx.strokeStyle = colors.trim; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(-68, 9); ctx.lineTo(104, -7); ctx.stroke();
  inkPoly(ctx, [[100, -18], [160, -38], [146, -4], [164, 28], [100, 12], [116, -3]], flash ? "#FFFFFF" : "#FFD97A");
  ctx.strokeStyle = INK; ctx.lineWidth = INK_WIDTH; ctx.stroke();
  inkPoly(ctx, [[108, -12], [148, -28], [137, -4], [150, 18], [108, 7]], "#FFF3C4");
  ctx.strokeStyle = "#E63946"; ctx.lineWidth = 3; ctx.stroke();
  radialGlow(ctx, 138, -2, 42, "rgba(255,183,3,0.38)");
  ctx.restore();

  if (attacking && active && move.key !== "light") {
    ctx.save();
    ctx.globalAlpha = 0.75;
    ctx.strokeStyle = "rgba(255,190,58,0.75)";
    ctx.lineWidth = 14;
    ctx.beginPath();
    ctx.arc(handX - 12, handY + 6, 118, -0.95, 0.38);
    ctx.stroke();
    ctx.strokeStyle = "#FFF3C4";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(handX - 12, handY + 6, 118, -0.86, 0.3);
    ctx.stroke();
    ctx.restore();
  }
}

function drawKoraArms(ctx, fighter, pose, colors, flash) {
  const { crouch, lean, attacking, active, move } = pose;
  const y = crouch;
  const shoulderBack = [-48 + lean, -224 + y];
  const shoulderFront = [44 + lean, -222 + y];

  let backHand = [-58 + lean, -162 + y];
  let frontHand = [78 + lean, -164 + y];
  if (attacking && move.key === "light") frontHand = [active ? 118 + lean : 88 + lean, -168 + y];
  if (attacking && move.key === "heavy") frontHand = [active ? 70 + lean : 54 + lean, active ? -268 + y : -198 + y];
  if (attacking && move.key === "special") frontHand = [active ? 92 + lean : 68 + lean, active ? -132 + y : -164 + y];

  inkStroke(ctx, [shoulderBack, [-74 + lean, -180 + y], backHand], flash ? "#FFFFFF" : colors.main, 24);
  inkStroke(ctx, [shoulderFront, [76 + lean, -184 + y], frontHand], flash ? "#FFFFFF" : colors.main, 26);

  drawGauntlet(ctx, backHand[0], backHand[1], colors, 0.82);
  drawGauntlet(ctx, frontHand[0], frontHand[1], colors, 1);

  if (attacking && active && move.key === "special") {
    ctx.save();
    ctx.globalAlpha = 0.82;
    ctx.strokeStyle = "rgba(74,218,255,0.85)";
    ctx.lineWidth = 12;
    ctx.beginPath();
    ctx.arc(frontHand[0] - 10, frontHand[1], 60, -0.8, 0.8);
    ctx.stroke();
    ctx.strokeStyle = "#E0FBFC";
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.restore();
  }
}

function drawGauntlet(ctx, x, y, colors, scale) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  const glow = ctx.createRadialGradient(6, 0, 2, 6, 0, 46);
  glow.addColorStop(0, "rgba(104,238,255,0.62)");
  glow.addColorStop(1, "rgba(104,238,255,0)");
  ctx.fillStyle = glow;
  ctx.fillRect(-44, -44, 96, 88);

  ctx.fillStyle = "#0B6684";
  ctx.fillRect(-26, -24, 48, 8);
  ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.strokeRect(-26, -24, 48, 8);
  ctx.fillStyle = "#0B6684";
  ctx.fillRect(-26, 14, 48, 8);
  ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.strokeRect(-26, 14, 48, 8);

  ctx.beginPath();
  ctx.moveTo(-28, -20); ctx.lineTo(24, -26); ctx.lineTo(38, -10);
  ctx.lineTo(38, 12); ctx.lineTo(22, 26); ctx.lineTo(-28, 20);
  ctx.closePath();
  ctx.fillStyle = colors.main;
  ctx.fill();
  ctx.strokeStyle = INK; ctx.lineWidth = INK_WIDTH; ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(-18, -14); ctx.lineTo(22, -18); ctx.lineTo(30, -6); ctx.lineTo(26, 10); ctx.lineTo(-18, 12);
  ctx.closePath();
  ctx.fillStyle = "rgba(141,235,255,0.92)";
  ctx.fill();
  ctx.strokeStyle = colors.trim; ctx.lineWidth = 3; ctx.stroke();

  for (let i = 0; i < 3; i += 1) {
    ctx.fillStyle = "#E0FBFC";
    ctx.fillRect(22 + i * 4, -14 + i * 9, 10, 4);
  }
  ctx.restore();
}

export function drawFighter(ctx, fighter, other, state) {
  const time = state.time || 0;
  const t = time * 0.001;
  const move = fighter.move;
  const attacking = fighter.action === "attack" && !!move;
  const active = attacking && fighter.moveFrame >= move.startup && fighter.moveFrame < move.startup + move.active;
  const blocking = fighter.action === "block" || fighter.blockstun > 0;
  const crouch = blocking && fighter.onGround ? 18 : 0;
  const walk = fighter.action === "walk" ? Math.sin(t * 12 + (fighter.id === "vane" ? 0 : 1.4)) * 11 : 0;
  const bob = fighter.action === "idle" ? Math.sin(t * 2.3 + (fighter.id === "vane" ? 0 : 2)) * 2.5 : 0;
  const lean = attacking ? (active ? 16 : 7) : (fighter.action === "hitstun" ? -14 : 0);
  const flash = fighter.hitstun > 0 && Math.floor(fighter.hitstun / 3) % 2 === 0;
  const hitShake = fighter.hitstun > 0 ? Math.sin(time * 0.09) * 2.4 : 0;

  const pose = { crouch: crouch + bob, walk, lean, t, attacking, active, move };
  const colors = fighter.id === "vane"
    ? { main: "#C8293A", shadow: "#771420", trim: "#F1B63C", boot: "#6D1D26", pants: "#8C1D2B" }
    : { main: "#09638B", shadow: "#073E5B", trim: "#E0B64A", boot: "#123452", pants: "#104F70" };

  ctx.save();
  ctx.translate(fighter.x + hitShake * fighter.facing, fighter.y);
  ctx.scale(fighter.facing, 1);

  // Contact shadow beneath the wide stance.
  ctx.fillStyle = "rgba(6,4,12,0.5)";
  ctx.beginPath();
  ctx.ellipse(0, 5, 96, 16, 0, 0, Math.PI * 2);
  ctx.fill();

  if (state.showRanges && attacking) drawReachIndicator(ctx, fighter, move, active, fighter.accent);

  drawLegs(ctx, pose, colors);
  if (fighter.id === "vane") {
    drawVaneTorso(ctx, pose, colors, flash);
    drawVaneArms(ctx, fighter, pose, colors, flash);
  } else {
    drawKoraTorso(ctx, pose, colors, flash);
    drawKoraArms(ctx, fighter, pose, colors, flash);
  }
  drawFace(ctx, fighter, pose, colors, flash);

  if (blocking) drawBlockShield(ctx, pose, fighter);

  ctx.restore();
}

function drawBlockShield(ctx, pose, fighter) {
  const ratio = clamp(fighter.guard / fighter.guardMax, 0, 1);
  const cx = 92 + pose.lean;
  const cy = -152 + pose.crouch;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.globalAlpha = 0.86;
  ctx.beginPath();
  for (let i = 0; i < 6; i += 1) {
    const a = Math.PI / 6 + (i * Math.PI) / 3;
    const px = Math.cos(a) * 62;
    const py = Math.sin(a) * 78;
    if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fillStyle = `rgba(88,210,255,${0.1 + ratio * 0.18})`;
  ctx.fill();
  ctx.strokeStyle = "#9CEEFF";
  ctx.lineWidth = 5;
  ctx.stroke();
  ctx.strokeStyle = fighter.accent;
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.restore();
}
