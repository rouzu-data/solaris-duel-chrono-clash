// Combat resolution: hitboxes, blocking, combos, hitstop, knockback, and round flow.

import { FLOOR_Y, CANVAS_WIDTH, getHurtbox, getMoveHitbox } from "./fighters.js";

export function boxesOverlap(a, b) {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

export function clampFighterToArena(fighter) {
  const half = fighter.width / 2;
  fighter.x = Math.max(half + 20, Math.min(CANVAS_WIDTH - half - 20, fighter.x));
  if (fighter.y >= FLOOR_Y) {
    fighter.y = FLOOR_Y;
    fighter.vy = 0;
    fighter.onGround = true;
  }
}

export function updateFacing(p1, p2) {
  if (p1.hitstun > 0 || p1.blockstun > 0 || p2.hitstun > 0 || p2.blockstun > 0) return;
  if (p1.action === "attack" || p2.action === "attack") return;
  if (p1.x < p2.x) {
    p1.facing = 1;
    p2.facing = -1;
  } else if (p1.x > p2.x) {
    p1.facing = -1;
    p2.facing = 1;
  }
}

export function isBlocking(attacker, defender, input) {
  if (defender.hitstun > 0 || defender.blockstun > 0) return false;
  if (defender.action === "attack") return false;
  const away = defender.x < attacker.x ? -1 : 1;
  const holdingBack = input.left && away === -1 || input.right && away === 1;
  return input.block || holdingBack;
}

export function beginAttack(fighter, moveKey) {
  if (fighter.hitstun > 0 || fighter.blockstun > 0 || fighter.action === "ko") return false;
  if (fighter.action === "attack") return false;
  const move = fighter.moves[moveKey];
  if (!move) return false;
  fighter.action = "attack";
  fighter.move = { ...move };
  fighter.moveFrame = 0;
  fighter.moveHasHit = false;
  return true;
}

export function updateFighterPhysics(fighter) {
  if (fighter.hitstop > 0) {
    fighter.hitstop -= 1;
    return;
  }

  if (fighter.hitstun > 0) fighter.hitstun -= 1;
  if (fighter.blockstun > 0) fighter.blockstun -= 1;
  if (fighter.invulnerable > 0) fighter.invulnerable -= 1;
  if (fighter.comboTimer > 0) {
    fighter.comboTimer -= 1;
    if (fighter.comboTimer === 0) fighter.comboCount = 0;
  }

  if (fighter.action !== "ko") {
    fighter.vy += 0.92;
    fighter.y += fighter.vy;
    fighter.x += fighter.vx;
    fighter.vx *= fighter.onGround ? 0.72 : 0.94;
    if (Math.abs(fighter.vx) < 0.1) fighter.vx = 0;
  }
  clampFighterToArena(fighter);

  if (fighter.action === "attack" && fighter.move) {
    const move = fighter.move;
    if (fighter.moveFrame === 0 && move.lunge) {
      fighter.vx = fighter.facing * move.lunge;
    }
    if (move.projectile && fighter.moveFrame === move.startup) {
      // Projectile handled in game state; no lunge.
    }
    fighter.moveFrame += 1;
    const total = move.startup + move.active + move.recovery;
    if (fighter.moveFrame >= total) {
      fighter.action = "idle";
      fighter.move = null;
      fighter.moveFrame = 0;
      fighter.moveHasHit = false;
    }
  }

  if (fighter.action !== "attack" && fighter.action !== "ko") {
    if (fighter.hitstun > 0) fighter.action = "hitstun";
    else if (fighter.blockstun > 0) fighter.action = "block";
    else if (!fighter.onGround) fighter.action = "jump";
    else fighter.action = "idle";
  }
}

export function getActiveHitbox(fighter) {
  if (fighter.action !== "attack" || !fighter.move) return null;
  const move = fighter.move;
  const frame = fighter.moveFrame;
  if (frame < move.startup || frame >= move.startup + move.active) return null;
  if (fighter.moveHasHit) return null;
  return getMoveHitbox(fighter, move);
}

export function applyHit(attacker, defender, move, state, blocked, counter) {
  const damageScale = blocked ? 0.18 : counter ? 1.2 : 1;
  const damage = Math.round(move.damage * damageScale);
  defender.health = Math.max(0, defender.health - damage);
  attacker.stats.damageDealt += damage;
  attacker.stats.hitsLanded += 1;
  if (move.type === "special") attacker.stats.specialsLanded += 1;
  if (counter) attacker.stats.counters += 1;

  defender.vx = attacker.facing * (move.knockback * (blocked ? 0.35 : 1));
  if (!blocked && move.launch) {
    defender.vy = -move.launch;
    defender.onGround = false;
  }

  attacker.hitstop = move.hitstop;
  defender.hitstop = Math.max(1, Math.floor(move.hitstop * 0.8));

  if (blocked) {
    defender.action = "block";
    defender.blockstun = move.blockstun;
    defender.guard = Math.max(0, defender.guard - damage * 1.5);
    defender.stats.blocks += 1;
    state.effects.push(makeEffect("block", defender.x, defender.y - 120, defender.facing, 24, defender.color));
    state.callouts.push(makeCallout("BLOCKED", defender.x, defender.y - 210, "#E0FBFC", 36));
    state.audio.block();
  } else {
    defender.action = "hitstun";
    defender.hitstun = move.hitstun;
    defender.comboCount = (defender.comboTimer > 0 ? defender.comboCount : 0) + 1;
    defender.comboTimer = 70;
    attacker.comboCount = defender.comboCount;
    attacker.comboTimer = 70;
    defender.lastHitBy = attacker.id;
    const sparkX = (attacker.x + defender.x) / 2 + attacker.facing * 30;
    const sparkY = defender.y - 115;
    state.effects.push(makeEffect("hit", sparkX, sparkY, attacker.facing, 18, move.type === "special" ? attacker.accent : "#FFFFFF"));
    state.effects.push(makeEffect("spark", sparkX, sparkY, attacker.facing, 22, attacker.accent));
    if (counter) {
      state.callouts.push(makeCallout("COUNTER!", sparkX, sparkY - 70, attacker.accent, 42));
      state.slowMo = Math.max(state.slowMo, 10);
    }
    if (defender.comboCount >= 3) {
      state.callouts.push(makeCallout(`${defender.comboCount} HIT COMBO!`, (attacker.x + defender.x) / 2, 160, attacker.color, 36));
    }
    if (move.type === "heavy") state.audio.heavy();
    else if (move.type === "special") state.audio.special(attacker.id);
    else state.audio.light();
    state.shake = Math.max(state.shake, move.type === "special" ? 10 : 6);
  }

  attacker.moveHasHit = true;
}

function makeEffect(type, x, y, dir, life, color) {
  return { type, x, y, dir, life, maxLife: life, color };
}

function makeCallout(text, x, y, color, life) {
  return { text, x, y, color, life, maxLife: life, vy: -0.35 };
}

export function resolveCombat(state, inputs) {
  const [p1, p2] = state.fighters;
  if (state.roundOver || state.matchOver) return;

  const pairs = [[p1, p2, inputs[0]], [p2, p1, inputs[1]]];
  for (const [attacker, defender, defenderInput] of pairs) {
    const hitbox = getActiveHitbox(attacker);
    if (!hitbox) continue;
    const hurtbox = getHurtbox(defender);
    if (!boxesOverlap(hitbox, hurtbox)) continue;

    const blocked = isBlocking(attacker, defender, defenderInput);
    const armored = defender.move && defender.move.armor && defender.action === "attack" && defender.moveFrame < defender.move.startup + defender.move.active;
    if (armored && !blocked) {
      // Kora armored uppercut trades through light hits.
      const attackerMove = attacker.move;
      if (attackerMove && attackerMove.type === "light") {
        attacker.moveHasHit = true;
        attacker.hitstop = 4;
        defender.hitstop = 2;
        state.effects.push(makeEffect("spark", defender.x, defender.y - 130, defender.facing, 14, defender.accent));
        state.audio.block();
        continue;
      }
    }

    const counter = attacker.move && defender.action === "attack" && defender.move && defender.moveFrame > defender.move.startup + defender.move.active;
    applyHit(attacker, defender, attacker.move, state, blocked, counter);
  }

  // Whiff detection for callout learning/feedback.
  for (const fighter of state.fighters) {
    if (fighter.action === "attack" && fighter.move) {
      const move = fighter.move;
      const total = move.startup + move.active + move.recovery;
      if (fighter.moveFrame === total - 1 && !fighter.moveHasHit) {
        fighter.whiffed = 16;
      }
    }
    if (fighter.whiffed > 0) fighter.whiffed -= 1;
  }
}
