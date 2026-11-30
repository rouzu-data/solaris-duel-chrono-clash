// Tactical sparring AI for 1P vs CPU mode.
// It reads distance/recovery/attack state and chooses spacing, block, punish, or pressure.

import { createEmptyInput } from "./input.js";

function distance(a, b) {
  return Math.abs(a.x - b.x);
}

export function createAIController() {
  let tick = 0;
  let reaction = 0;
  let plan = "approach";
  let planTimer = 0;

  function decide(self, opponent) {
    const dist = distance(self, opponent);
    const oppAttacking = opponent.action === "attack";
    const oppRecovering = oppAttacking && opponent.move && opponent.moveFrame > opponent.move.startup + opponent.move.active;
    const oppActive = oppAttacking && opponent.move && opponent.moveFrame >= opponent.move.startup && opponent.moveFrame < opponent.move.startup + opponent.move.active;
    const selfIdle = self.action === "idle" || self.action === "jump";
    const lowHealth = self.health < 30;
    const cornered = self.x < 120 || self.x > 1160;

    if (planTimer <= 0) {
      planTimer = 18 + Math.floor((tick % 17));
      if (oppRecovering || opponent.whiffed > 0) plan = "punish";
      else if (oppActive && dist < 170) plan = "block";
      else if (dist > 240) plan = "approach";
      else if (dist < 95) plan = lowHealth ? "retreat" : "pressure";
      else plan = Math.random() < 0.45 ? "poke" : "spacing";
      if (cornered && dist < 140) plan = "retreat";
    }

    const input = createEmptyInput();
    const dirToOpp = opponent.x > self.x ? 1 : -1;

    if (plan === "approach") {
      if (dist > 130) {
        input.right = dirToOpp === 1;
        input.left = dirToOpp === -1;
      }
      if (dist < 150 && selfIdle && reaction <= 0) {
        if (dist > 110) input.heavy = true;
        else input.light = true;
        reaction = 10;
      }
    } else if (plan === "spacing") {
      if (dist < 140) { input.left = dirToOpp === 1; input.right = dirToOpp === -1; }
      else if (dist > 210) { input.right = dirToOpp === 1; input.left = dirToOpp === -1; }
      if (selfIdle && dist > 150 && dist < 230 && reaction <= 0) {
        input.special = Math.random() < 0.35;
        input.heavy = !input.special;
        reaction = 14;
      }
    } else if (plan === "poke") {
      if (dist > 120) { input.right = dirToOpp === 1; input.left = dirToOpp === -1; }
      if (selfIdle && reaction <= 0) {
        if (dist < 95) input.light = true;
        else if (dist < 185) input.heavy = true;
        reaction = 12;
      }
    } else if (plan === "pressure") {
      if (dist > 86) { input.right = dirToOpp === 1; input.left = dirToOpp === -1; }
      if (selfIdle && reaction <= 0) {
        input.light = dist < 100;
        input.heavy = !input.light && dist < 130;
        reaction = 8;
      }
      if (oppAttacking && dist < 120) input.block = true;
    } else if (plan === "block") {
      input.block = true;
      input.left = dirToOpp === 1;
      input.right = dirToOpp === -1;
      if (oppRecovering && dist < 150 && selfIdle) {
        input.block = false;
        input.light = dist < 95;
        input.special = dist >= 95;
        reaction = 8;
      }
    } else if (plan === "punish") {
      if (dist > 100) { input.right = dirToOpp === 1; input.left = dirToOpp === -1; }
      if (selfIdle && reaction <= 0) {
        if (dist < 100) input.light = true;
        else if (dist < 190) input.heavy = true;
        else input.special = true;
        reaction = 10;
      }
    } else if (plan === "retreat") {
      input.left = dirToOpp === 1;
      input.right = dirToOpp === -1;
      if (oppActive) input.block = true;
      if (dist > 180 && selfIdle && reaction <= 0) {
        input.special = true;
        reaction = 16;
      }
    }

    // Anti-air / occasional jump.
    if (opponent.y < self.y - 60 && dist < 120 && self.onGround) input.jumpQueued = true;
    if (input.jumpQueued) input.up = true;
    return input;
  }

  return {
    update(self, opponent) {
      tick += 1;
      if (reaction > 0) reaction -= 1;
      if (planTimer > 0) planTimer -= 1;
      return decide(self, opponent);
    },
    reset() {
      tick = 0;
      reaction = 0;
      plan = "approach";
      planTimer = 0;
    },
  };
}
