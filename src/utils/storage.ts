/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * 
 * Local Storage & Offline Statistics Manager
 * Emulates Android Room Database / Jetpack DataStore locally for offline stats.
 */

export interface GameHistoryEntry {
  id: string;
  timestamp: number;
  difficulty: 1 | 2 | 3 | 4;
  score: number;
  correctAnswers: number;
  totalQuestions: number;
  accuracy: number;
  mode: 'country_then_capital' | 'country_only' | 'capital_only';
}

export interface Achievement {
  id: string;
  title: string;
  description: string;
  icon: string;
  unlocked: boolean;
  unlockedAt?: number;
}

export interface PlayerStats {
  totalGames: number;
  totalQuestions: number;
  totalCorrect: number;
  longestStreak: number;
  currentStreak: number;
  highScores: Record<1 | 2 | 3 | 4, number>;
  history: GameHistoryEntry[];
  achievements: Achievement[];
}

const DEFAULT_ACHIEVEMENTS: Achievement[] = [
  {
    id: 'first_quiz',
    title: 'First Voyage',
    description: 'Complete your first geography quiz game',
    icon: '🧭',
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
    title: 'World Master',
    description: 'Score over 1,500 points on World Master difficulty',
    icon: '👑',
    unlocked: false
  },
  {
    id: 'perfect_round',
    title: 'Perfectionist',
    description: 'Answer 100% of questions correctly in a full 10-round game',
    icon: '🎯',
    unlocked: false
  }
];

const STORAGE_KEY = 'wcc_player_statistics_v1';

export function loadPlayerStats(): PlayerStats {
  if (typeof window === 'undefined') {
    return {
      totalGames: 0,
      totalQuestions: 0,
      totalCorrect: 0,
      longestStreak: 0,
      currentStreak: 0,
      highScores: { 1: 0, 2: 0, 3: 0, 4: 0 },
      history: [],
      achievements: DEFAULT_ACHIEVEMENTS
    };
  }

  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return {
        totalGames: 0,
        totalQuestions: 0,
        totalCorrect: 0,
        longestStreak: 0,
        currentStreak: 0,
        highScores: { 1: 0, 2: 0, 3: 0, 4: 0 },
        history: [],
        achievements: DEFAULT_ACHIEVEMENTS
      };
    }

    const parsed = JSON.parse(raw);
    // Ensure all default achievements exist in stored profile
    const mergedAchievements = DEFAULT_ACHIEVEMENTS.map(def => {
      const existing = parsed.achievements?.find((a: Achievement) => a.id === def.id);
      return existing || def;
    });

    return {
      totalGames: parsed.totalGames || 0,
      totalQuestions: parsed.totalQuestions || 0,
      totalCorrect: parsed.totalCorrect || 0,
      longestStreak: parsed.longestStreak || 0,
      currentStreak: parsed.currentStreak || 0,
      highScores: {
        1: parsed.highScores?.[1] || 0,
        2: parsed.highScores?.[2] || 0,
        3: parsed.highScores?.[3] || 0,
        4: parsed.highScores?.[4] || 0
      },
      history: parsed.history || [],
      achievements: mergedAchievements
    };
  } catch {
    return {
      totalGames: 0,
      totalQuestions: 0,
      totalCorrect: 0,
      longestStreak: 0,
      currentStreak: 0,
      highScores: { 1: 0, 2: 0, 3: 0, 4: 0 },
      history: [],
      achievements: DEFAULT_ACHIEVEMENTS
    };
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
  mode: GameHistoryEntry['mode']
): { newAchievements: Achievement[]; stats: PlayerStats } {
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
  stats.highScores[difficulty] = Math.max(stats.highScores[difficulty] || 0, score);
  stats.history.unshift(newEntry);
  if (stats.history.length > 30) {
    stats.history = stats.history.slice(0, 30);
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
  if (maxStreakAchieved >= 5) unlock('streak_5');
  if (maxStreakAchieved >= 10) unlock('streak_10');
  if (score >= 1000) unlock('score_1000');
  if (difficulty === 4 && score >= 1500) unlock('master_conqueror');
  if (total >= 10 && correct === total) unlock('perfect_round');

  savePlayerStats(stats);
  return { newAchievements: newlyUnlocked, stats };
}

export function resetPlayerStats(): PlayerStats {
  const fresh: PlayerStats = {
    totalGames: 0,
    totalQuestions: 0,
    totalCorrect: 0,
    longestStreak: 0,
    currentStreak: 0,
    highScores: { 1: 0, 2: 0, 3: 0, 4: 0 },
    history: [],
    achievements: DEFAULT_ACHIEVEMENTS.map(a => ({ ...a, unlocked: false, unlockedAt: undefined }))
  };
  savePlayerStats(fresh);
  return fresh;
}
