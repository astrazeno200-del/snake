import {
  Serpent,
  FoodOrb,
  PowerUpItem,
  Particle,
  FloatingText,
  LeaderboardEntry,
  ActivePowerUp,
  SpeciesConfig,
  DailyMission,
  SerpentSegment,
} from '../types';
import { ALL_SKINS, DEFAULT_SPECIES } from '../data/species';
import { soundManager } from '../audio/soundManager';

// Border moved far away for vast cosmic exploration
export const ARENA_RADIUS = 7500;
const SEGMENT_DISTANCE = 14;
const BASE_SPEED = 220;
const BOOST_SPEED = 385;
const AI_COUNT = 28;

const AI_NAMES = [
  'Vortex Phantom',
  'Solar Apex',
  'Quantum Fang',
  'Astra Zero',
  'Nebula Striker',
  'Cyber Dragon',
  'Dark Matter',
  'Titan Wyrm',
  'Omega Core',
  'Nova Phantom',
  'Shadow Serpent',
  'Starlight Pulsar',
  'Chrono Blade',
  'Abyss Lurker',
  'Helios Titan',
  'Cosmic Viper',
  'Venom King',
  'Hyper Nova',
  'Rift Walker',
  'Zenith Cobra',
  'Eclipse Fang',
  'Iron Basilisk',
  'Void Stalker',
  'Plasma Wyvern',
  'Galactic Hydra',
  'Supernova King',
  'Specter Wyrm',
  'Dread Coil',
  'Oblivion Fang',
  'Celestia Viper',
  'Blood Apex',
  'Thunder Serpent',
  'Grim Reaper',
  'Star Devourer',
];

interface BotTactics {
  state: 'hunt_food' | 'intercept_kill' | 'coil_trap' | 'evade';
  targetSerpentId?: string;
  coilDirection: number; // 1 or -1
  tacticTimer: number;
}

export class GameEngine {
  public player!: Serpent;
  public aiSerpents: Serpent[] = [];
  public foodOrbs: FoodOrb[] = [];
  public powerUps: PowerUpItem[] = [];
  public particles: Particle[] = [];
  public floatingTexts: FloatingText[] = [];

  public activePowerUps: Map<string, ActivePowerUp> = new Map();
  public totalExpEarned: number = 0;
  public isGameOver: boolean = false;
  public killerName: string = '';
  public bestScore: number = 0;
  public cameraShake: number = 0;

  public onMissionEvent?: (type: DailyMission['type'], amount: number) => void;

  private boostTimeAccumulator: number = 0;
  private botTactics: Map<string, BotTactics> = new Map();

  constructor(playerName: string, species: SpeciesConfig) {
    this.respawn(playerName, species);
  }

  public respawn(playerName: string, species: SpeciesConfig): void {
    this.isGameOver = false;
    this.killerName = '';
    this.cameraShake = 0;
    this.activePowerUps.clear();
    this.botTactics.clear();

    // Create player serpent at center
    this.player = this.createSerpent(
      'player',
      playerName || 'Cosmic Pilot',
      species,
      0,
      0,
      true
    );

    // Populate AI Serpents
    this.aiSerpents = [];
    for (let i = 0; i < AI_COUNT; i++) {
      this.spawnAISerpent(i);
    }

    // Populate Food Orbs across vast arena with elevated summon density and more EXP stars
    this.foodOrbs = [];
    for (let i = 0; i < 1800; i++) {
      this.spawnFoodOrb(undefined, undefined, 1, Math.random() < 0.12);
    }

    // Populate Power Ups
    this.powerUps = [];
    for (let i = 0; i < 40; i++) {
      this.spawnPowerUp();
    }
  }

  private createSerpent(
    id: string,
    name: string,
    species: SpeciesConfig,
    startX: number,
    startY: number,
    isPlayer: boolean
  ): Serpent {
    const angle = Math.random() * Math.PI * 2;
    const initialSegments: SerpentSegment[] = [];
    const count = 24;

    for (let i = 0; i < count; i++) {
      initialSegments.push({
        x: startX - Math.cos(angle) * i * SEGMENT_DISTANCE,
        y: startY - Math.sin(angle) * i * SEGMENT_DISTANCE,
        radius: 15,
        angle,
      });
    }

    const spdBonus = species.power.speedBonus || 0;
    const boostBonus = species.power.boostBonus || 0;

    return {
      id,
      name,
      isPlayer,
      species,
      head: { x: startX, y: startY },
      angle,
      targetAngle: angle,
      speed: BASE_SPEED * (1 + spdBonus),
      baseSpeed: BASE_SPEED * (1 + spdBonus),
      boostSpeed: BOOST_SPEED * (1 + spdBonus + boostBonus),
      isBoosting: false,
      boostEnergy: 100,
      score: 120,
      kills: 0,
      segments: initialSegments,
      turnSpeed: 4.8,
      dead: false,
      spawnProtectionTime: 3.5,
      shieldCount: 0, // Instant death on touching enemy body, slither style!
    };
  }

  private spawnAISerpent(index: number): void {
    const angle = Math.random() * Math.PI * 2;
    // Spawn across the expansive arena, closer threats included
    const dist = 350 + Math.random() * (ARENA_RADIUS - 800);
    const x = Math.cos(angle) * dist;
    const y = Math.sin(angle) * dist;

    const randomSkin = ALL_SKINS[Math.floor(Math.random() * ALL_SKINS.length)] || DEFAULT_SPECIES;
    const name = AI_NAMES[index % AI_NAMES.length] || `Bot ${index + 1}`;

    const ai = this.createSerpent(`ai_${Date.now()}_${index}`, name, randomSkin, x, y, false);

    // Hard-to-beat bots: sharp turning reflex and imposing length
    ai.turnSpeed = 5.2 + Math.random() * 0.8;
    const extraSegments = 12 + Math.floor(Math.random() * 50);
    ai.score += extraSegments * 25;
    for (let k = 0; k < extraSegments; k++) {
      const last = ai.segments[ai.segments.length - 1];
      ai.segments.push({ ...last });
    }

    this.aiSerpents.push(ai);
    this.botTactics.set(ai.id, {
      state: Math.random() < 0.4 ? 'intercept_kill' : 'hunt_food',
      coilDirection: Math.random() > 0.5 ? 1 : -1,
      tacticTimer: 0.8 + Math.random() * 1.5,
    });
  }

  private spawnFoodOrb(x?: number, y?: number, value: number = 1, isExpSoul: boolean = false): void {
    let spawnX = x;
    let spawnY = y;

    if (spawnX === undefined || spawnY === undefined) {
      const angle = Math.random() * Math.PI * 2;
      const dist = Math.sqrt(Math.random()) * (ARENA_RADIUS - 120);
      spawnX = Math.cos(angle) * dist;
      spawnY = Math.sin(angle) * dist;
    }

    const colors = ['#06b6d4', '#f43f5e', '#a855f7', '#fbbf24', '#10b981', '#38bdf8', '#ec4899'];
    const color = isExpSoul ? '#fbbf24' : colors[Math.floor(Math.random() * colors.length)];

    this.foodOrbs.push({
      id: `food_${Math.random()}`,
      x: spawnX,
      y: spawnY,
      radius: isExpSoul ? 7 : Math.max(3.8, 3.2 + Math.min(value * 0.9, 7)),
      color,
      value,
      isExpSoul,
    });
  }

  private spawnPowerUp(): void {
    const angle = Math.random() * Math.PI * 2;
    const dist = Math.random() * (ARENA_RADIUS - 300);
    const types: PowerUpItem['type'][] = ['energy_boost', 'eagle_eye', 'shield', 'magnet'];
    const type = types[Math.floor(Math.random() * types.length)];

    this.powerUps.push({
      id: `powerup_${Math.random()}`,
      x: Math.cos(angle) * dist,
      y: Math.sin(angle) * dist,
      type,
      duration: 14,
    });
  }

  public triggerPlayerEmoji(emoji: string): void {
    this.player.currentEmoji = { emoji, timer: 3.5 };
  }

  public getLeaderboard(): LeaderboardEntry[] {
    const all = [this.player, ...this.aiSerpents];
    return all
      .map((s) => ({
        id: s.id,
        name: s.name,
        score: s.score,
        isPlayer: s.isPlayer,
      }))
      .sort((a, b) => b.score - a.score);
  }

  public update(delta: number, inputAngle: number, inputBoosting: boolean): void {
    if (this.isGameOver) return;

    if (this.cameraShake > 0) {
      this.cameraShake = Math.max(0, this.cameraShake - delta * 25);
    }

    // Update active power ups timers
    for (const [key, power] of this.activePowerUps.entries()) {
      power.remainingTime -= delta;
      if (power.remainingTime <= 0) {
        this.activePowerUps.delete(key);
      }
    }

    // Update Player Movement & Steering
    this.updatePlayer(delta, inputAngle, inputBoosting);

    // Update AI Serpents with Pro Tactics
    for (let i = this.aiSerpents.length - 1; i >= 0; i--) {
      const ai = this.aiSerpents[i];
      if (ai.dead) {
        this.aiSerpents.splice(i, 1);
        this.botTactics.delete(ai.id);
        this.spawnAISerpent(i);
        continue;
      }
      this.updateProAI(ai, delta);
    }

    // Check Collisions between all serpents (Body contact = INSTANT DEATH)
    this.checkCollisions();

    // Check Food Collection for player and AI
    this.checkFoodCollection();

    // Check Powerup Pickups
    this.checkPowerUpCollection();

    // Update Particles
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.life -= delta;
      p.x += p.vx * delta;
      p.y += p.vy * delta;
      if (p.life <= 0) {
        this.particles.splice(i, 1);
      }
    }

    // Update Floating Text
    for (let i = this.floatingTexts.length - 1; i >= 0; i--) {
      const ft = this.floatingTexts[i];
      ft.life -= delta;
      ft.y -= delta * 32;
      ft.alpha = Math.max(0, ft.life / 1.5);
      if (ft.life <= 0) {
        this.floatingTexts.splice(i, 1);
      }
    }

    // Keep Food & EXP Pool Maintained at high density across the vast arena
    while (this.foodOrbs.length < 1800) {
      // 12% chance of spawning EXP souls in natural replenishment
      this.spawnFoodOrb(undefined, undefined, 1, Math.random() < 0.12);
    }
  }

  private updatePlayer(delta: number, inputAngle: number, inputBoosting: boolean): void {
    const p = this.player;

    if (p.spawnProtectionTime > 0) {
      p.spawnProtectionTime = Math.max(0, p.spawnProtectionTime - delta);
    }

    if (p.currentEmoji) {
      p.currentEmoji.timer -= delta;
      if (p.currentEmoji.timer <= 0) {
        p.currentEmoji = undefined;
      }
    }

    // Turn Angle Smoothly
    p.targetAngle = inputAngle;
    let diff = p.targetAngle - p.angle;
    while (diff < -Math.PI) diff += Math.PI * 2;
    while (diff > Math.PI) diff -= Math.PI * 2;
    p.angle += Math.sign(diff) * Math.min(Math.abs(diff), p.turnSpeed * delta);

    // Boost Handling
    const hasInfiniteBoost = this.activePowerUps.has('energy_boost');
    if (inputBoosting && (p.boostEnergy > 5 || hasInfiniteBoost)) {
      p.isBoosting = true;
      p.speed = p.boostSpeed;
      if (!hasInfiniteBoost) {
        p.boostEnergy = Math.max(0, p.boostEnergy - delta * 28);
      }

      this.boostTimeAccumulator += delta;
      if (this.boostTimeAccumulator >= 1.0) {
        this.onMissionEvent?.('boost_time', 1);
        this.boostTimeAccumulator = 0;
      }

      // Boost particle sparks
      if (Math.random() < 0.45) {
        const tail = p.segments[p.segments.length - 1] || p.head;
        this.particles.push({
          x: tail.x,
          y: tail.y,
          vx: (Math.random() - 0.5) * 60,
          vy: (Math.random() - 0.5) * 60,
          life: 0.4,
          maxLife: 0.4,
          size: 3.5,
          color: p.species.glowColor,
        });
      }
    } else {
      p.isBoosting = false;
      p.speed = p.baseSpeed;
      p.boostEnergy = Math.min(100, p.boostEnergy + delta * 22);
    }

    // Move Head smoothly with sub-stepping during high-speed boost to eliminate segment vibration
    const subSteps = p.isBoosting ? 2 : 1;
    const subDelta = delta / subSteps;
    const stepMove = p.speed * subDelta;

    for (let step = 0; step < subSteps; step++) {
      p.head.x += Math.cos(p.angle) * stepMove;
      p.head.y += Math.sin(p.angle) * stepMove;

      // Arena boundary clamp
      const dist = Math.hypot(p.head.x, p.head.y);
      if (dist > ARENA_RADIUS) {
        const bAngle = Math.atan2(p.head.y, p.head.x);
        p.head.x = Math.cos(bAngle) * ARENA_RADIUS;
        p.head.y = Math.sin(bAngle) * ARENA_RADIUS;
      }

      // Update Articulated Rope Segments smoothly
      this.updateSegments(p);
    }
  }

  /**
   * PRO HUMAN-LIKE AI SERPENT BEHAVIOR
   * - Intercept & Cut-off sprint (the classic slither head-check)
   * - Circle / Coil trap around smaller rivals
   * - High-speed food & slain enemy vacuum rush
   * - Rapid defensive reflex dodging away from enemy bodies
   */
  private updateProAI(ai: Serpent, delta: number): void {
    if (ai.spawnProtectionTime > 0) {
      ai.spawnProtectionTime = Math.max(0, ai.spawnProtectionTime - delta);
    }

    let tactics = this.botTactics.get(ai.id);
    if (!tactics) {
      tactics = {
        state: 'hunt_food',
        coilDirection: Math.random() > 0.5 ? 1 : -1,
        tacticTimer: 1 + Math.random() * 2,
      };
      this.botTactics.set(ai.id, tactics);
    }

    tactics.tacticTimer -= delta;

    const allRivals = [this.player, ...this.aiSerpents.filter((s) => s.id !== ai.id && !s.dead)];

    // 1. REFLEX COLLISION CHECK (High priority: never run directly into an enemy's body!)
    let emergencyTurnAngle: number | null = null;
    const lookAheadDist = ai.isBoosting ? 180 : 130;
    const forwardX = ai.head.x + Math.cos(ai.angle) * lookAheadDist;
    const forwardY = ai.head.y + Math.sin(ai.angle) * lookAheadDist;

    for (const rival of allRivals) {
      if (rival.spawnProtectionTime > 0) continue;
      const rdx = ai.head.x - rival.head.x;
      const rdy = ai.head.y - rival.head.y;
      const maxRivalReach = rival.segments.length * SEGMENT_DISTANCE + lookAheadDist + 60;
      if (rdx * rdx + rdy * rdy > maxRivalReach * maxRivalReach) continue;

      for (let s = 1; s < rival.segments.length; s += 2) {
        const seg = rival.segments[s];
        const distToForward = Math.hypot(forwardX - seg.x, forwardY - seg.y);
        const distToHead = Math.hypot(ai.head.x - seg.x, ai.head.y - seg.y);

        if (distToForward < 42 || distToHead < 48) {
          // Dangerous body ahead! Turn sharply perpendicular away
          const angleToObstacle = Math.atan2(seg.y - ai.head.y, seg.x - ai.head.x);
          let relative = angleToObstacle - ai.angle;
          while (relative < -Math.PI) relative += Math.PI * 2;
          while (relative > Math.PI) relative -= Math.PI * 2;

          // Swerve hard in the opposite direction
          emergencyTurnAngle = ai.angle + (relative > 0 ? -Math.PI * 0.65 : Math.PI * 0.65);
          break;
        }
      }
      if (emergencyTurnAngle !== null) break;
    }

    // 2. STRATEGIC DECISION MAKING
    let desiredAngle = ai.angle;
    let wantBoost = false;

    if (emergencyTurnAngle !== null) {
      // Immediate evasion
      desiredAngle = emergencyTurnAngle;
      wantBoost = false; // Never boost into obstacles!
    } else {
      // Periodic tactic re-evaluation: faster evaluation (0.5s - 1.2s)
      if (tactics.tacticTimer <= 0) {
        tactics.tacticTimer = 0.5 + Math.random() * 0.9;

        // Find closest rival
        let nearestRival: Serpent | null = null;
        let nearestRivalDist = 950;

        for (const rival of allRivals) {
          const d = Math.hypot(rival.head.x - ai.head.x, rival.head.y - ai.head.y);
          if (d < nearestRivalDist) {
            nearestRivalDist = d;
            nearestRival = rival;
          }
        }

        if (nearestRival && nearestRivalDist < 750) {
          // If bot is longer, actively coil and constrict!
          if (ai.segments.length > nearestRival.segments.length * 1.15 && nearestRivalDist < 420) {
            tactics.state = 'coil_trap';
            tactics.targetSerpentId = nearestRival.id;
          } else if (ai.boostEnergy > 20 && nearestRivalDist < 600) {
            // Pro intercept: relentless cut-off sprint
            tactics.state = 'intercept_kill';
            tactics.targetSerpentId = nearestRival.id;
          } else {
            tactics.state = 'hunt_food';
          }
        } else {
          tactics.state = 'hunt_food';
        }
      }

      // Execute current tactic:
      if (tactics.state === 'intercept_kill' && tactics.targetSerpentId) {
        const target = allRivals.find((r) => r.id === tactics.targetSerpentId && !r.dead);
        if (target) {
          // Dynamic lead prediction based on target velocity
          const leadTime = target.isBoosting ? 0.75 : 0.55;
          const predictX = target.head.x + Math.cos(target.angle) * target.speed * leadTime;
          const predictY = target.head.y + Math.sin(target.angle) * target.speed * leadTime;

          const distToLead = Math.hypot(predictX - ai.head.x, predictY - ai.head.y);

          desiredAngle = Math.atan2(predictY - ai.head.y, predictX - ai.head.x);

          // Hard bots boost frequently and aggressively to cut the player's path off
          if (distToLead < 480 && ai.boostEnergy > 15) {
            wantBoost = true;
          }
        } else {
          tactics.state = 'hunt_food';
        }
      } else if (tactics.state === 'coil_trap' && tactics.targetSerpentId) {
        const target = allRivals.find((r) => r.id === tactics.targetSerpentId && !r.dead);
        if (target) {
          // Circle tightly around target's head to constrict them into body
          const angleToTarget = Math.atan2(target.head.y - ai.head.y, target.head.x - ai.head.x);
          desiredAngle = angleToTarget + tactics.coilDirection * (Math.PI * 0.42);
          if (ai.boostEnergy > 25) {
            wantBoost = true;
          }
        } else {
          tactics.state = 'hunt_food';
        }
      }

      if (tactics.state === 'hunt_food') {
        // Find best cluster / high-value food within range
        let bestFood: FoodOrb | null = null;
        let bestScore = -9999;

        // Sample nearby food
        const sampleCount = Math.min(this.foodOrbs.length, 120);
        const startIndex = Math.floor(Math.random() * (this.foodOrbs.length - sampleCount));

        for (let i = 0; i < sampleCount; i++) {
          const food = this.foodOrbs[startIndex + i];
          if (!food) continue;
          const dist = Math.hypot(food.x - ai.head.x, food.y - ai.head.y);
          if (dist < 600) {
            const score = (food.isExpSoul ? 150 : food.value * 12) - dist * 0.15;
            if (score > bestScore) {
              bestScore = score;
              bestFood = food;
            }
          }
        }

        if (bestFood) {
          desiredAngle = Math.atan2(bestFood.y - ai.head.y, bestFood.x - ai.head.x);
          // If high-value food or soul orb, sprint to snatch it!
          if (bestFood.isExpSoul && ai.boostEnergy > 30) {
            wantBoost = true;
          }
        } else {
          // Wander with natural serpentine drift
          if (Math.random() < 0.04) {
            ai.targetAngle += (Math.random() - 0.5) * 1.2;
          }
          desiredAngle = ai.targetAngle;
        }
      }
    }

    // 3. ARENA BOUNDARY AVOIDANCE (Smooth turn back to center if approaching boundary)
    const distFromCenter = Math.hypot(ai.head.x, ai.head.y);
    if (distFromCenter > ARENA_RADIUS - 600) {
      const angleToCenter = Math.atan2(-ai.head.y, -ai.head.x);
      desiredAngle = angleToCenter;
      wantBoost = false;
    }

    // 4. APPLY STEERING
    ai.targetAngle = desiredAngle;
    let diff = ai.targetAngle - ai.angle;
    while (diff < -Math.PI) diff += Math.PI * 2;
    while (diff > Math.PI) diff -= Math.PI * 2;
    ai.angle += Math.sign(diff) * Math.min(Math.abs(diff), ai.turnSpeed * delta);

    // 5. APPLY BOOST
    if (wantBoost && ai.boostEnergy > 20) {
      ai.isBoosting = true;
      ai.speed = ai.boostSpeed;
      ai.boostEnergy = Math.max(0, ai.boostEnergy - delta * 26);
    } else {
      ai.isBoosting = false;
      ai.speed = ai.baseSpeed;
      ai.boostEnergy = Math.min(100, ai.boostEnergy + delta * 18);
    }

    ai.head.x += Math.cos(ai.angle) * ai.speed * delta;
    ai.head.y += Math.sin(ai.angle) * ai.speed * delta;

    this.updateSegments(ai);
  }

  private updateSegments(serpent: Serpent): void {
    const segs = serpent.segments;
    if (segs.length === 0) return;

    segs[0].x = serpent.head.x;
    segs[0].y = serpent.head.y;
    segs[0].angle = serpent.angle;

    for (let i = 1; i < segs.length; i++) {
      const prev = segs[i - 1];
      const cur = segs[i];
      const dx = cur.x - prev.x;
      const dy = cur.y - prev.y;
      const dist = Math.hypot(dx, dy);

      if (dist > SEGMENT_DISTANCE) {
        const factor = SEGMENT_DISTANCE / dist;
        cur.x = prev.x + dx * factor;
        cur.y = prev.y + dy * factor;
      }
      cur.angle = Math.atan2(prev.y - cur.y, prev.x - cur.x);
    }
  }

  /**
   * CRITICAL COLLISION CHECK:
   * "make sure if we touched enemy's snake body then we will die"
   * If ANY serpent's head touches ANY segment of an enemy's body (index 1 to end),
   * that serpent DIES immediately! No shields prevent body collision death.
   */
  private checkCollisions(): void {
    const allSerpents = [this.player, ...this.aiSerpents];
    const headRadius = 15;

    for (const serpent of allSerpents) {
      if (serpent.dead || serpent.spawnProtectionTime > 0) continue;

      for (const other of allSerpents) {
        if (other === serpent || other.dead) continue;

        // An invulnerable opponent cannot be collided with
        if (other.spawnProtectionTime > 0) continue;

        // Broadphase: if heads are too far away from the other serpent's reach, skip!
        const maxOtherReach = other.segments.length * SEGMENT_DISTANCE + 60;
        const hdx = serpent.head.x - other.head.x;
        const hdy = serpent.head.y - other.head.y;
        if (hdx * hdx + hdy * hdy > maxOtherReach * maxOtherReach) {
          continue;
        }

        // 1. Check if serpent's head hits ANY body segment of the other serpent (i >= 1)
        let hitBody = false;
        for (let i = 1; i < other.segments.length; i++) {
          const seg = other.segments[i];
          const lethalDist = headRadius + seg.radius * 0.85;
          const sDx = Math.abs(serpent.head.x - seg.x);
          if (sDx > lethalDist) continue;
          const sDy = Math.abs(serpent.head.y - seg.y);
          if (sDy > lethalDist) continue;

          // Decisive lethal body crash:
          if (sDx * sDx + sDy * sDy < lethalDist * lethalDist) {
            this.killSerpent(serpent, other);
            hitBody = true;
            break;
          }
        }

        if (hitBody) break;

        // 2. Head-to-Head clash (both heads hit each other)
        const headDistSq = hdx * hdx + hdy * hdy;
        const clashRadius = headRadius * 1.75;
        if (headDistSq < clashRadius * clashRadius) {
          // Smaller snake dies, or tie-break favor player
          if (serpent.score < other.score) {
            this.killSerpent(serpent, other);
            break;
          } else if (other.score < serpent.score) {
            this.killSerpent(other, serpent);
          } else {
            // Equal score
            if (serpent.isPlayer) {
              this.killSerpent(other, serpent);
            } else {
              this.killSerpent(serpent, other);
              break;
            }
          }
        }
      }
    }
  }

  private killSerpent(victim: Serpent, killer: Serpent): void {
    if (victim.dead) return;
    victim.dead = true;
    soundManager.playExplosion();

    // Reward killer
    killer.kills++;
    killer.score += Math.round(victim.score * 0.45);

    if (killer.isPlayer) {
      soundManager.playKill();
      this.onMissionEvent?.('kills', 1);
      this.floatingTexts.push({
        id: `kill_${Math.random()}`,
        text: `VANQUISHED ${victim.name}!`,
        x: killer.head.x,
        y: killer.head.y - 35,
        color: '#f43f5e',
        alpha: 1,
        life: 2.0,
        size: 19,
      });
    }

    // Explode victim segments into high-value food & EXP soul remnants
    for (let sIdx = 0; sIdx < victim.segments.length; sIdx++) {
      const seg = victim.segments[sIdx];
      // Every 4th segment also becomes a glowing EXP soul orb
      const isExp = sIdx % 4 === 0;
      this.spawnFoodOrb(
        seg.x + (Math.random() - 0.5) * 20,
        seg.y + (Math.random() - 0.5) * 20,
        isExp ? 5 : 2.5,
        isExp
      );
    }

    // Drop generous clusters of EXP Soul remnants around the vanquished serpent
    for (let k = 0; k < 5; k++) {
      const expAngle = (k / 5) * Math.PI * 2;
      this.spawnFoodOrb(
        victim.head.x + Math.cos(expAngle) * 26,
        victim.head.y + Math.sin(expAngle) * 26,
        12,
        true
      );
    }

    // Particle burst
    for (let i = 0; i < 30; i++) {
      const angle = Math.random() * Math.PI * 2;
      const spd = 60 + Math.random() * 240;
      this.particles.push({
        x: victim.head.x,
        y: victim.head.y,
        vx: Math.cos(angle) * spd,
        vy: Math.sin(angle) * spd,
        life: 0.8,
        maxLife: 0.8,
        size: 4 + Math.random() * 4,
        color: victim.species.glowColor,
      });
    }

    if (victim.isPlayer) {
      this.isGameOver = true;
      this.killerName = killer.name;
      this.cameraShake = 24;
      if (this.player.score > this.bestScore) {
        this.bestScore = this.player.score;
      }
    }
  }

  /**
   * Food collection for both player AND AI serpents (so AI also feeds and grows like real players!)
   */
  private checkFoodCollection(): void {
    const p = this.player;
    const hasMagnet = this.activePowerUps.has('magnet');
    const magnetRadius = hasMagnet ? 260 : 55;
    const magnetRadiusSq = magnetRadius * magnetRadius;

    // Cache alive AIs once per tick instead of inside the food loop
    const aliveAIs = this.aiSerpents.filter((s) => !s.dead);

    for (let i = this.foodOrbs.length - 1; i >= 0; i--) {
      const food = this.foodOrbs[i];

      // 1. Player eating & magnet (Fast AABB pre-check)
      const pdx = food.x - p.head.x;
      const pdy = food.y - p.head.y;

      if (Math.abs(pdx) < magnetRadius && Math.abs(pdy) < magnetRadius) {
        const pDistSq = pdx * pdx + pdy * pdy;

        if (pDistSq < magnetRadiusSq) {
          const pullAngle = Math.atan2(-pdy, -pdx);
          food.x += Math.cos(pullAngle) * 380 * 0.016;
          food.y += Math.sin(pullAngle) * 380 * 0.016;
        }

        if (pDistSq < 784) {
          // 28^2 = 784
          this.foodOrbs.splice(i, 1);
          soundManager.playEatFood();

          p.score += food.value * 5;
          this.onMissionEvent?.('score', p.score);
          this.onMissionEvent?.('eat_food', 1);

          if (food.isExpSoul) {
            const expGained = Math.round(25 * p.species.power.expMultiplier);
            this.totalExpEarned += expGained;
            this.floatingTexts.push({
              id: `exp_${Math.random()}`,
              text: `+${expGained} EXP`,
              x: food.x,
              y: food.y,
              color: '#fbbf24',
              alpha: 1,
              life: 1.1,
            });
          }

          // Add segment growth
          if (p.score % 35 === 0 && p.segments.length < 350) {
            const last = p.segments[p.segments.length - 1];
            p.segments.push({ ...last });
          }
          continue;
        }
      }

      // 2. AI serpents eating food (Instant AABB reject)
      for (let a = 0; a < aliveAIs.length; a++) {
        const ai = aliveAIs[a];
        const adx = food.x - ai.head.x;
        if (Math.abs(adx) > 24) continue;
        const ady = food.y - ai.head.y;
        if (Math.abs(ady) > 24) continue;

        if (adx * adx + ady * ady < 576) {
          // 24^2 = 576
          this.foodOrbs.splice(i, 1);
          ai.score += food.value * 5;
          if (ai.score % 40 === 0 && ai.segments.length < 350) {
            const last = ai.segments[ai.segments.length - 1];
            ai.segments.push({ ...last });
          }
          break;
        }
      }
    }
  }

  private checkPowerUpCollection(): void {
    const p = this.player;

    for (let i = this.powerUps.length - 1; i >= 0; i--) {
      const item = this.powerUps[i];
      const dist = Math.hypot(item.x - p.head.x, item.y - p.head.y);

      if (dist < 34) {
        this.powerUps.splice(i, 1);
        soundManager.playPowerUpPickup();

        this.activePowerUps.set(item.type, {
          type: item.type,
          duration: item.duration,
          remainingTime: item.duration,
        });

        this.onMissionEvent?.('collect_powerups', 1);

        this.floatingTexts.push({
          id: `pu_${Math.random()}`,
          text: item.type.replace('_', ' ').toUpperCase(),
          x: item.x,
          y: item.y - 25,
          color: '#22d3ee',
          alpha: 1,
          life: 1.5,
          size: 16,
        });
      }
    }
  }
}
