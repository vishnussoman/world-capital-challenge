/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * Local Storage & Offline Progression Manager
 * Persists career stats, World Mastery (mastered & missed countries),
 * Daily World Challenge streaks, match history, and achievements offline.
 */

export interface GameHistoryEntry {
  id: string;
  timestamp: number;
  difficulty: 1 | 2 | 3 | 4;
  score: number;
  correctAnswers: number;
  totalQuestions: number;
  accuracy: number;
  mode: 'country_then_capital' | 'country_only' | 'capital_only' | 'daily_challenge';
}

export interface Achievement {
  id: string;
  title: string;
  description: string;
  icon: string;
  unlocked: boolean;
  unlockedAt?: number;
}

export interface DailyChallengeRecord {
  dateKey: string;
  score: number;
  correct: number;
  total: number;
  accuracy: number;
  grade: string;
}

export interface RoundMasteryOutcome {
  countryId: string;
  passed: boolean;
}

export interface PlayerStats {
  totalGames: number;
  totalQuestions: number;
  totalCorrect: number;
  longestStreak: number;
  currentStreak: number;
  highestUnlockedStage: 1 | 2 | 3 | 4;
  highScores: Record<1 | 2 | 3 | 4, number>;
  history: GameHistoryEntry[];
  achievements: Achievement[];
  masteredCountryIds: string[];
  missedCountryIds: string[];
  dailyStreak: number;
  bestDailyStreak: number;
  lastDailyDate: string | null;
  dailyResults: Record<string, DailyChallengeRecord>;
}

export const STAGE_UNLOCK_ACCURACY: Record<2 | 3 | 4, number> = {
  2: 70, // Complete Voyager with 70%+ accuracy to unlock Explorer
  3: 75, // Complete Explorer with 75%+ accuracy to unlock Navigator
  4: 80  // Complete Navigator with 80%+ accuracy to unlock Atlas Legend
};

const DEFAULT_ACHIEVEMENTS: Achievement[] = [
  {
    id: 'first_quiz',
    title: 'First Voyage',
    description: 'Complete your first geography quiz match',
    icon: '🧭',
    unlocked: false
  },
  {
    id: 'daily_challenger',
    title: 'Daily Explorer',
    description: 'Complete your first Daily World Challenge',
    icon: '📅',
    unlocked: false
  },
  {
    id: 'streak_5',
    title: 'On a Roll',
    description: 'Achieve a 5-question answering streak',
    icon: '🔥',
    unlocked: false
  },
  {
    id: 'streak_10',
    title: 'Unstoppable Mind',
    description: 'Achieve a 10-question answering streak',
    icon: '⚡',
    unlocked: false
  },
  {
    id: 'score_1000',
    title: 'Grand Cartographer',
    description: 'Score over 1,000 points in a single match',
    icon: '🗺️',
    unlocked: false
  },
  {
    id: 'master_conqueror',
    title: 'Atlas Legend',
    description: 'Score over 1,500 points on the Atlas Legend stage',
    icon: '👑',
    unlocked: false
  },
  {
    id: 'perfect_round',
    title: 'Perfectionist',
    description: 'Answer 100% of questions correctly in a full match',
    icon: '🎯',
    unlocked: false
  },
  {
    id: 'world_25',
    title: 'Atlas Collector',
    description: 'Master 25 different countries across the globe',
    icon: '🌍',
    unlocked: false
  }
];

const STORAGE_KEY = 'wcc_player_statistics_v1';

/**
 * Returns local calendar date key in YYYY-MM-DD format.
 */
export function getTodayDateKey(date: Date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function getYesterdayDateKey(): string {
  const d = new Date();
  d.setDate(d.getDate() - 1);
  return getTodayDateKey(d);
}

function createEmptyStats(): PlayerStats {
  return {
    totalGames: 0,
    totalQuestions: 0,
    totalCorrect: 0,
    longestStreak: 0,
    currentStreak: 0,
    highestUnlockedStage: 1,
    highScores: { 1: 0, 2: 0, 3: 0, 4: 0 },
    history: [],
    achievements: DEFAULT_ACHIEVEMENTS.map(a => ({ ...a, unlocked: false, unlockedAt: undefined })),
    masteredCountryIds: [],
    missedCountryIds: [],
    dailyStreak: 0,
    bestDailyStreak: 0,
    lastDailyDate: null,
    dailyResults: {}
  };
}

export function loadPlayerStats(): PlayerStats {
  if (typeof window === 'undefined') {
    return createEmptyStats();
  }

  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return createEmptyStats();
    }

    const parsed = JSON.parse(raw);
    const mergedAchievements = DEFAULT_ACHIEVEMENTS.map(def => {
      const existing = parsed.achievements?.find((a: Achievement) => a.id === def.id);
      return existing ? { ...def, unlocked: Boolean(existing.unlocked), unlockedAt: existing.unlockedAt } : { ...def };
    });

    // Reset active dailyStreak to 0 if player missed yesterday and hasn't played today
    const todayKey = getTodayDateKey();
    const yesterdayKey = getYesterdayDateKey();
    const lastDailyDate: string | null = parsed.lastDailyDate || null;
    const rawDailyStreak: number = parsed.dailyStreak || 0;
    const activeDailyStreak =
      lastDailyDate === todayKey || lastDailyDate === yesterdayKey ? rawDailyStreak : 0;

    const highScores: Record<1 | 2 | 3 | 4, number> = {
      1: parsed.highScores?.[1] || 0,
      2: parsed.highScores?.[2] || 0,
      3: parsed.highScores?.[3] || 0,
      4: parsed.highScores?.[4] || 0
    };

    // Preserve backwards compatibility if returning player already has scores in higher stages
    let derivedUnlocked: 1 | 2 | 3 | 4 = 1;
    if (highScores[4] > 0) derivedUnlocked = 4;
    else if (highScores[3] > 0) derivedUnlocked = 3;
    else if (highScores[2] > 0) derivedUnlocked = 2;

    const storedUnlocked = Number(parsed.highestUnlockedStage);
    const highestUnlockedStage = Math.min(
      4,
      Math.max(1, Number.isFinite(storedUnlocked) ? storedUnlocked : 1, derivedUnlocked)
    ) as 1 | 2 | 3 | 4;

    return {
      totalGames: parsed.totalGames || 0,
      totalQuestions: parsed.totalQuestions || 0,
      totalCorrect: parsed.totalCorrect || 0,
      longestStreak: parsed.longestStreak || 0,
      currentStreak: parsed.currentStreak || 0,
      highestUnlockedStage,
      highScores,
      history: Array.isArray(parsed.history) ? parsed.history : [],
      achievements: mergedAchievements,
      masteredCountryIds: Array.isArray(parsed.masteredCountryIds) ? parsed.masteredCountryIds : [],
      missedCountryIds: Array.isArray(parsed.missedCountryIds) ? parsed.missedCountryIds : [],
      dailyStreak: activeDailyStreak,
      bestDailyStreak: parsed.bestDailyStreak || activeDailyStreak,
      lastDailyDate,
      dailyResults: parsed.dailyResults && typeof parsed.dailyResults === 'object' ? parsed.dailyResults : {}
    };
  } catch {
    return createEmptyStats();
  }
}

export function savePlayerStats(stats: PlayerStats) {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(stats));
  } catch (err) {
    console.warn('Failed to save player stats', err);
  }
}

export function recordGameSession(
  difficulty: 1 | 2 | 3 | 4,
  score: number,
  correct: number,
  total: number,
  maxStreakAchieved: number,
  mode: GameHistoryEntry['mode'],
  roundOutcomes: RoundMasteryOutcome[] = [],
  options?: { isDailyChallenge?: boolean; isReviewDrill?: boolean; dailyDateKey?: string; grade?: string }
): { newAchievements: Achievement[]; newlyUnlockedStage: 2 | 3 | 4 | null; stats: PlayerStats } {
  const stats = loadPlayerStats();

  const accuracy = total > 0 ? Math.round((correct / total) * 100) : 0;

  const newEntry: GameHistoryEntry = {
    id: `game_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
    timestamp: Date.now(),
    difficulty,
    score,
    correctAnswers: correct,
    totalQuestions: total,
    accuracy,
    mode
  };

  stats.totalGames += 1;
  stats.totalQuestions += total;
  stats.totalCorrect += correct;
  stats.longestStreak = Math.max(stats.longestStreak, maxStreakAchieved);
  if (!options?.isDailyChallenge) {
    stats.highScores[difficulty] = Math.max(stats.highScores[difficulty] || 0, score);
  }
  stats.history.unshift(newEntry);
  if (stats.history.length > 30) {
    stats.history = stats.history.slice(0, 30);
  }

  // Evaluate sequential stage unlock (requires completing current frontier stage at threshold accuracy)
  let newlyUnlockedStage: 2 | 3 | 4 | null = null;
  if (
    !options?.isDailyChallenge &&
    !options?.isReviewDrill &&
    roundOutcomes.length >= 5 &&
    difficulty === stats.highestUnlockedStage &&
    difficulty < 4
  ) {
    const nextStage = (difficulty + 1) as 2 | 3 | 4;
    const requiredAccuracy = STAGE_UNLOCK_ACCURACY[nextStage];
    if (accuracy >= requiredAccuracy) {
      stats.highestUnlockedStage = nextStage;
      newlyUnlockedStage = nextStage;
    }
  }

  // Update Country Mastery & Missed lists
  const masteredSet = new Set(stats.masteredCountryIds);
  const missedSet = new Set(stats.missedCountryIds);
  for (const outcome of roundOutcomes) {
    if (outcome.passed) {
      masteredSet.add(outcome.countryId);
      missedSet.delete(outcome.countryId);
    } else if (!masteredSet.has(outcome.countryId)) {
      missedSet.add(outcome.countryId);
    }
  }
  stats.masteredCountryIds = Array.from(masteredSet);
  stats.missedCountryIds = Array.from(missedSet);

  // Update Daily Challenge record & streak
  if (options?.isDailyChallenge) {
    const dateKey = options.dailyDateKey || getTodayDateKey();
    const yesterdayKey = getYesterdayDateKey();
    const alreadyPlayedToday = Boolean(stats.dailyResults[dateKey]);

    if (!alreadyPlayedToday) {
      if (stats.lastDailyDate === yesterdayKey) {
        stats.dailyStreak = (stats.dailyStreak || 0) + 1;
      } else {
        stats.dailyStreak = 1;
      }
      stats.bestDailyStreak = Math.max(stats.bestDailyStreak || 0, stats.dailyStreak);
      stats.lastDailyDate = dateKey;
      stats.dailyResults[dateKey] = {
        dateKey,
        score,
        correct,
        total,
        accuracy,
        grade: options.grade || 'B'
      };

      // Trim daily results to last 60 days to keep localStorage lightweight
      const keys = Object.keys(stats.dailyResults).sort();
      if (keys.length > 60) {
        for (const k of keys.slice(0, keys.length - 60)) {
          delete stats.dailyResults[k];
        }
      }
    }
  }

  // Check achievements
  const newlyUnlocked: Achievement[] = [];

  const unlock = (id: string) => {
    const ach = stats.achievements.find(a => a.id === id);
    if (ach && !ach.unlocked) {
      ach.unlocked = true;
      ach.unlockedAt = Date.now();
      newlyUnlocked.push(ach);
    }
  };

  unlock('first_quiz');
  if (options?.isDailyChallenge) unlock('daily_challenger');
  if (maxStreakAchieved >= 5) unlock('streak_5');
  if (maxStreakAchieved >= 10) unlock('streak_10');
  if (score >= 1000) unlock('score_1000');
  if (!options?.isDailyChallenge && difficulty === 4 && score >= 1500) unlock('master_conqueror');
  if (total >= 5 && correct === total) unlock('perfect_round');
  if (stats.masteredCountryIds.length >= 25) unlock('world_25');

  savePlayerStats(stats);
  return { newAchievements: newlyUnlocked, newlyUnlockedStage, stats };
}

/**
 * Applies rewarded bonus points (e.g. 2x Match Score) to the most recently saved
 * match entry without double-counting totalGames or questions.
 */
export function applyBonusPointsToLatestSession(
  difficulty: 1 | 2 | 3 | 4,
  bonusPoints: number,
  options?: { isDailyChallenge?: boolean; dailyDateKey?: string }
): { newAchievements: Achievement[]; stats: PlayerStats } {
  const stats = loadPlayerStats();
  if (bonusPoints <= 0) {
    return { newAchievements: [], stats };
  }

  let updatedScore = bonusPoints;
  if (stats.history.length > 0) {
    stats.history[0] = {
      ...stats.history[0],
      score: stats.history[0].score + bonusPoints
    };
    updatedScore = stats.history[0].score;
  }

  if (options?.isDailyChallenge) {
    const dateKey = options.dailyDateKey || getTodayDateKey();
    if (stats.dailyResults[dateKey]) {
      stats.dailyResults[dateKey] = {
        ...stats.dailyResults[dateKey],
        score: stats.dailyResults[dateKey].score + bonusPoints
      };
    }
  } else {
    stats.highScores[difficulty] = Math.max(stats.highScores[difficulty] || 0, updatedScore);
  }

  const newlyUnlocked: Achievement[] = [];
  const unlock = (id: string) => {
    const ach = stats.achievements.find(a => a.id === id);
    if (ach && !ach.unlocked) {
      ach.unlocked = true;
      ach.unlockedAt = Date.now();
      newlyUnlocked.push(ach);
    }
  };

  if (updatedScore >= 1000) unlock('score_1000');
  if (!options?.isDailyChallenge && difficulty === 4 && updatedScore >= 1500) {
    unlock('master_conqueror');
  }

  savePlayerStats(stats);
  return { newAchievements: newlyUnlocked, stats };
}

export function resetPlayerStats(): PlayerStats {
  const fresh = createEmptyStats();
  savePlayerStats(fresh);
  return fresh;
}
