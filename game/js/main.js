// Main game loop and state machine for SOLARIS DUEL: CHRONO CLASH.
// Fixed-timestep simulation at 60 FPS with deterministic demo hooks for screenshots.

import { FIGHTERS, cloneFighter, resetForRound, ROUND_TIME_SECONDS, ROUNDS_TO_WIN, CANVAS_WIDTH, FLOOR_Y } from "./fighters.js";
import { createInputManager, createEmptyInput } from "./input.js";
import { createAIController } from "./ai.js";
import { beginAttack, updateFighterPhysics, resolveCombat, updateFacing, boxesOverlap } from "./combat.js";
import { getMoveHitbox } from "./fighters.js";
import { createRenderer } from "./renderer.js";
import { createAudio } from "./audio.js";

const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
void ctx;
const input = createInputManager(canvas);
const ai = createAIController();
const renderer = createRenderer(canvas);
const audio = createAudio();

const state = {
  state: "title", // title, fight, round_over, match_over, pause
  mode: "2p",
  fighters: [],
  timer: ROUND_TIME_SECONDS,
  round: 1,
  roundOver: false,
  matchOver: false,
  roundWinner: null,
  matchWinner: null,
  roundKo: false,
  effects: [],
  callouts: [],
  projectiles: [],
  shake: 0,
  slowMo: 0,
  time: 0,
  roundEndTimer: 0,
  showRanges: true,
  introTimer: 0,
};

function makeFighters() {
  const p1 = cloneFighter(FIGHTERS.vane, 360);
  const p2 = cloneFighter(FIGHTERS.kora, 920);
  p1.displayHealth = p1.health;
  p2.displayHealth = p2.health;
  state.fighters = [p1, p2];
}

makeFighters();

function resetMatch() {
  makeFighters();
  state.timer = ROUND_TIME_SECONDS;
  state.round = 1;
  state.roundOver = false;
  state.matchOver = false;
  state.roundWinner = null;
  state.matchWinner = null;
  state.roundKo = false;
  state.effects = [];
  state.callouts = [];
  state.projectiles = [];
  state.shake = 0;
  state.slowMo = 0;
  state.roundEndTimer = 0;
  state.introTimer = 40;
  ai.reset();
}

function resetRound() {
  const [p1, p2] = state.fighters;
  resetForRound(p1, 360);
  resetForRound(p2, 920);
  p1.displayHealth = p1.health;
  p2.displayHealth = p2.health;
  state.timer = ROUND_TIME_SECONDS;
  state.roundOver = false;
  state.roundKo = false;
  state.roundWinner = null;
  state.effects = [];
  state.callouts = [];
  state.projectiles = [];
  state.shake = 0;
  state.slowMo = 0;
  state.roundEndTimer = 0;
  state.introTimer = 50;
}

function setMode(mode) {
  state.mode = mode;
  document.querySelectorAll(".mode-btn").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.mode === mode);
  });
}

document.querySelectorAll(".mode-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    audio.unlock();
    setMode(btn.dataset.mode);
  });
});

function startFight() {
  resetMatch();
  state.state = "fight";
  audio.unlock();
  audio.round();
}

function endRound(winner, ko = false) {
  if (state.roundOver) return;
  state.roundOver = true;
  state.roundKo = ko;
  state.roundWinner = winner;
  winner.roundWins += 1;
  state.roundEndTimer = 170;
  if (ko) audio.ko(); else audio.round();
  if (winner.roundWins >= ROUNDS_TO_WIN) {
    state.matchOver = true;
    state.matchWinner = winner;
    state.state = "match_over";
  } else {
    state.state = "round_over";
  }
}

function checkRoundEnd() {
  const [p1, p2] = state.fighters;
  if (state.roundOver || state.matchOver) return;
  if (p1.health <= 0 || p2.health <= 0) {
    if (p1.health <= 0 && p2.health <= 0) endRound(p1.health >= p2.health ? p1 : p2, true);
    else endRound(p1.health > 0 ? p1 : p2, true);
    return;
  }
  if (state.timer <= 0) {
    if (p1.health === p2.health) endRound(p1, false);
    else endRound(p1.health > p2.health ? p1 : p2, false);
  }
}

function handleGlobalInputs() {
  if (input.pressed.has("Enter")) {
    audio.unlock();
    if (state.state === "title" || state.state === "match_over") startFight();
    else if (state.state === "round_over" && state.matchOver) startFight();
  }
  if (input.pressed.has("KeyP") && (state.state === "fight" || state.state === "pause")) {
    state.state = state.state === "pause" ? "fight" : "pause";
  }
  if (input.pressed.has("KeyM")) {
    setMode(state.mode === "2p" ? "cpu" : "2p");
  }
}

function addProjectile(owner) {
  state.projectiles.push({
    ownerId: owner.id,
    x: owner.x + owner.facing * 60,
    y: owner.y - 52,
    dir: owner.facing,
    speed: 11 * owner.facing,
    life: 70,
    damage: owner.moves.special.damage,
    hitstun: owner.moves.special.hitstun,
    blockstun: owner.moves.special.blockstun,
    knockback: owner.moves.special.knockback,
    hitstop: owner.moves.special.hitstop,
  });
  state.effects.push({ type: "wave", x: owner.x + owner.facing * 60, y: owner.y - 52, dir: owner.facing, life: 22, maxLife: 22, color: owner.accent });
  audio.special(owner.id);
}

function updateProjectiles() {
  for (let i = state.projectiles.length - 1; i >= 0; i -= 1) {
    const p = state.projectiles[i];
    p.x += p.speed;
    p.life -= 1;
    let hit = false;
    for (const target of state.fighters) {
      if (target.id === p.ownerId) continue;
      const hurt = { x: target.x - 38, y: target.y - target.height, w: 76, h: target.height };
      const box = { x: p.x - 24, y: p.y - 20, w: 48, h: 40 };
      if (boxesOverlap(box, hurt) && target.hitstun <= 0) {
        const owner = state.fighters.find((f) => f.id === p.ownerId);
        const defenderInput = target.id === state.fighters[1].id ? lastInputs[1] : lastInputs[0];
        const blocked = (defenderInput.block || (defenderInput.left && target.x < owner.x) || (defenderInput.right && target.x > owner.x)) && target.action !== "attack";
        if (blocked) {
          target.blockstun = p.blockstun;
          target.action = "block";
          target.guard = Math.max(0, target.guard - p.damage * 0.3);
          target.stats.blocks += 1;
          state.callouts.push({ text: "BLOCKED", x: target.x, y: target.y - 210, color: "#E0FBFC", life: 30, maxLife: 30, vy: -0.35 });
          audio.block();
        } else {
          target.health = Math.max(0, target.health - p.damage);
          target.hitstun = p.hitstun;
          target.action = "hitstun";
          target.vx = p.dir * p.knockback;
          target.comboCount = (target.comboTimer > 0 ? target.comboCount : 0) + 1;
          target.comboTimer = 70;
          state.callouts.push({ text: `${target.comboCount} HIT COMBO!`, x: target.x, y: 160, color: owner.color, life: 34, maxLife: 34, vy: -0.35 });
          state.effects.push({ type: "hit", x: target.x, y: target.y - 120, dir: p.dir, life: 18, maxLife: 18, color: owner.accent });
          state.shake = Math.max(state.shake, 8);
          owner.stats.damageDealt += p.damage;
          owner.stats.hitsLanded += 1;
          owner.stats.specialsLanded += 1;
          audio.special(owner.id);
        }
        hit = true;
        break;
      }
    }
    if (hit || p.life <= 0 || p.x < -60 || p.x > CANVAS_WIDTH + 60) state.projectiles.splice(i, 1);
  }
}

let lastInputs = [createEmptyInput(), createEmptyInput()];

function applyInputs(fighter, inputState, opponent) {
  if (state.roundOver || state.matchOver || state.state !== "fight") return;
  if (fighter.hitstun > 0 || fighter.blockstun > 0 || fighter.action === "ko") return;

  const canMove = fighter.action !== "attack";
  if (canMove) {
    let moveX = 0;
    if (inputState.left) moveX -= 1;
    if (inputState.right) moveX += 1;
    if (moveX !== 0) {
      const speed = fighter.speed * (inputState.block ? 0.45 : 1);
      fighter.x += moveX * speed;
      if (!inputState.block) fighter.action = moveX !== 0 ? "walk" : "idle";
    } else if (fighter.onGround && fighter.action !== "attack") {
      fighter.action = inputState.block ? "block" : "idle";
    }
    if (inputState.jumpQueued && fighter.onGround && !inputState.block) {
      fighter.vy = -fighter.jumpPower;
      fighter.onGround = false;
      fighter.action = "jump";
    }
  }

  // Attacks
  if (inputState.light) beginAttack(fighter, "light");
  else if (inputState.heavy) beginAttack(fighter, "heavy");
  else if (inputState.special) {
    const started = beginAttack(fighter, "special");
    if (started && fighter.moves.special.projectile) {
      fighter.pendingProjectile = true;
    }
  }
}

function spawnPendingProjectiles() {
  for (const f of state.fighters) {
    if (f.pendingProjectile && f.move && f.moveFrame === f.move.startup) {
      addProjectile(f);
      f.pendingProjectile = false;
    }
    if (f.action !== "attack") f.pendingProjectile = false;
  }
}

function updateEffects() {
  for (let i = state.effects.length - 1; i >= 0; i -= 1) {
    state.effects[i].life -= 1;
    if (state.effects[i].life <= 0) state.effects.splice(i, 1);
  }
  for (let i = state.callouts.length - 1; i >= 0; i -= 1) {
    const c = state.callouts[i];
    c.life -= 1;
    c.y += c.vy;
    if (c.life <= 0) state.callouts.splice(i, 1);
  }
  if (state.shake > 0) state.shake *= 0.86;
  if (state.shake < 0.5) state.shake = 0;
  for (const f of state.fighters) {
    const target = f.health;
    f.displayHealth += (target - f.displayHealth) * 0.08;
    if (Math.abs(target - f.displayHealth) < 0.2) f.displayHealth = target;
  }
}

function simStep() {
  handleGlobalInputs();
  const [p1, p2] = state.fighters;

  if (state.state === "fight") {
    if (state.introTimer > 0) state.introTimer -= 1;
    if (!state.roundOver && state.introTimer <= 0) state.timer = Math.max(0, state.timer - 1 / 60);

    lastInputs[0] = input.readPlayer(0, p1, p2);
    lastInputs[1] = state.mode === "cpu" ? ai.update(p2, p1) : input.readPlayer(1, p2, p1);

    if (state.introTimer <= 0) {
      applyInputs(p1, lastInputs[0], p2);
      applyInputs(p2, lastInputs[1], p1);
      updateFacing(p1, p2);
      spawnPendingProjectiles();
      updateFighterPhysics(p1);
      updateFighterPhysics(p2);
      resolveCombat(state, lastInputs);
      updateProjectiles();
      checkRoundEnd();
    }
  } else if (state.state === "round_over") {
    updateFighterPhysics(p1);
    updateFighterPhysics(p2);
    updateProjectiles();
    state.roundEndTimer -= 1;
    if (state.roundEndTimer <= 0 && !state.matchOver) {
      state.round += 1;
      resetRound();
      state.state = "fight";
      audio.round();
    }
  } else if (state.state === "match_over") {
    updateFighterPhysics(p1);
    updateFighterPhysics(p2);
    updateProjectiles();
  }

  updateEffects();
  input.endFrame();
}

function render() {
  const shakeX = state.shake ? (Math.random() - 0.5) * state.shake : 0;
  const shakeY = state.shake ? (Math.random() - 0.5) * state.shake : 0;
  canvas.style.transform = shakeX || shakeY ? `translate(${shakeX}px, ${shakeY}px)` : "";
  renderer.render(state);
}

// Fixed timestep loop
const STEP = 1000 / 60;
let last = performance.now();
let acc = 0;
let shotMode = false;

function frame(now) {
  if (shotMode) { render(); requestAnimationFrame(frame); return; }
  const delta = Math.min(100, now - last);
  last = now;
  acc += delta;
  let steps = 0;
  while (acc >= STEP && steps < 5) {
    simStep();
    state.time += STEP;
    acc -= STEP;
    steps += 1;
  }
  render();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// Deterministic demo hook for screenshots / automated testing.
window.render_game_to_text = function renderGameToText() {
  const [p1, p2] = state.fighters;
  const payload = {
    coordinateSystem: "origin top-left, x right, y down, units pixels",
    state: state.state,
    mode: state.mode,
    round: state.round,
    timer: Math.ceil(state.timer),
    roundWinner: state.roundWinner ? state.roundWinner.name : null,
    matchWinner: state.matchWinner ? state.matchWinner.name : null,
    fighters: state.fighters.map((f) => ({
      name: f.name,
      x: Math.round(f.x),
      y: Math.round(f.y),
      health: Math.round(f.health),
      guard: Math.round(f.guard),
      action: f.action,
      facing: f.facing,
      move: f.move ? f.move.key : null,
      moveFrame: f.moveFrame,
      roundWins: f.roundWins,
      combo: f.comboCount,
    })),
    projectiles: state.projectiles.map((p) => ({ x: Math.round(p.x), y: Math.round(p.y), owner: p.ownerId })),
    callouts: state.callouts.map((c) => c.text),
  };
  return JSON.stringify(payload);
};

window.advanceTime = function advanceTime(ms) {
  const steps = Math.max(1, Math.round(ms / STEP));
  for (let i = 0; i < steps; i += 1) {
    simStep();
    state.time += STEP;
  }
  render();
};

function scriptedDemo() {
  const scriptP1 = (self, opp) => {
    const i = createEmptyInput();
    const t = state.time;
    const dist = Math.abs(self.x - opp.x);
    if (state.state !== "fight") return i;
    if (t < 1200) { if (dist > 150) i.right = true; return i; }
    if (t < 1700) { if (dist > 110) i.right = true; i.light = t > 1500; return i; }
    if (t < 2200) { i.left = dist < 170; i.heavy = t > 2000; return i; }
    if (t < 3200) { if (dist > 140) i.right = true; i.block = opp.action === "attack" && dist < 140; return i; }
    if (t < 4200) { if (dist > 120) i.right = true; i.special = t > 3900; return i; }
    if (t < 5200) { i.left = dist < 180; if (opp.action === "attack") i.block = true; return i; }
    if (dist > 100) i.right = true;
    if (dist < 110 && Math.floor(t / 500) % 2 === 0) i.light = true;
    if (dist > 130 && dist < 190 && Math.floor(t / 700) % 2 === 1) i.heavy = true;
    return i;
  };
  const scriptP2 = (self, opp) => {
    const i = createEmptyInput();
    const t = state.time;
    const dist = Math.abs(self.x - opp.x);
    if (state.state !== "fight") return i;
    if (t < 1300) { if (dist > 160) i.left = true; return i; }
    if (t < 1900) { if (dist > 130) i.left = true; i.block = true; return i; }
    if (t < 2500) { if (dist > 110) i.left = true; i.light = t > 2300; return i; }
    if (t < 3400) { if (dist > 170) i.left = true; i.special = t > 3150; return i; }
    if (t < 4200) { if (opp.move && opp.move.key === "special" && dist < 180) { i.up = self.onGround; i.jumpQueued = self.onGround; i.right = true; } else { i.block = dist < 140; } return i; }
    if (t < 5200) { if (dist > 120) i.left = true; i.heavy = t > 4900; return i; }
    if (opp.action === "attack" && dist < 150) { i.block = true; i.left = true; }
    else if (dist > 130) i.left = true;
    else if (Math.floor(t / 800) % 2 === 0) i.light = true;
    return i;
  };
  input.setScripted(0, scriptP1);
  input.setScripted(1, scriptP2);
}

function stageShot(name) {
  input.clearScripted();
  setMode("2p");
  resetMatch();
  state.state = "fight";
  state.showRanges = true;
  const [p1, p2] = state.fighters;
  const stepN = (n) => { for (let i = 0; i < n; i += 1) simStep(); };

  if (name === "cover") {
    state.timer = 72;
    p1.x = 520; p2.x = 690; p1.facing = 1; p2.facing = -1;
    p1.health = 78; p2.health = 64;
    p1.displayHealth = 78; p2.displayHealth = 64;
    // Script a clash: Vane heavy sweep hits Kora during recovery for counter.
    stepN(10);
    beginAttack(p2, "heavy"); // Kora whiffs/recovery setup
    stepN(18); // Kora in recovery
    beginAttack(p1, "heavy");
    stepN(12); // active hit
    p2.comboCount = 3; p2.comboTimer = 60;
    state.callouts.push({ text: "COUNTER!", x: 610, y: 300, color: "#FFB703", life: 40, maxLife: 40, vy: -0.2 });
    state.callouts.push({ text: "3 HIT COMBO!", x: 640, y: 160, color: "#E63946", life: 50, maxLife: 50, vy: -0.2 });
    state.effects.push({ type: "hit", x: 640, y: 470, dir: 1, life: 16, maxLife: 16, color: "#FFB703" });
    state.effects.push({ type: "spark", x: 650, y: 460, dir: 1, life: 18, maxLife: 18, color: "#FFFFFF" });
    p1.hitstop = 7; p2.hitstop = 6;
  } else if (name === "ranges") {
    state.timer = 64;
    state.showRanges = true;
    p1.x = 430; p2.x = 760; p1.facing = 1; p2.facing = -1;
    p1.health = 86; p2.health = 92;
    p1.displayHealth = 86; p2.displayHealth = 92;
    beginAttack(p1, "heavy");
    stepN(12); // active sweep
    p2.action = "block"; p2.blockstun = 12; p2.guard = 62;
    state.callouts.push({ text: "BLOCKED", x: 760, y: 360, color: "#E0FBFC", life: 40, maxLife: 40, vy: -0.2 });
    state.effects.push({ type: "block", x: 740, y: 450, dir: -1, life: 20, maxLife: 20, color: "#00B4D8" });
  } else if (name === "special") {
    state.timer = 53;
    p1.x = 470; p2.x = 820; p1.facing = 1; p2.facing = -1;
    p1.health = 72; p2.health = 68;
    p1.displayHealth = 72; p2.displayHealth = 68;
    // Kora seismic wave projectile mid-air, Vane dash thrust lunging.
    beginAttack(p2, "special");
    stepN(16); // spawn projectile
    beginAttack(p1, "special");
    stepN(8);
    state.callouts.push({ text: "COUNTER!", x: 650, y: 300, color: "#00B4D8", life: 35, maxLife: 35, vy: -0.2 });
  } else if (name === "winner") {
    state.timer = 0;
    p1.x = 560; p2.x = 760; p1.facing = 1; p2.facing = -1;
    p1.health = 34; p2.health = 0;
    p1.displayHealth = 34; p2.displayHealth = 0;
    p1.roundWins = 1; p2.roundWins = 0;
    p1.stats.hitsLanded = 9; p1.stats.counters = 2; p1.stats.damageDealt = 74;
    endRound(p1, true);
    state.state = "match_over";
    state.matchWinner = p1;
    state.round = 1;
  } else {
    return false;
  }
  render();
  return true;
}

const params = new URLSearchParams(location.search);
const shot = params.get("shot");
if (shot) {
  stageShot(shot);
  shotMode = true;
  render();
  requestAnimationFrame(() => { render(); window.__shotReady = true; });
} else if (params.get("demo") === "1") {
  setMode("2p");
  startFight();
  scriptedDemo();
}
if (params.get("mode") === "cpu" && !shot) setMode("cpu");

// Expose for debug/screenshot tooling.
window.__solaris = { state, startFight, resetMatch, setMode, scriptedDemo, addProjectile, stageShot };
