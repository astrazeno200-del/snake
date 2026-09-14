import { DailyMission } from '../types';

const MISSIONS_STORAGE_KEY = 'cosmic_viper_missions';
const MISSIONS_TIME_KEY = 'cosmic_viper_missions_timestamp';
const ROTATION_INTERVAL_MS = 10 * 60 * 1000; // 10 minutes

const MISSION_TEMPLATES: Array<Omit<DailyMission, 'id' | 'current' | 'completed' | 'claimed'>> = [
  {
    title: 'Cosmic Forager',
    description: 'Consume 60 starlight food orbs in the arena.',
    icon: '✨',
    type: 'eat_food',
    target: 60,
    rewardExp: 350,
  },
  {
    title: 'Apex Hunter',
    description: 'Defeat and destroy 3 rival serpents.',
    icon: '⚔️',
    type: 'kills',
    target: 3,
    rewardExp: 600,
  },
  {
    title: 'Interstellar Dominator',
    description: 'Reach a serpent mass score of 1,500.',
    icon: '👑',
    type: 'score',
    target: 1500,
    rewardExp: 500,
  },
  {
    title: 'Warp Speed Demon',
    description: 'Sustain thruster boost for 15 seconds.',
    icon: '⚡',
    type: 'boost_time',
    target: 15,
    rewardExp: 400,
  },
  {
    title: 'Relic Collector',
    description: 'Pick up 2 orbital power-up capsules.',
    icon: '🔮',
    type: 'collect_powerups',
    target: 2,
    rewardExp: 450,
  },
  {
    title: 'Starlight Feast',
    description: 'Absorb 120 cosmic remnants.',
    icon: '🌟',
    type: 'eat_food',
    target: 120,
    rewardExp: 650,
  },
];

export function generateNewMissions(): DailyMission[] {
  // Pick 3 random missions
  const shuffled = [...MISSION_TEMPLATES].sort(() => Math.random() - 0.5);
  const selected = shuffled.slice(0, 3).map((template, idx) => ({
    ...template,
    id: `mission_${Date.now()}_${idx}`,
    current: 0,
    completed: false,
    claimed: false,
  }));

  saveDailyMissions(selected);
  localStorage.setItem(MISSIONS_TIME_KEY, String(Date.now()));
  return selected;
}

export function getMissionsCooldownRemaining(): number {
  const savedTime = localStorage.getItem(MISSIONS_TIME_KEY);
  if (!savedTime) return 0;
  const elapsed = Date.now() - Number(savedTime);
  return Math.max(0, ROTATION_INTERVAL_MS - elapsed);
}

export function loadDailyMissions(): DailyMission[] {
  try {
    const savedTime = localStorage.getItem(MISSIONS_TIME_KEY);
    const saved = localStorage.getItem(MISSIONS_STORAGE_KEY);

    if (!savedTime || !saved) {
      return generateNewMissions();
    }

    const elapsed = Date.now() - Number(savedTime);
    if (elapsed >= ROTATION_INTERVAL_MS) {
      // Check if all were completed or expired
      return generateNewMissions();
    }

    const parsed: DailyMission[] = JSON.parse(saved);
    if (Array.isArray(parsed) && parsed.length > 0) {
      return parsed;
    }
  } catch {}

  return generateNewMissions();
}

export function saveDailyMissions(missions: DailyMission[]): void {
  try {
    localStorage.setItem(MISSIONS_STORAGE_KEY, JSON.stringify(missions));
  } catch {}
}

export function updateMissionProgress(
  missions: DailyMission[],
  type: DailyMission['type'],
  amount: number
): { updated: DailyMission[]; newCompleted: boolean } {
  let newCompleted = false;

  const updated = missions.map((m) => {
    if (m.type !== type || m.completed) return m;

    let nextCurrent = m.current;
    if (type === 'score') {
      nextCurrent = Math.max(m.current, amount);
    } else {
      nextCurrent = m.current + amount;
    }

    const isNowCompleted = nextCurrent >= m.target;
    if (isNowCompleted && !m.completed) {
      newCompleted = true;
    }

    return {
      ...m,
      current: Math.min(nextCurrent, m.target),
      completed: isNowCompleted,
    };
  });

  saveDailyMissions(updated);
  return { updated, newCompleted };
}
