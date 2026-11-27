// world.js — the whole run: the turkey, the 5 Hazards, the 12 Feast Foods, Farmer Jed
// closing in, the 7 Escape Zones, and the Gobble Burst. Pure logic, no drawing.
import { FOODS, HAZARDS, LANE_X, TUNING, ZONES, zoneFor } from './config.js';
import { mulberry32, pick, range } from './random.js';

export const EVENT_HIT = 1;
export const EVENT_FOOD = 2;
export const EVENT_NEAR_MISS = 4;
export const EVENT_CAUGHT = 8;
export const EVENT_ESCAPED = 16;
export const EVENT_ZONE = 32;
export const EVENT_DASH_HIT = 64;
export const EVENT_FEAST = 128;

const TURKEY_Y = 640; // the turkey's ground line
const HAZARD_KINDS = Object.keys(HAZARDS);

export class World {
  constructor(seed) {
    this.seed = seed || 20261129;
    this.reset();
  }
  reset() {
    this.random = mulberry32(this.seed);
    this.time = 0;
    this.distance = 0;          // metres run
    this.score = 0;
    this.feathers = TUNING.featherLives; // 3 Feathers = 3 hits
    this.gap = TUNING.startGap; // metres between the turkey and Farmer Jed
    this.zoneIndex = 0;
    this.speed = TUNING.startSpeed;
    this.spawnTimer = 0.8;
    this.obstacles = []; // {kind:'knife'|'oven'|..., lane, y, foodId?, passed, nearMissed}
    this.collected = new Set(); // food ids eaten this run
    this.foodsEaten = 0;
    this.nearMisses = 0;
    this.dashesUsed = 0;
    this.hazardsDodged = 0;
    this.player = { lane: 1, x: LANE_X[1], y: TURKEY_Y, vy: 0, jumping: false, dashing: 0, dashCooldown: 0, invulnerable: 0 };
    this.over = false;
    this.escaped = false;
    this.message = '';
    this.messageTimer = 0;
  }

  zone() { return ZONES[this.zoneIndex]; }

  spawnRow() {
    const zone = this.zoneIndex;
    const roll = this.random();
    // Pick the hazard lanes: one hazard a row early on, two once the zones get
    // mean — and one lane is always free, so every row is survivable.
    const hazardCount = this.zoneIndex < 2 ? 1 : (this.zoneIndex < 4 && roll < 0.5 ? 1 : 2);
    const lanes = [0, 1, 2].sort(() => this.random() - 0.5).slice(0, hazardCount);
    const freeLane = [0, 1, 2].find((l) => !lanes.includes(l));
    for (const lane of lanes) {
      // Later zones favour the nastier hazards.
      const pool = zone < 2 ? ['knife', 'pumpkin', 'slick']
        : zone < 4 ? ['knife', 'pumpkin', 'slick', 'oven']
        : ['knife', 'pumpkin', 'slick', 'oven', 'net'];
      const kind = pick(this.random, pool);
      this.obstacles.push({ kind, lane, y: -140, foodId: null, passed: false, nearMissed: false, wobble: range(this.random, 0, 6.28) });
    }
    // Food rides in a free lane so the player is rewarded for moving.
    if (freeLane !== undefined && this.random() < 0.75) {
      const food = pick(this.random, FOODS);
      this.obstacles.push({ kind: 'food', lane: freeLane, y: -140, foodId: food.id, passed: false, nearMissed: false, wobble: 0 });
    } else if (this.random() < 0.3) {
      // A bonus food row, all three lanes, when the road is clear.
      for (let lane = 0; lane < 3; lane += 1) {
        const food = pick(this.random, FOODS);
        this.obstacles.push({ kind: 'food', lane, y: -140 - lane * 40, foodId: food.id, passed: false, nearMissed: false, wobble: 0 });
      }
    }
  }

  jump() {
    const p = this.player;
    if (!p.jumping && !this.over) { p.vy = -TUNING.jumpVelocity; p.jumping = true; return true; }
    return false;
  }
  dash() {
    const p = this.player;
    if (p.dashCooldown <= 0 && !this.over) {
      p.dashing = TUNING.dashDuration; p.dashCooldown = TUNING.dashCooldown; this.dashesUsed += 1; return true;
    }
    return false;
  }
  moveLane(dir) {
    const p = this.player;
    p.lane = Math.max(0, Math.min(2, p.lane + dir));
  }

  step(dt, action) {
    if (this.over) return 0;
    let events = 0;
    const p = this.player;
    this.time += dt;

    if (action === 'left') this.moveLane(-1);
    if (action === 'right') this.moveLane(1);
    if (action === 'jump') this.jump();
    if (action === 'dash') this.dash();

    // Speed and difficulty grow with the zone.
    const oldZoneName = this.zone().name;
    this.zoneIndex = ZONES.findIndex((z, i) => this.distance >= z.from && (i === ZONES.length - 1 || this.distance < ZONES[i + 1].from));
    if (this.zoneIndex < 0) this.zoneIndex = 0;
    if (this.zone().name !== oldZoneName) events |= EVENT_ZONE;
    this.speed = Math.min(TUNING.maxSpeed, TUNING.startSpeed + this.zoneIndex * TUNING.speedPerZone + this.distance * 0.02);

    // The turkey snaps into its lane; gravity pulls a jump back down.
    const targetX = LANE_X[p.lane];
    p.x += (targetX - p.x) * Math.min(1, dt * 22);
    if (p.jumping) {
      p.vy += TUNING.gravity * dt;
      p.y += p.vy * dt;
      if (p.y >= TURKEY_Y) { p.y = TURKEY_Y; p.vy = 0; p.jumping = false; }
    }
    if (p.dashing > 0) p.dashing -= dt;
    if (p.dashCooldown > 0) p.dashCooldown -= dt;
    if (p.invulnerable > 0) p.invulnerable -= dt;
    if (this.messageTimer > 0) this.messageTimer -= dt;

    // Farmer Jed always gains a little; food and near misses push him back.
    this.gap -= TUNING.gapDrainPerSecond * dt;
    this.distance += (this.speed * dt) / 14;
    this.score += dt * 2;

    // Spawn rows.
    this.spawnTimer -= dt;
    if (this.spawnTimer <= 0) {
      this.spawnRow();
      this.spawnTimer = Math.max(0.34, TUNING.spawnEvery - this.zoneIndex * TUNING.spawnShrinkPerZone) * range(this.random, 0.85, 1.15);
    }

    // Move everything down the screen and resolve it.
    const jumpClear = p.jumping && p.y < TURKEY_Y - 25; // a jump clears low hazards almost at once: the turkey is already rising on its first step
    for (const ob of this.obstacles) {
      ob.y += this.speed * dt;
      const sameLane = Math.abs(LANE_X[ob.lane] - p.x) < 70;
      const inBand = ob.y > TURKEY_Y - 90 && ob.y < TURKEY_Y + 40;
      if (ob.kind === 'food') {
        if (sameLane && inBand && !ob.passed) {
          ob.passed = true;
          this.foodsEaten += 1;
          this.score += TUNING.foodScore;
          this.gap = Math.min(40, this.gap + TUNING.gapGainPerFood);
          const firstTime = !this.collected.has(ob.foodId);
          this.collected.add(ob.foodId);
          this.message = `+${TUNING.foodScore} ${FOODS.find((f) => f.id === ob.foodId).label}!`;
          this.messageTimer = 1.2;
          events |= EVENT_FOOD;
          if (firstTime && this.collected.size === FOODS.length) {
            this.score += TUNING.fullFeastBonus;
            this.message = `FULL FEAST! All 12 dishes! +${TUNING.fullFeastBonus}`;
            events |= EVENT_FEAST;
          }
        }
      } else {
        const h = HAZARDS[ob.kind];
        const jumpable = h.beat === 'JUMP';
        const dashable = h.beat === 'DASH';
        if (sameLane && inBand && !ob.passed) {
          if (p.dashing > 0 && (dashable || true)) {
            // Gobble Burst smashes straight through any hazard in the turkey's lane.
            ob.passed = true;
            this.score += TUNING.nearMissScore;
            this.hazardsDodged += 1;
            events |= EVENT_DASH_HIT;
            this.message = 'GOBBLE BURST! Smashed it!';
            this.messageTimer = 1.0;
          } else if (jumpable && jumpClear) {
            // Cleared it in the air: counts as dodged once it passes.
          } else if (p.invulnerable <= 0) {
            ob.passed = true;
            this.feathers -= 1;
            this.gap -= TUNING.gapLossOnHit;
            this.speed = Math.max(TUNING.startSpeed, this.speed - 60);
            p.invulnerable = TUNING.invulnerable;
            this.message = `OUCH! ${h.label}! -1 Feather`;
            this.messageTimer = 1.4;
            events |= EVENT_HIT;
          }
        }
        if (!ob.passed && ob.y > TURKEY_Y + 40) {
          ob.passed = true;
          this.hazardsDodged += 1;
          if (sameLane && jumpable && p.jumping) { this.score += TUNING.nearMissScore; }
        }
        // Near miss: it rushes past in the next lane while the turkey is close.
        if (!ob.nearMissed && ob.y > TURKEY_Y - 20 && ob.y < TURKEY_Y + 60 && !sameLane && Math.abs(LANE_X[ob.lane] - p.x) < 200) {
          ob.nearMissed = true;
          this.nearMisses += 1;
          this.score += TUNING.nearMissScore;
          this.gap = Math.min(40, this.gap + TUNING.gapGainNearMiss);
          events |= EVENT_NEAR_MISS;
        }
      }
    }
    this.obstacles = this.obstacles.filter((o) => o.y < 900 && !o.passed);

    // Endings: escape at 3000 m, or caught when Farmer Jed closes the gap or feathers run out.
    if (this.distance >= 3000) {
      this.over = true; this.escaped = true;
      this.score += 1000;
      events |= EVENT_ESCAPED;
    } else if (this.gap <= 0 || this.feathers <= 0) {
      this.over = true; this.escaped = false;
      events |= EVENT_CAUGHT;
    }
    return events;
  }
}
