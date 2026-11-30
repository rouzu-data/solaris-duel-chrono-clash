// Fighter definitions and move data for SOLARIS DUEL: CHRONO CLASH.
// Each move uses frame data: startup, active, recovery (in 60 FPS frames).

export const CANVAS_WIDTH = 1280;
export const CANVAS_HEIGHT = 720;
export const FLOOR_Y = 590;
export const GRAVITY = 0.92;
export const ROUND_TIME_SECONDS = 99;
export const MAX_ROUNDS = 3;
export const ROUNDS_TO_WIN = 2;

export const FIGHTERS = {
  vane: {
    id: "vane",
    name: "VANE",
    title: "Crimson Glaive Duelist",
    player: 1,
    facing: 1,
    x: 360,
    y: FLOOR_Y,
    width: 76,
    height: 170,
    speed: 5.2,
    jumpPower: 19.5,
    maxHealth: 100,
    guardMax: 100,
    color: "#E63946",
    accent: "#FFB703",
    dark: "#7A1620",
    weapon: "glaive",
    hurtbox: { x: -34, y: -170, w: 68, h: 170 },
    moves: {
      light: {
        name: "Fast Jab",
        key: "light",
        startup: 4,
        active: 4,
        recovery: 8,
        damage: 7,
        hitstun: 14,
        blockstun: 10,
        knockback: 3.2,
        hitstop: 5,
        range: 78,
        height: 40,
        yOffset: -118,
        type: "light",
        reachColor: "rgba(255,183,3,0.22)",
      },
      heavy: {
        name: "Glaive Sweep",
        key: "heavy",
        startup: 11,
        active: 6,
        recovery: 18,
        damage: 14,
        hitstun: 24,
        blockstun: 14,
        knockback: 7.2,
        hitstop: 9,
        range: 168,
        height: 52,
        yOffset: -90,
        type: "heavy",
        reachColor: "rgba(230,57,70,0.22)",
      },
      special: {
        name: "Dash Thrust",
        key: "special",
        startup: 14,
        active: 10,
        recovery: 24,
        damage: 20,
        hitstun: 30,
        blockstun: 18,
        knockback: 11,
        hitstop: 11,
        range: 150,
        height: 46,
        yOffset: -112,
        type: "special",
        lunge: 13,
        reachColor: "rgba(255,183,3,0.25)",
      },
    },
  },
  kora: {
    id: "kora",
    name: "KORA",
    title: "Cobalt Hydraulic Brawler",
    player: 2,
    facing: -1,
    x: 920,
    y: FLOOR_Y,
    width: 84,
    height: 176,
    speed: 4.4,
    jumpPower: 18.2,
    maxHealth: 108,
    guardMax: 100,
    color: "#00B4D8",
    accent: "#E0FBFC",
    dark: "#004E64",
    weapon: "gauntlet",
    hurtbox: { x: -38, y: -176, w: 76, h: 176 },
    moves: {
      light: {
        name: "Quick Hook",
        key: "light",
        startup: 5,
        active: 4,
        recovery: 9,
        damage: 8,
        hitstun: 15,
        blockstun: 10,
        knockback: 3.6,
        hitstop: 5,
        range: 82,
        height: 44,
        yOffset: -120,
        type: "light",
        reachColor: "rgba(224,251,252,0.22)",
      },
      heavy: {
        name: "Armored Uppercut",
        key: "heavy",
        startup: 10,
        active: 5,
        recovery: 20,
        damage: 16,
        hitstun: 28,
        blockstun: 15,
        knockback: 5.5,
        launch: 10,
        hitstop: 10,
        range: 92,
        height: 76,
        yOffset: -150,
        type: "heavy",
        armor: true,
        reachColor: "rgba(0,180,216,0.22)",
      },
      special: {
        name: "Seismic Wave",
        key: "special",
        startup: 16,
        active: 18,
        recovery: 26,
        damage: 18,
        hitstun: 26,
        blockstun: 16,
        knockback: 8.5,
        hitstop: 9,
        range: 250,
        height: 44,
        yOffset: -52,
        type: "special",
        projectile: true,
        reachColor: "rgba(0,180,216,0.25)",
      },
    },
  },
};

export function cloneFighter(def, roundStartX) {
  return {
    ...def,
    moves: def.moves,
    x: roundStartX,
    y: FLOOR_Y,
    vx: 0,
    vy: 0,
    health: def.maxHealth,
    guard: def.guardMax,
    facing: def.facing,
    onGround: true,
    action: "idle",
    move: null,
    moveFrame: 0,
    moveHasHit: false,
    hitstun: 0,
    blockstun: 0,
    hitstop: 0,
    invulnerable: 0,
    comboCount: 0,
    comboTimer: 0,
    lastHitBy: null,
    roundWins: 0,
    wins: 0,
    stats: {
      hitsLanded: 0,
      blocks: 0,
      counters: 0,
      damageDealt: 0,
      specialsLanded: 0,
    },
  };
}

export function getMoveHitbox(fighter, move) {
  const reach = move.range;
  const x = fighter.facing === 1
    ? fighter.x + 26
    : fighter.x - 26 - reach;
  return {
    x,
    y: fighter.y + move.yOffset,
    w: reach,
    h: move.height,
  };
}

export function getHurtbox(fighter) {
  const hb = fighter.hurtbox;
  return {
    x: fighter.x + hb.x,
    y: fighter.y + hb.y,
    w: hb.w,
    h: hb.h,
  };
}

export function resetForRound(fighter, roundStartX) {
  fighter.x = roundStartX;
  fighter.y = FLOOR_Y;
  fighter.vx = 0;
  fighter.vy = 0;
  fighter.health = fighter.maxHealth;
  fighter.guard = Math.min(fighter.guardMax, fighter.guard + 30);
  fighter.facing = fighter.id === "vane" ? 1 : -1;
  fighter.onGround = true;
  fighter.action = "idle";
  fighter.move = null;
  fighter.moveFrame = 0;
  fighter.moveHasHit = false;
  fighter.hitstun = 0;
  fighter.blockstun = 0;
  fighter.hitstop = 0;
  fighter.invulnerable = 0;
  fighter.comboCount = 0;
  fighter.comboTimer = 0;
  fighter.lastHitBy = null;
}
