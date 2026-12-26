/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * Quiz Screen Component
 * Supports Standard Quizzes (with Region Focus), Daily World Challenge (5-nation
 * date-seeded run), and Missed-Nation Review drills — with zero spoilers,
 * keyboard shortcuts, Shareable Result Card, and Rewarded Free Hints.
 */

import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  CountryGeoFeature,
  COUNTRIES_DATA,
  ContinentFilter,
  DIFFICULTY_CONFIG,
  getDailyChallengeCountries
} from '../data/geoData';
import { InteractiveMap } from './InteractiveMap';
import { soundManager } from '../utils/soundEffects';
import {
  Achievement,
  applyBonusPointsToLatestSession,
  getTodayDateKey,
  PlayerStats,
  recordGameSession,
  RoundMasteryOutcome,
  STAGE_UNLOCK_ACCURACY
} from '../utils/storage';
import { adManager } from '../utils/adManager';
import confetti from 'canvas-confetti';
import {
  ArrowLeft,
  Flame,
  Clock,
  Sparkles,
  RotateCcw,
  Home,
  CheckCircle2,
  XCircle,
  Lightbulb,
  Award,
  Crosshair,
  PlayCircle,
  Share2,
  Check,
  Calendar,
  Target,
  Unlock,
  ArrowRight,
  Lock
} from 'lucide-react';

interface QuizScreenProps {
  difficulty: 1 | 2 | 3 | 4;
  gameMode: 'dual' | 'country_only' | 'capital_only';
  region?: ContinentFilter;
  isDailyChallenge?: boolean;
  initialCountry?: CountryGeoFeature | null;
  highestUnlockedStage?: 1 | 2 | 3 | 4;
  onExit: () => void;
  onStatsUpdated: (stats: PlayerStats) => void;
  onAdvanceToStage?: (nextStage: 1 | 2 | 3 | 4) => void;
}

type QuizStage = 'country_quiz' | 'capital_quiz' | 'summary';

interface QuestionRecord {
  country: CountryGeoFeature;
  countryAnsweredCorrectly?: boolean;
  capitalAnsweredCorrectly?: boolean;
  userCountryChoice?: string;
  userCapitalChoice?: string;
}

const MODE_LABELS: Record<'dual' | 'country_only' | 'capital_only', string> = {
  dual: '2-Stage Combo',
  country_only: 'Country Only',
  capital_only: 'Capital Only'
};

export const QuizScreen: React.FC<QuizScreenProps> = ({
  difficulty,
  gameMode,
  region = 'All',
  isDailyChallenge = false,
  initialCountry = null,
  highestUnlockedStage = 1,
  onExit,
  onStatsUpdated,
  onAdvanceToStage
}) => {
  const effectiveDifficulty: 1 | 2 | 3 | 4 = isDailyChallenge ? 2 : difficulty;
  const effectiveMode: 'dual' | 'country_only' | 'capital_only' = isDailyChallenge ? 'dual' : gameMode;
  const diffConfig = DIFFICULTY_CONFIG[effectiveDifficulty];

  // Question Deck & Active Drill State
  const [deck, setDeck] = useState<CountryGeoFeature[]>([]);
  const [isReviewDrill, setIsReviewDrill] = useState(false);
  const [roundIndex, setRoundIndex] = useState(0);
  const [stage, setStage] = useState<QuizStage>('country_quiz');

  // Score & Gameplay State
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [maxStreak, setMaxStreak] = useState(0);
  const [history, setHistory] = useState<QuestionRecord[]>([]);
  const [unlockedAchievements, setUnlockedAchievements] = useState<Achievement[]>([]);
  const [unlockedStage, setUnlockedStage] = useState<2 | 3 | 4 | null>(null);
  const [shareCopied, setShareCopied] = useState(false);

  // Current Question Data
  const totalRounds = Math.max(deck.length, 1);
  const currentCountry = deck[roundIndex];
  const [countryOptions, setCountryOptions] = useState<string[]>([]);
  const [capitalOptions, setCapitalOptions] = useState<string[]>([]);

  // Selection & Feedback States
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  const [isAnswerCorrect, setIsAnswerCorrect] = useState<boolean | null>(null);
  const [lastPointsEarned, setLastPointsEarned] = useState<number>(0);
  const [isAnsweringLocked, setIsAnsweringLocked] = useState(false);
  const [dualStageChoice, setDualStageChoice] = useState<{ isCorrect: boolean; choice: string } | null>(null);
  const [confirmExit, setConfirmExit] = useState(false);

  // Timer, Hints & Rewarded Ad state
  const [timeLeft, setTimeLeft] = useState<number>(diffConfig.timePerQuestion);
  const [hintsRevealed, setHintsRevealed] = useState(0);
  const [freeHintsUsed, setFreeHintsUsed] = useState(0);
  const [reviveUsed, setReviveUsed] = useState(false);
  const [reviveOfferActive, setReviveOfferActive] = useState(false);
  const [eliminatedOptions, setEliminatedOptions] = useState<string[]>([]);
  const [scoreDoubled, setScoreDoubled] = useState(false);
  const [adNotice, setAdNotice] = useState<string | null>(null);
  const [isWatchingAd, setIsWatchingAd] = useState(false);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [isZenMode, setIsZenMode] = useState(false);
  const [isLockingOn, setIsLockingOn] = useState(false);
  const timerRef = useRef<number | null>(null);
  const advanceTimeoutRef = useRef<number | null>(null);
  const adNoticeTimeoutRef = useRef<number | null>(null);
  const streakBeforeMissRef = useRef<number>(0);
  const pendingAdvanceRef = useRef<(() => void) | null>(null);

  const clearPendingTimers = useCallback(() => {
    if (timerRef.current !== null) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
    if (advanceTimeoutRef.current !== null) {
      clearTimeout(advanceTimeoutRef.current);
      advanceTimeoutRef.current = null;
    }
    if (adNoticeTimeoutRef.current !== null) {
      clearTimeout(adNoticeTimeoutRef.current);
      adNoticeTimeoutRef.current = null;
    }
    pendingAdvanceRef.current = null;
  }, []);

  const showTempAdNotice = useCallback((message: string) => {
    setAdNotice(message);
    if (adNoticeTimeoutRef.current !== null) {
      clearTimeout(adNoticeTimeoutRef.current);
    }
    adNoticeTimeoutRef.current = window.setTimeout(() => {
      setAdNotice(null);
      adNoticeTimeoutRef.current = null;
    }, 3000);
  }, []);

  // Ensure all active intervals and delayed transitions are cancelled on unmount
  useEffect(() => {
    return () => clearPendingTimers();
  }, [clearPendingTimers]);

  const buildShuffledDeck = useCallback(
    (leadCountry?: CountryGeoFeature | null) => {
      if (isDailyChallenge) {
        return getDailyChallengeCountries(getTodayDateKey());
      }

      const regionPool =
        region === 'All'
          ? COUNTRIES_DATA
          : COUNTRIES_DATA.filter(c => c.continent === region);

      const difficultyFiltered = regionPool.filter(c => c.difficulty <= effectiveDifficulty);
      const pool =
        difficultyFiltered.length >= Math.min(10, regionPool.length)
          ? difficultyFiltered
          : regionPool.length > 0
          ? regionPool
          : COUNTRIES_DATA;

      const targetSize = Math.min(10, pool.length);

      if (leadCountry) {
        const rest = pool
          .filter(c => c.id !== leadCountry.id)
          .sort(() => Math.random() - 0.5)
          .slice(0, Math.max(0, targetSize - 1));
        return [leadCountry, ...rest];
      }

      return [...pool].sort(() => Math.random() - 0.5).slice(0, targetSize);
    },
    [effectiveDifficulty, region, isDailyChallenge]
  );

  // Initialize deck when mode/difficulty/region changes
  useEffect(() => {
    setDeck(buildShuffledDeck(initialCountry));
    setIsReviewDrill(false);
    setRoundIndex(0);
    setScore(0);
    setStreak(0);
    setMaxStreak(0);
    setHistory([]);
    setUnlockedAchievements([]);
    setUnlockedStage(null);
    setShareCopied(false);
    setDualStageChoice(null);
    setFreeHintsUsed(0);
    setReviveUsed(false);
    setReviveOfferActive(false);
    setEliminatedOptions([]);
    setScoreDoubled(false);
    setAdNotice(null);
    setConfirmExit(false);
    setStage(effectiveMode === 'capital_only' ? 'capital_quiz' : 'country_quiz');
  }, [effectiveDifficulty, effectiveMode, region, isDailyChallenge, initialCountry, buildShuffledDeck]);

  // Generate 4 unique, regionally plausible multiple-choice options
  const setupOptions = useCallback(() => {
    if (!currentCountry) return;

    if (stage === 'country_quiz') {
      const others = COUNTRIES_DATA.filter(c => c.id !== currentCountry.id);
      const sameContinent = others.filter(c => c.continent === currentCountry.continent);
      const distractorPool = sameContinent.length >= 3 ? sameContinent : others;
      const shuffledDistractors = [...distractorPool].sort(() => Math.random() - 0.5);

      const optionSet = new Set<string>([currentCountry.name]);
      for (const d of shuffledDistractors) {
        if (optionSet.size >= 4) break;
        optionSet.add(d.name);
      }
      if (optionSet.size < 4) {
        for (const o of others) {
          if (optionSet.size >= 4) break;
          optionSet.add(o.name);
        }
      }
      setCountryOptions([...optionSet].sort(() => Math.random() - 0.5));
    } else if (stage === 'capital_quiz') {
      const others = COUNTRIES_DATA.filter(c => c.id !== currentCountry.id);
      const sameContinent = others.filter(c => c.continent === currentCountry.continent);
      const distractorPool = sameContinent.length >= 3 ? sameContinent : others;
      const shuffledDistractors = [...distractorPool].sort(() => Math.random() - 0.5);

      const optionSet = new Set<string>([currentCountry.capital]);
      for (const d of shuffledDistractors) {
        if (optionSet.size >= 4) break;
        optionSet.add(d.capital);
      }
      if (optionSet.size < 4) {
        for (const o of others) {
          if (optionSet.size >= 4) break;
          optionSet.add(o.capital);
        }
      }
      setCapitalOptions([...optionSet].sort(() => Math.random() - 0.5));
    }

    setSelectedAnswer(null);
    setIsAnswerCorrect(null);
    setLastPointsEarned(0);
    setIsAnsweringLocked(false);
    setHintsRevealed(0);
    setFreeHintsUsed(0);
    setReviveOfferActive(false);
    setEliminatedOptions([]);
    setAdNotice(null);
    setTimeLeft(diffConfig.timePerQuestion);

    // 1.4s grace period while camera flies and locks on target country
    setIsLockingOn(true);
    const lockTimer = setTimeout(() => {
      setIsLockingOn(false);
    }, 1400);

    return () => clearTimeout(lockTimer);
  }, [currentCountry, stage, diffConfig.timePerQuestion]);

  useEffect(() => {
    if (stage !== 'summary') {
      return setupOptions();
    }
  }, [roundIndex, stage, setupOptions]);

  // Countdown Timer with Camera Lock-On Grace Period, Zen Mode, Exit Guard & Rewarded Ad pause
  useEffect(() => {
    if (stage === 'summary' || isAnsweringLocked || isZenMode || isLockingOn || isWatchingAd || confirmExit) return;

    timerRef.current = window.setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          clearInterval(timerRef.current!);
          handleAnswerRef.current('TIME_OUT');
          return 0;
        }
        if (prev <= 5) {
          soundManager.playTick();
        }
        return prev - 1;
      });
    }, 1000);

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [roundIndex, stage, isAnsweringLocked, isZenMode, isLockingOn, isWatchingAd, confirmExit]);

  // Answer handler (computes exact nextScore & nextMaxStreak to avoid final-round closure staleness)
  const handleAnswer = (choice: string) => {
    if (isAnsweringLocked || !currentCountry) return;
    setIsAnsweringLocked(true);
    setConfirmExit(false);
    if (timerRef.current) clearInterval(timerRef.current);

    setSelectedAnswer(choice);

    const isCountryPhase = stage === 'country_quiz';
    const correctAnswer = isCountryPhase ? currentCountry.name : currentCountry.capital;
    const isCorrect = choice === correctAnswer;
    setIsAnswerCorrect(isCorrect);

    let nextScore = score;
    let nextMaxStreak = maxStreak;

    if (isCorrect) {
      soundManager.playCorrect();
      const newStreak = streak + 1;
      setStreak(newStreak);
      nextMaxStreak = Math.max(maxStreak, newStreak);
      setMaxStreak(nextMaxStreak);

      const streakMultiplier = 1 + Math.min(newStreak - 1, 5) * 0.25;
      const speedBonus = isZenMode ? 0 : timeLeft * 4;
      const paidHints = Math.max(0, hintsRevealed - freeHintsUsed);
      const hintPenalty = paidHints * diffConfig.hintCost;
      const roundScore = Math.max(
        Math.round((diffConfig.pointsPerCorrect + speedBonus - hintPenalty) * streakMultiplier),
        25
      );
      setLastPointsEarned(roundScore);
      nextScore = score + roundScore;
      setScore(nextScore);
    } else {
      soundManager.playWrong();
      setLastPointsEarned(0);
      streakBeforeMissRef.current = streak;
    }

    const offerRevive = !isCorrect && !reviveUsed && (streak >= 1 || choice === 'TIME_OUT');

    if (advanceTimeoutRef.current !== null) {
      clearTimeout(advanceTimeoutRef.current);
      advanceTimeoutRef.current = null;
    }

    const proceed = () => {
      advanceTimeoutRef.current = null;
      pendingAdvanceRef.current = null;
      setReviveOfferActive(false);
      if (!isCorrect) {
        setStreak(0);
      }
      if (isCountryPhase) {
        if (effectiveMode === 'dual') {
          setDualStageChoice({ isCorrect, choice });
          setStage('capital_quiz');
        } else {
          advanceRound(isCorrect, choice, undefined, undefined, nextScore, nextMaxStreak);
        }
      } else {
        if (effectiveMode === 'dual') {
          advanceRound(
            dualStageChoice?.isCorrect,
            dualStageChoice?.choice,
            isCorrect,
            choice,
            nextScore,
            nextMaxStreak
          );
          setDualStageChoice(null);
        } else {
          advanceRound(undefined, undefined, isCorrect, choice, nextScore, nextMaxStreak);
        }
      }
    };

    if (offerRevive) {
      setReviveOfferActive(true);
      pendingAdvanceRef.current = proceed;
      advanceTimeoutRef.current = window.setTimeout(proceed, 4500);
    } else {
      if (!isCorrect) {
        setStreak(0);
      }
      advanceTimeoutRef.current = window.setTimeout(proceed, 1600);
    }
  };

  const advanceRound = (
    countryCorrect: boolean | undefined,
    userCountryChoice: string | undefined,
    capitalCorrect: boolean | undefined,
    userCapitalChoice: string | undefined,
    latestScore: number,
    latestMaxStreak: number
  ) => {
    const record: QuestionRecord = {
      country: currentCountry,
      countryAnsweredCorrectly: countryCorrect,
      userCountryChoice,
      capitalAnsweredCorrectly: capitalCorrect,
      userCapitalChoice
    };

    const nextHistory = [...history, record];
    setHistory(nextHistory);

    if (roundIndex + 1 < deck.length) {
      setRoundIndex(prev => prev + 1);
      setStage(effectiveMode === 'capital_only' ? 'capital_quiz' : 'country_quiz');
    } else {
      finishGame(nextHistory, latestScore, latestMaxStreak);
    }
  };

  const finishGame = (
    finalHistory: QuestionRecord[],
    finalScore: number,
    finalMaxStreak: number
  ) => {
    setStage('summary');
    soundManager.playVictory();

    const totalAnswered = finalHistory.length * (effectiveMode === 'dual' ? 2 : 1);
    let correctCount = 0;
    const masteryOutcomes: RoundMasteryOutcome[] = [];

    finalHistory.forEach(h => {
      if (effectiveMode === 'dual') {
        if (h.countryAnsweredCorrectly) correctCount++;
        if (h.capitalAnsweredCorrectly) correctCount++;
        masteryOutcomes.push({
          countryId: h.country.id,
          passed: Boolean(h.countryAnsweredCorrectly && h.capitalAnsweredCorrectly)
        });
      } else if (effectiveMode === 'country_only') {
        if (h.countryAnsweredCorrectly) correctCount++;
        masteryOutcomes.push({
          countryId: h.country.id,
          passed: Boolean(h.countryAnsweredCorrectly)
        });
      } else {
        if (h.capitalAnsweredCorrectly) correctCount++;
        masteryOutcomes.push({
          countryId: h.country.id,
          passed: Boolean(h.capitalAnsweredCorrectly)
        });
      }
    });

    const accuracy = totalAnswered > 0 ? Math.round((correctCount / totalAnswered) * 100) : 0;
    let grade = 'C';
    if (accuracy >= 90) grade = 'S';
    else if (accuracy >= 80) grade = 'A';
    else if (accuracy >= 65) grade = 'B';

    // Trigger celebratory confetti
    if (finalScore >= 600 || accuracy >= 70) {
      try {
        confetti({
          particleCount: 80,
          spread: 70,
          origin: { y: 0.6 }
        });
      } catch {
        // no-op
      }
    }

    const storageMode = isDailyChallenge
      ? 'daily_challenge'
      : effectiveMode === 'dual'
      ? 'country_then_capital'
      : effectiveMode === 'country_only'
      ? 'country_only'
      : 'capital_only';

    const { newAchievements, newlyUnlockedStage, stats } = recordGameSession(
      effectiveDifficulty,
      finalScore,
      correctCount,
      totalAnswered,
      finalMaxStreak,
      storageMode,
      masteryOutcomes,
      {
        isDailyChallenge: isDailyChallenge && !isReviewDrill,
        isReviewDrill,
        dailyDateKey: getTodayDateKey(),
        grade
      }
    );
    setUnlockedAchievements(newAchievements);
    setUnlockedStage(newlyUnlockedStage);
    onStatsUpdated(stats);

    // Extra celebratory confetti burst when unlocking a brand-new stage
    if (newlyUnlockedStage) {
      try {
        confetti({
          particleCount: 110,
          spread: 95,
          origin: { y: 0.55 }
        });
      } catch {
        // no-op
      }
    }

    // Advance post-match interstitial frequency counter
    adManager.recordCompletedMatch();
  };

  // Reveal next hint (costs points)
  const useHint = () => {
    if (hintsRevealed >= diffConfig.maxHints || !currentCountry || isAnsweringLocked || isWatchingAd) return;
    soundManager.playClick();
    setHintsRevealed(prev => prev + 1);
  };

  // Reveal next hint via opt-in Rewarded Ad (0 point penalty, pauses timer)
  const useRewardedHint = async () => {
    if (hintsRevealed >= diffConfig.maxHints || !currentCountry || isAnsweringLocked || isWatchingAd) return;
    soundManager.playClick();
    setIsWatchingAd(true);
    try {
      const result = await adManager.showRewardedAd('Free Hint (0 pt penalty)');
      if (result === 'earned') {
        soundManager.playCorrect();
        setHintsRevealed(prev => prev + 1);
        setFreeHintsUsed(prev => prev + 1);
      } else if (result === 'unavailable') {
        showTempAdNotice('Ad unavailable right now — try offline hint');
      }
    } finally {
      setIsWatchingAd(false);
    }
  };

  // Once-per-match Rewarded Ad revive on wrong answer or timeout (keeps streak + removes a wrong option)
  const handleReviveWithAd = async () => {
    if (!reviveOfferActive || reviveUsed || isWatchingAd || !currentCountry) return;
    soundManager.playClick();
    if (advanceTimeoutRef.current !== null) {
      clearTimeout(advanceTimeoutRef.current);
      advanceTimeoutRef.current = null;
    }

    const label =
      streakBeforeMissRef.current > 0
        ? `Retry & Keep ${streakBeforeMissRef.current}x Streak`
        : 'Retry This Question';

    setIsWatchingAd(true);
    try {
      const result = await adManager.showRewardedAd(label);
      if (result === 'earned') {
        soundManager.playCorrect();
        const isCountryPhaseNow = stage === 'country_quiz';
        const correctOpt = isCountryPhaseNow ? currentCountry.name : currentCountry.capital;
        const activeOptions = isCountryPhaseNow ? countryOptions : capitalOptions;

        const nextEliminated = new Set(eliminatedOptions);
        if (selectedAnswer && selectedAnswer !== 'TIME_OUT' && selectedAnswer !== correctOpt) {
          nextEliminated.add(selectedAnswer);
        } else {
          const removable = activeOptions.filter(opt => opt !== correctOpt && !nextEliminated.has(opt));
          if (removable.length > 0) {
            nextEliminated.add(removable[Math.floor(Math.random() * removable.length)]);
          }
        }

        setReviveUsed(true);
        setReviveOfferActive(false);
        pendingAdvanceRef.current = null;
        setEliminatedOptions(Array.from(nextEliminated));
        setSelectedAnswer(null);
        setIsAnswerCorrect(null);
        setIsAnsweringLocked(false);
        setTimeLeft(Math.max(15, Math.min(diffConfig.timePerQuestion, 25)));
      } else {
        if (result === 'unavailable') {
          showTempAdNotice('Ad unavailable right now');
        }
        const proceed = pendingAdvanceRef.current;
        if (proceed) proceed();
      }
    } finally {
      setIsWatchingAd(false);
    }
  };

  const handleSkipRevive = () => {
    if (!reviveOfferActive || isWatchingAd) return;
    soundManager.playClick();
    if (advanceTimeoutRef.current !== null) {
      clearTimeout(advanceTimeoutRef.current);
      advanceTimeoutRef.current = null;
    }
    const proceed = pendingAdvanceRef.current;
    if (proceed) proceed();
  };

  // Summary screen Rewarded Ad to double the match score
  const handleDoubleScore = async () => {
    if (scoreDoubled || score <= 0 || isWatchingAd || isTransitioning) return;
    soundManager.playClick();
    setIsWatchingAd(true);
    try {
      const bonus = score;
      const result = await adManager.showRewardedAd(`Double Score (+${bonus.toLocaleString()} pts)`);
      if (result === 'earned') {
        setScore(prev => prev + bonus);
        setScoreDoubled(true);
        const { newAchievements, stats } = applyBonusPointsToLatestSession(
          effectiveDifficulty,
          bonus,
          {
            isDailyChallenge: isDailyChallenge && !isReviewDrill,
            dailyDateKey: getTodayDateKey()
          }
        );
        if (newAchievements.length > 0) {
          setUnlockedAchievements(prev => [...prev, ...newAchievements]);
        }
        onStatsUpdated(stats);
        soundManager.playVictory();
        try {
          confetti({
            particleCount: 70,
            spread: 80,
            origin: { y: 0.55 }
          });
        } catch {
          // no-op
        }
      } else if (result === 'unavailable') {
        showTempAdNotice('Ad unavailable right now — check your connection');
      }
    } finally {
      setIsWatchingAd(false);
    }
  };

  const startFreshRun = (nextDeck: CountryGeoFeature[], reviewMode: boolean) => {
    clearPendingTimers();
    setDeck(nextDeck);
    setIsReviewDrill(reviewMode);
    setRoundIndex(0);
    setScore(0);
    setStreak(0);
    setMaxStreak(0);
    setHistory([]);
    setUnlockedAchievements([]);
    setUnlockedStage(null);
    setShareCopied(false);
    setDualStageChoice(null);
    setFreeHintsUsed(0);
    setReviveUsed(false);
    setReviveOfferActive(false);
    setEliminatedOptions([]);
    setScoreDoubled(false);
    setAdNotice(null);
    setConfirmExit(false);
    setStage(effectiveMode === 'capital_only' ? 'capital_quiz' : 'country_quiz');
  };

  const handlePlayAgain = async () => {
    if (isTransitioning) return;
    setIsTransitioning(true);
    try {
      soundManager.playClick();
      await adManager.maybeShowInterstitial();
      startFreshRun(buildShuffledDeck(null), false);
    } finally {
      setIsTransitioning(false);
    }
  };

  const handlePracticeMissed = async (missedCountries: CountryGeoFeature[]) => {
    if (missedCountries.length === 0 || isTransitioning) return;
    setIsTransitioning(true);
    try {
      soundManager.playClick();
      await adManager.maybeShowInterstitial();
      startFreshRun(missedCountries, true);
    } finally {
      setIsTransitioning(false);
    }
  };

  const handleReturnToMenu = async () => {
    if (isTransitioning) return;
    setIsTransitioning(true);
    try {
      clearPendingTimers();
      soundManager.playClick();
      await adManager.maybeShowInterstitial();
      onExit();
    } finally {
      setIsTransitioning(false);
    }
  };

  const handleAdvanceStage = async (nextStage: 2 | 3 | 4) => {
    if (isTransitioning || !onAdvanceToStage) return;
    setIsTransitioning(true);
    try {
      clearPendingTimers();
      soundManager.playClick();
      await adManager.maybeShowInterstitial();
      onAdvanceToStage(nextStage);
    } finally {
      setIsTransitioning(false);
    }
  };

  const handleShareResult = async (grade: string, accuracy: number) => {
    soundManager.playClick();
    const emojiRow = history
      .map(item => {
        if (effectiveMode === 'dual') {
          if (item.countryAnsweredCorrectly && item.capitalAnsweredCorrectly) return '🟩';
          if (item.countryAnsweredCorrectly || item.capitalAnsweredCorrectly) return '🟨';
          return '🟥';
        }
        const ok = effectiveMode === 'country_only' ? item.countryAnsweredCorrectly : item.capitalAnsweredCorrectly;
        return ok ? '🟩' : '🟥';
      })
      .join('');

    const headerTitle =
      isDailyChallenge && !isReviewDrill
        ? `Atlas Quest · Daily ${getTodayDateKey()}`
        : isReviewDrill
        ? 'Atlas Quest · Missed Nations Review'
        : `Atlas Quest · ${diffConfig.fullLabel}${region !== 'All' ? ` (${region})` : ''}`;

    const shareText = [
      `🌍 ${headerTitle}`,
      `${emojiRow}`,
      `Score: ${score.toLocaleString()} pts · Grade ${grade} · ${accuracy}% Accuracy`,
      `Can you beat my streak (${maxStreak}x)?`
    ].join('\n');

    try {
      if (typeof navigator !== 'undefined' && navigator.share) {
        await navigator.share({
          title: 'Atlas Quest: World Capitals',
          text: shareText
        });
        return;
      }
    } catch {
      // Fall through to clipboard if share dialog was cancelled or unavailable
    }

    try {
      await navigator.clipboard.writeText(shareText);
      setShareCopied(true);
      window.setTimeout(() => setShareCopied(false), 2500);
    } catch {
      // No-op in restricted clipboard environments
    }
  };

  // Keyboard shortcuts (A-D or 1-4) for fast desktop answering
  const handleAnswerRef = useRef(handleAnswer);
  handleAnswerRef.current = handleAnswer;

  useEffect(() => {
    if (stage === 'summary' || isWatchingAd) return;

    const options = stage === 'country_quiz' ? countryOptions : capitalOptions;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && confirmExit) {
        e.preventDefault();
        setConfirmExit(false);
        return;
      }
      if (isAnsweringLocked || confirmExit) return;
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const key = e.key.toLowerCase();
      const keyMap: Record<string, number> = {
        a: 0, '1': 0,
        b: 1, '2': 1,
        c: 2, '3': 2,
        d: 3, '4': 3
      };
      const idx = keyMap[key];
      if (idx !== undefined && options[idx] && !eliminatedOptions.includes(options[idx])) {
        e.preventDefault();
        handleAnswerRef.current(options[idx]);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [stage, isAnsweringLocked, isWatchingAd, confirmExit, countryOptions, capitalOptions, eliminatedOptions]);

  if (stage === 'summary') {
    const totalPossible = history.length * (effectiveMode === 'dual' ? 2 : 1);
    let correctCount = 0;
    const missedCountries: CountryGeoFeature[] = [];

    history.forEach(h => {
      if (effectiveMode === 'dual') {
        if (h.countryAnsweredCorrectly) correctCount++;
        if (h.capitalAnsweredCorrectly) correctCount++;
        if (!h.countryAnsweredCorrectly || !h.capitalAnsweredCorrectly) {
          missedCountries.push(h.country);
        }
      } else if (effectiveMode === 'country_only') {
        if (h.countryAnsweredCorrectly) correctCount++;
        else missedCountries.push(h.country);
      } else {
        if (h.capitalAnsweredCorrectly) correctCount++;
        else missedCountries.push(h.country);
      }
    });

    const accuracy = totalPossible > 0 ? Math.round((correctCount / totalPossible) * 100) : 0;

    let grade = 'C';
    if (accuracy >= 90) grade = 'S';
    else if (accuracy >= 80) grade = 'A';
    else if (accuracy >= 65) grade = 'B';

    const summarySubtitle =
      isDailyChallenge && !isReviewDrill
        ? `Daily World Challenge (${getTodayDateKey()}) · Accuracy: ${accuracy}%`
        : isReviewDrill
        ? `Missed Nations Review · Accuracy: ${accuracy}%`
        : `${diffConfig.fullLabel}${region !== 'All' ? ` · ${region}` : ''} · ${MODE_LABELS[effectiveMode]} · Accuracy: ${accuracy}%`;

    return (
      <div className="flex flex-col h-full overflow-y-auto overflow-x-hidden px-4 py-5 @2xl:px-8 max-w-xl mx-auto w-full space-y-5">
        {/* Victory Header */}
        <div className="text-center space-y-1.5 pt-2">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-amber-500/15 border border-amber-500/35 text-amber-400 mb-1">
            {isDailyChallenge && !isReviewDrill ? (
              <Calendar className="w-7 h-7" />
            ) : (
              <Award className="w-7 h-7" />
            )}
          </div>
          <h2 className="text-2xl font-extrabold text-white">
            {isDailyChallenge && !isReviewDrill
              ? 'Daily Challenge Complete!'
              : isReviewDrill
              ? 'Review Drill Complete!'
              : 'Challenge Completed!'}
          </h2>
          <p className="text-xs text-slate-400">{summarySubtitle}</p>
        </div>

        {/* Score & Grade Card */}
        <div className="p-4 rounded-2xl bg-slate-900/85 border border-slate-800 text-center shadow-xl">
          <div className="grid grid-cols-3 divide-x divide-slate-800">
            <div className="px-2">
              <div className="text-[11px] text-slate-400">Final Score</div>
              <div className="font-mono text-2xl sm:text-3xl font-black text-amber-400 tabular-nums mt-0.5">
                {score.toLocaleString()}
              </div>
            </div>
            <div className="px-2">
              <div className="text-[11px] text-slate-400">Mastery Grade</div>
              <div className="font-mono text-2xl sm:text-3xl font-black text-emerald-400 tabular-nums mt-0.5">
                {grade}
              </div>
            </div>
            <div className="px-2">
              <div className="text-[11px] text-slate-400">Max Streak</div>
              <div className="font-mono text-2xl sm:text-3xl font-black text-sky-400 tabular-nums flex items-center justify-center gap-1 mt-0.5">
                <Flame className="w-5 h-5 text-amber-500 fill-amber-500 shrink-0" />
                <span>{maxStreak}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Rewarded 2x Match Score CTA */}
        {score > 0 && !scoreDoubled && (
          <button
            type="button"
            disabled={isWatchingAd || isTransitioning}
            onClick={() => void handleDoubleScore()}
            className="w-full min-h-[48px] py-3 px-4 rounded-2xl bg-gradient-to-r from-emerald-500/20 via-amber-500/15 to-emerald-500/20 hover:from-emerald-500/30 hover:to-emerald-500/30 border border-emerald-400/45 text-emerald-200 font-bold text-xs flex items-center justify-between gap-3 transition-all cursor-pointer disabled:opacity-50 shadow-md shadow-emerald-950/30"
          >
            <span className="flex items-center gap-2 min-w-0">
              <PlayCircle className="w-4 h-4 text-emerald-400 shrink-0" />
              <span className="truncate">
                Watch Short Ad · Double Score (+{score.toLocaleString()} pts)
              </span>
            </span>
            <span className="px-2 py-0.5 rounded-md bg-emerald-500 text-slate-950 font-mono text-[10px] font-black shrink-0">
              2x
            </span>
          </button>
        )}

        {scoreDoubled && (
          <div className="px-3.5 py-2.5 rounded-2xl bg-emerald-500/15 border border-emerald-500/40 text-emerald-300 text-xs font-semibold flex items-center justify-center gap-2">
            <Sparkles className="w-4 h-4 shrink-0" />
            <span>2x Bonus Score Applied to Your Records!</span>
          </div>
        )}

        {adNotice && (
          <div className="px-3 py-2 rounded-xl bg-slate-800/90 border border-slate-700 text-slate-300 text-xs text-center">
            {adNotice}
          </div>
        )}

        {/* Newly Unlocked Stage Celebration Banner */}
        {unlockedStage && (
          <div className="p-4 rounded-2xl bg-gradient-to-r from-emerald-500/15 via-amber-500/15 to-sky-500/15 border border-emerald-400/45 space-y-3 shadow-lg shadow-emerald-950/30">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-500/20 border border-emerald-400/40 flex items-center justify-center text-emerald-300 shrink-0">
                <Unlock className="w-5 h-5" />
              </div>
              <div className="min-w-0 flex-1">
                <div className="text-[11px] font-bold uppercase tracking-wider text-emerald-300">
                  New Stage Unlocked!
                </div>
                <div className="text-base font-extrabold text-white mt-0.5">
                  {DIFFICULTY_CONFIG[unlockedStage].fullLabel}
                </div>
                <p className="text-xs text-slate-300 mt-0.5 leading-snug">
                  {DIFFICULTY_CONFIG[unlockedStage].description} · {DIFFICULTY_CONFIG[unlockedStage].timePerQuestion}s timer · +{DIFFICULTY_CONFIG[unlockedStage].pointsPerCorrect} pts
                </p>
              </div>
            </div>

            {onAdvanceToStage && (
              <button
                type="button"
                disabled={isTransitioning}
                onClick={() => void handleAdvanceStage(unlockedStage)}
                className="w-full min-h-[44px] py-2.5 px-4 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold text-xs flex items-center justify-center gap-2 transition-colors cursor-pointer shadow-lg shadow-emerald-950/50 disabled:opacity-50"
              >
                <span>Play {DIFFICULTY_CONFIG[unlockedStage].label} Stage Now</span>
                <ArrowRight className="w-4 h-4 shrink-0" />
              </button>
            )}
          </div>
        )}

        {/* Next Stage Unlock Progress Nudge (when player didn't reach threshold yet on frontier stage) */}
        {!unlockedStage &&
          !isDailyChallenge &&
          !isReviewDrill &&
          effectiveDifficulty < 4 &&
          highestUnlockedStage === effectiveDifficulty && (
            <div className="px-3.5 py-2.5 rounded-2xl bg-slate-900/75 border border-slate-800/90 flex items-center gap-2.5 text-xs text-slate-300">
              <Lock className="w-4 h-4 text-amber-400 shrink-0" />
              <span>
                Reach{' '}
                <strong className="font-mono text-amber-300">
                  {STAGE_UNLOCK_ACCURACY[(effectiveDifficulty + 1) as 2 | 3 | 4]}%+
                </strong>{' '}
                accuracy in a full <strong className="text-white">{diffConfig.label}</strong> match to unlock{' '}
                <strong className="text-white">
                  {DIFFICULTY_CONFIG[(effectiveDifficulty + 1) as 2 | 3 | 4].fullLabel}
                </strong>
                .
              </span>
            </div>
          )}

        {/* Newly Unlocked Achievements Celebration */}
        {unlockedAchievements.length > 0 && (
          <div className="p-3.5 rounded-2xl bg-amber-500/10 border border-amber-500/35 space-y-2">
            <div className="text-[11px] font-bold uppercase tracking-wider text-amber-300 flex items-center gap-1.5">
              <Award className="w-3.5 h-3.5" />
              <span>
                {unlockedAchievements.length === 1
                  ? 'New Achievement Unlocked!'
                  : `${unlockedAchievements.length} New Achievements Unlocked!`}
              </span>
            </div>
            <div className="space-y-1.5">
              {unlockedAchievements.map(ach => (
                <div key={ach.id} className="flex items-center gap-2.5 text-xs">
                  <span className="text-lg shrink-0">{ach.icon}</span>
                  <div className="min-w-0">
                    <span className="font-bold text-white">{ach.title}</span>
                    <span className="text-slate-300"> — {ach.description}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Round Breakdown Review */}
        <div className="space-y-2">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-xs font-semibold text-slate-300 uppercase tracking-wider">
              Match Review ({history.length} Nations · {correctCount}/{totalPossible} Correct)
            </h3>
          </div>
          <div className="rounded-2xl bg-slate-900/60 border border-slate-800/90 divide-y divide-slate-800/80 max-h-56 @3xl:max-h-72 overflow-y-auto">
            {history.map((item, idx) => {
              const countryOk = item.countryAnsweredCorrectly;
              const capitalOk = item.capitalAnsweredCorrectly;

              return (
                <div
                  key={idx}
                  className="flex items-center justify-between px-3.5 py-2.5 text-xs"
                >
                  <div className="flex items-center gap-2.5 min-w-0 pr-2">
                    <span className="text-lg shrink-0">{item.country.flag}</span>
                    <div className="min-w-0">
                      <div className="font-semibold text-slate-100 truncate">{item.country.name}</div>
                      <div className="text-[11px] text-slate-400 truncate">
                        Capital: <span className="text-amber-400">{item.country.capital}</span>
                      </div>
                    </div>
                  </div>

                  <div className="shrink-0 flex items-center gap-1.5">
                    {effectiveMode === 'dual' ? (
                      countryOk && capitalOk ? (
                        <span className="text-emerald-400 font-semibold flex items-center gap-1 text-[11px]">
                          <CheckCircle2 className="w-3.5 h-3.5" /> 2/2
                        </span>
                      ) : countryOk || capitalOk ? (
                        <span className="text-amber-400 font-semibold flex items-center gap-1 text-[11px]">
                          <CheckCircle2 className="w-3.5 h-3.5" /> 1/2
                        </span>
                      ) : (
                        <span className="text-rose-400 font-semibold flex items-center gap-1 text-[11px]">
                          <XCircle className="w-3.5 h-3.5" /> 0/2
                        </span>
                      )
                    ) : (effectiveMode === 'country_only' ? countryOk : capitalOk) ? (
                      <span className="text-emerald-400 font-semibold flex items-center gap-1 text-[11px]">
                        <CheckCircle2 className="w-3.5 h-3.5" /> Correct
                      </span>
                    ) : (
                      <span className="text-rose-400 font-semibold flex items-center gap-1 text-[11px]">
                        <XCircle className="w-3.5 h-3.5" /> Missed
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Product Retention & Growth Actions */}
        <div className="space-y-2.5 pt-1 pb-4">
          {missedCountries.length > 0 && (
            <button
              type="button"
              disabled={isTransitioning}
              onClick={() => void handlePracticeMissed(missedCountries)}
              className="w-full min-h-[46px] py-3 px-4 rounded-xl bg-sky-500/15 hover:bg-sky-500/25 border border-sky-500/40 text-sky-200 font-bold text-xs flex items-center justify-center gap-2 transition-colors cursor-pointer disabled:opacity-50"
            >
              <Target className="w-4 h-4 text-sky-400" />
              <span>
                Practice {missedCountries.length} Missed{' '}
                {missedCountries.length === 1 ? 'Nation' : 'Nations'} Now
              </span>
            </button>
          )}

          <div className="grid grid-cols-3 gap-2">
            <button
              type="button"
              disabled={isTransitioning}
              onClick={() => void handlePlayAgain()}
              className="min-h-[46px] py-3 px-3 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs flex items-center justify-center gap-1.5 transition-all cursor-pointer shadow-lg shadow-amber-950/60 disabled:opacity-50"
            >
              <RotateCcw className="w-4 h-4 shrink-0" />
              <span>Play Again</span>
            </button>

            <button
              type="button"
              disabled={isTransitioning}
              onClick={() => void handleShareResult(grade, accuracy)}
              className="min-h-[46px] py-3 px-3 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/35 text-emerald-300 font-semibold text-xs flex items-center justify-center gap-1.5 transition-colors cursor-pointer disabled:opacity-50"
            >
              {shareCopied ? (
                <>
                  <Check className="w-4 h-4 shrink-0" />
                  <span>Copied!</span>
                </>
              ) : (
                <>
                  <Share2 className="w-4 h-4 shrink-0" />
                  <span>Share</span>
                </>
              )}
            </button>

            <button
              type="button"
              disabled={isTransitioning}
              onClick={() => void handleReturnToMenu()}
              className="min-h-[46px] py-3 px-3 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-200 font-semibold text-xs flex items-center justify-center gap-1.5 transition-colors cursor-pointer disabled:opacity-50"
            >
              <Home className="w-4 h-4 shrink-0" />
              <span>Menu</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Fallback loading indicator if deck is still initializing
  if (!currentCountry) {
    return (
      <div className="flex flex-col items-center justify-center h-full bg-slate-950 text-slate-400 gap-3">
        <div className="w-8 h-8 border-2 border-amber-500 border-t-transparent rounded-full animate-spin" />
        <span className="text-xs font-medium tracking-wide">Loading world map...</span>
      </div>
    );
  }

  // Active Quiz Playing View
  const isCountryPhase = stage === 'country_quiz';
  const currentOptions = isCountryPhase ? countryOptions : capitalOptions;
  const targetAnswer = isCountryPhase ? currentCountry.name : currentCountry.capital;

  return (
    <div className="flex flex-col h-full bg-slate-950 text-slate-100 overflow-hidden">
      {/* Top Game HUD Bar */}
      <div className="flex items-center justify-between px-3 sm:px-4 py-2.5 bg-slate-900/90 border-b border-slate-800 shrink-0 gap-2">
        <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
          <button
            type="button"
            onClick={() => {
              soundManager.playClick();
              if (roundIndex > 0 || score > 0) {
                setConfirmExit(true);
              } else {
                onExit();
              }
            }}
            aria-label="Exit Quiz"
            className="w-10 h-10 rounded-xl bg-slate-800 hover:bg-slate-700 flex items-center justify-center text-slate-300 hover:text-white transition-colors cursor-pointer shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>

          <div className="min-w-0">
            <div className="text-xs sm:text-sm font-bold text-slate-100 leading-tight tabular-nums flex items-center gap-1.5">
              <span>
                Round {roundIndex + 1} / {totalRounds}
              </span>
              {isDailyChallenge && !isReviewDrill ? (
                <span className="text-[10px] font-semibold uppercase tracking-wide text-amber-400">
                  · Daily
                </span>
              ) : isReviewDrill ? (
                <span className="text-[10px] font-semibold uppercase tracking-wide text-sky-400">
                  · Review
                </span>
              ) : (
                <span className="text-[10px] font-semibold uppercase tracking-wide text-amber-400/90 truncate">
                  · {diffConfig.label}
                </span>
              )}
            </div>
            <div className="text-[11px] text-slate-400 truncate">
              {effectiveMode === 'dual'
                ? isCountryPhase
                  ? 'Step 1 of 2 · Identify Country'
                  : 'Step 2 of 2 · Capital City'
                : isCountryPhase
                ? 'Identify Country'
                : 'Capital City'}
            </div>
          </div>
        </div>

        {/* Center / Right Metrics: Score, Streak & Timer */}
        <div className="flex items-center gap-1.5 sm:gap-3 shrink-0">
          {streak > 1 && (
            <div className="flex items-center gap-0.5 text-xs font-mono font-bold text-amber-400 tabular-nums">
              <Flame className="w-3.5 h-3.5 fill-amber-500 text-amber-500 shrink-0" />
              <span>{streak}x</span>
            </div>
          )}

          <div className="text-right">
            <div className="text-[10px] text-slate-400 leading-none">Score</div>
            <div className="font-mono text-xs sm:text-sm font-bold text-amber-400 tabular-nums mt-0.5">
              {score.toLocaleString()}
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              soundManager.playClick();
              setIsZenMode(prev => !prev);
            }}
            title={
              isZenMode
                ? 'Zen Mode Active (Untimed) — tap to enable timed mode'
                : 'Timed Mode — tap to switch to Zen Mode (untimed)'
            }
            className={`min-h-[38px] flex items-center gap-1 px-2 sm:px-2.5 py-1.5 rounded-xl border text-xs font-mono font-bold tabular-nums transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 ${
              isLockingOn
                ? 'bg-sky-500/15 border-sky-500/40 text-sky-300'
                : isZenMode
                ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300'
                : timeLeft <= 5
                ? 'bg-rose-500/20 border-rose-500 text-rose-300 animate-pulse'
                : 'bg-slate-800 border-slate-700 text-slate-200 hover:border-slate-600'
            }`}
          >
            {isLockingOn ? (
              <>
                <Crosshair className="w-3.5 h-3.5 text-sky-400 animate-spin" />
                <span className="hidden min-[380px]:inline text-[11px] font-sans font-semibold">Focusing</span>
              </>
            ) : isZenMode ? (
              <>
                <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
                <span className="text-[11px] font-sans font-semibold">Zen</span>
              </>
            ) : (
              <>
                <Clock className="w-3.5 h-3.5 text-slate-400" />
                <span>{timeLeft}s</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Inline Exit Match Confirmation Guard */}
      {confirmExit && (
        <div className="px-4 py-2.5 bg-slate-900 border-b border-amber-500/30 flex items-center justify-between gap-3 shrink-0 text-xs">
          <span className="text-slate-200 font-medium">
            Leave this match? Your current round progress will be lost.
          </span>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setConfirmExit(false)}
              className="min-h-[34px] px-3 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 font-medium cursor-pointer"
            >
              Resume
            </button>
            <button
              type="button"
              onClick={() => {
                clearPendingTimers();
                onExit();
              }}
              className="min-h-[34px] px-3 py-1 rounded-lg bg-rose-600 hover:bg-rose-500 text-white font-semibold cursor-pointer"
            >
              Exit Match
            </button>
          </div>
        </div>
      )}

      {/* Tactile Progress Bar Strip across rounds */}
      <div className="w-full bg-slate-900/80 h-1 shrink-0 relative overflow-hidden">
        <div
          className="h-full bg-gradient-to-r from-amber-500 via-amber-400 to-amber-300 transition-all duration-300 ease-out"
          style={{
            width: `${Math.min(
              100,
              Math.max(8, ((roundIndex + (isCountryPhase ? 0.5 : 1)) / totalRounds) * 100)
            )}%`
          }}
        />
      </div>

      {/* Main Content Area: Split between Interactive Map & Question Controls */}
      <div className="flex-1 flex flex-col @4xl:flex-row overflow-hidden min-h-0">
        {/* Interactive Vector GeoJSON World Map Canvas */}
        <div className="flex-1 min-h-[175px] @xl:min-h-[220px] @4xl:min-h-0 @4xl:h-full p-1.5 @2xl:p-2.5 @4xl:p-3 relative overflow-hidden">
          <InteractiveMap
            highlightedCountryId={currentCountry?.id || null}
            autoZoomOnHighlight={true}
            showLabels={isAnsweringLocked}
            interactive={true}
          />
        </div>

        {/* Question & Options Deck */}
        <div className="shrink-0 w-full @4xl:w-[330px] @5xl:w-[375px] @6xl:w-[410px] bg-slate-900/90 border-t @4xl:border-t-0 @4xl:border-l border-slate-800 px-3 pt-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] @2xl:p-4 @4xl:p-5 flex flex-col justify-between overflow-y-auto overflow-x-hidden">
          {/* Question Header */}
          <div className="space-y-1 sm:space-y-2 shrink-0">
            <div className="flex flex-wrap items-center justify-between gap-1.5">
              <span className="text-[10px] sm:text-[11px] font-semibold tracking-wider uppercase text-amber-400">
                {isCountryPhase ? 'Boundary Identification' : 'Capital Challenge'}
              </span>

              {/* Hint Triggers: Point-based Hint or Opt-in Rewarded Ad Free Hint */}
              {hintsRevealed < diffConfig.maxHints && !isAnsweringLocked && (
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    disabled={isWatchingAd}
                    onClick={() => void useRewardedHint()}
                    title="Watch a short ad to unlock a hint with 0 point penalty"
                    className="min-h-[32px] flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/35 text-[11px] font-semibold text-emerald-300 transition-colors cursor-pointer disabled:opacity-50 whitespace-nowrap"
                  >
                    <PlayCircle className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                    <span>Free Hint</span>
                  </button>

                  <button
                    type="button"
                    disabled={isWatchingAd}
                    onClick={useHint}
                    className="min-h-[32px] flex items-center gap-1 px-2 py-1 rounded-lg bg-slate-800/80 hover:bg-slate-800 border border-slate-700/80 text-[11px] text-slate-300 hover:text-amber-300 transition-colors cursor-pointer disabled:opacity-50 whitespace-nowrap"
                  >
                    <Lightbulb className="w-3 h-3 text-amber-400 shrink-0" />
                    <span>-{diffConfig.hintCost}pts</span>
                  </button>
                </div>
              )}
            </div>

            <h3 className="text-sm sm:text-base font-bold text-white tracking-tight leading-snug">
              {isCountryPhase ? (
                'Which country is highlighted in amber on the map?'
              ) : (
                <span className="flex items-center gap-1.5 flex-wrap">
                  <span>What is the capital of</span>
                  <span className="text-amber-400 underline decoration-amber-500/50">
                    {currentCountry?.name}
                  </span>
                  <span>{currentCountry?.flag}</span>
                </span>
              )}
            </h3>

            {/* Revealed Hints Box */}
            {hintsRevealed > 0 && currentCountry && (
              <div className="p-2.5 rounded-xl bg-amber-500/10 border border-amber-500/20 text-[11px] text-amber-200/90 space-y-0.5 animate-in fade-in">
                {hintsRevealed >= 1 && (
                  <div>
                    <strong>Continent:</strong> {currentCountry.continent}
                  </div>
                )}
                {hintsRevealed >= 2 && (
                  <div>
                    <strong>Location:</strong> {currentCountry.hintNeighbors}
                  </div>
                )}
                {hintsRevealed >= 3 && !isCountryPhase && (
                  <div>
                    <strong>First Letter of Capital:</strong> {currentCountry.capital[0]}...
                  </div>
                )}
              </div>
            )}
          </div>

          {/* 4 Multiple Choice Options */}
          <div className="grid grid-cols-2 @4xl:grid-cols-1 gap-2 my-2 @2xl:my-3 shrink-0">
            {currentOptions.map((option, idx) => {
              const isSelected = selectedAnswer === option;
              const isCorrectTarget = option === targetAnswer;
              const isEliminated = eliminatedOptions.includes(option);
              const letterKey = ['A', 'B', 'C', 'D'][idx] || `${idx + 1}`;

              let btnStyle =
                'bg-slate-900/90 border-slate-800 text-slate-100 hover:bg-slate-800/90 hover:border-slate-700 hover:shadow-md';
              let badgeStyle =
                'bg-slate-800 text-slate-400 group-hover:text-amber-300 group-hover:bg-slate-700/80';

              if (isAnsweringLocked) {
                if (isCorrectTarget) {
                  btnStyle =
                    'bg-emerald-500/20 border-emerald-500 text-emerald-200 ring-2 ring-emerald-500/40 font-bold shadow-lg shadow-emerald-950/40';
                  badgeStyle = 'bg-emerald-500 text-slate-950 font-black';
                } else if (isSelected && !isCorrectTarget) {
                  btnStyle =
                    'bg-rose-500/20 border-rose-500 text-rose-200 ring-2 ring-rose-500/40 shadow-lg shadow-rose-950/40';
                  badgeStyle = 'bg-rose-500 text-slate-950 font-black';
                } else {
                  btnStyle = 'opacity-35 bg-slate-900/50 border-slate-800/80 text-slate-500';
                  badgeStyle = 'bg-slate-800/40 text-slate-600';
                }
              } else if (isEliminated) {
                btnStyle = 'opacity-25 bg-slate-900/40 border-slate-800/60 text-slate-500 line-through cursor-not-allowed';
                badgeStyle = 'bg-slate-800/40 text-slate-600';
              }

              return (
                <button
                  key={idx}
                  type="button"
                  disabled={isAnsweringLocked || isWatchingAd || isEliminated}
                  onClick={() => handleAnswer(option)}
                  className={`group w-full min-h-[48px] py-2.5 px-3 rounded-xl border text-left text-xs sm:text-sm font-semibold flex items-center justify-between transition-all duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 ${btnStyle}`}
                >
                  <div className="flex items-center gap-2.5 min-w-0 pr-1">
                    <span
                      className={`w-6 h-6 rounded-lg flex items-center justify-center font-mono text-[11px] shrink-0 transition-colors ${badgeStyle}`}
                    >
                      {letterKey}
                    </span>
                    <span className="truncate">{option}</span>
                  </div>
                  {isAnsweringLocked && isCorrectTarget && (
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 ml-1.5" />
                  )}
                  {isAnsweringLocked && isSelected && !isCorrectTarget && (
                    <XCircle className="w-4 h-4 text-rose-400 shrink-0 ml-1.5" />
                  )}
                </button>
              );
            })}
          </div>

          {adNotice && !isAnsweringLocked && (
            <div className="mb-1.5 px-3 py-1.5 rounded-lg bg-slate-800/90 border border-slate-700 text-[11px] text-slate-300 text-center shrink-0">
              {adNotice}
            </div>
          )}

          {/* Explicit Status Feedback Banner & Factoid */}
          {isAnsweringLocked && currentCountry ? (
            <div className="space-y-1.5 animate-in fade-in shrink-0">
              <div
                role="status"
                aria-live="polite"
                className={`px-3 py-2 rounded-xl border text-xs font-semibold flex items-center justify-between gap-2 ${
                  isAnswerCorrect
                    ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300'
                    : 'bg-rose-500/15 border-rose-500/40 text-rose-300'
                }`}
              >
                <span className="flex items-center gap-1.5 truncate">
                  {isAnswerCorrect ? (
                    <>
                      <CheckCircle2 className="w-4 h-4 shrink-0" />
                      <span>Correct!</span>
                    </>
                  ) : selectedAnswer === 'TIME_OUT' ? (
                    <>
                      <XCircle className="w-4 h-4 shrink-0" />
                      <span className="truncate">Time&apos;s up · {targetAnswer}</span>
                    </>
                  ) : (
                    <>
                      <XCircle className="w-4 h-4 shrink-0" />
                      <span className="truncate">Answer: {targetAnswer}</span>
                    </>
                  )}
                </span>
                {isAnswerCorrect && lastPointsEarned > 0 && (
                  <span className="font-mono tabular-nums text-amber-300 shrink-0">
                    +{lastPointsEarned} pts
                  </span>
                )}
              </div>

              {reviveOfferActive ? (
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={isWatchingAd}
                    onClick={() => void handleReviveWithAd()}
                    className="flex-1 min-h-[40px] px-3 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs flex items-center justify-center gap-1.5 transition-colors cursor-pointer disabled:opacity-50 shadow-md shadow-emerald-950/40"
                  >
                    <PlayCircle className="w-4 h-4 shrink-0" />
                    <span className="truncate">
                      {streakBeforeMissRef.current > 0
                        ? `Keep ${streakBeforeMissRef.current}x Streak · Retry`
                        : 'Second Chance · Retry'}
                    </span>
                  </button>
                  <button
                    type="button"
                    disabled={isWatchingAd}
                    onClick={handleSkipRevive}
                    className="min-h-[40px] px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-300 text-xs font-semibold transition-colors cursor-pointer shrink-0 disabled:opacity-50"
                  >
                    Skip
                  </button>
                </div>
              ) : (
                <div className="p-2.5 rounded-xl bg-slate-800/60 border border-slate-700/60 text-[11px] text-slate-300 line-clamp-2">
                  <span className="text-amber-400 font-semibold">Did you know? </span>
                  {currentCountry.funFact}
                </div>
              )}
            </div>
          ) : (
            <div className="hidden @4xl:block text-[11px] text-slate-500 text-center pt-1">
              Tip: Press <span className="font-mono text-slate-400">A–D</span> or{' '}
              <span className="font-mono text-slate-400">1–4</span> to answer quickly
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
