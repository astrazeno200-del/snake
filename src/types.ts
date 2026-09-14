export type SkinRarity = 'Common' | 'Rare' | 'Epic' | 'Legendary' | 'Mythic' | 'Eldritch';

export type ControlMode = 'pc' | 'mobile';

export interface Vec2 {
  x: number;
  y: number;
}

export interface SpeciesPower {
  name: string;
  description: string;
  speedBonus?: number;
  shieldHits?: number;
  expMultiplier: number;
  boostBonus?: number;
}

export interface SpeciesConfig {
  id: string;
  name: string;
  rarity: SkinRarity;
  price: number;
  primaryColor: string;
  secondaryColor: string;
  glowColor: string;
  headStyle: 'viper' | 'dragon' | 'cyber' | 'hydra' | 'alien' | 'solar' | 'phantom';
  power: SpeciesPower;
}

export interface LeaderboardEntry {
  id: string;
  name: string;
  score: number;
  isPlayer: boolean;
}

export interface ActivePowerUp {
  type: string;
  remainingTime: number;
  duration: number;
}

export interface DailyMission {
  id: string;
  title: string;
  description: string;
  icon: string;
  type: 'score' | 'kills' | 'eat_food' | 'boost_time' | 'collect_powerups';
  target: number;
  current: number;
  rewardExp: number;
  completed: boolean;
  claimed: boolean;
}

export interface SerpentSegment {
  x: number;
  y: number;
  radius: number;
  angle: number;
}

export interface Serpent {
  id: string;
  name: string;
  isPlayer: boolean;
  species: SpeciesConfig;
  head: Vec2;
  angle: number;
  targetAngle: number;
  speed: number;
  baseSpeed: number;
  boostSpeed: number;
  isBoosting: boolean;
  boostEnergy: number;
  score: number;
  kills: number;
  segments: SerpentSegment[];
  turnSpeed: number;
  dead: boolean;
  spawnProtectionTime: number;
  currentEmoji?: { emoji: string; timer: number };
  shieldCount: number;
}

export interface FoodOrb {
  id: string;
  x: number;
  y: number;
  radius: number;
  color: string;
  value: number;
  isExpSoul?: boolean;
}

export interface PowerUpItem {
  id: string;
  x: number;
  y: number;
  type: 'energy_boost' | 'eagle_eye' | 'shield' | 'magnet';
  duration: number;
}

export interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
  color: string;
  glow?: boolean;
}

export interface FloatingText {
  id: string;
  text: string;
  x: number;
  y: number;
  color: string;
  alpha: number;
  life: number;
  size?: number;
}
