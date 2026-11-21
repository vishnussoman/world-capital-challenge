/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * 
 * Quiz Screen Component
 * Two-stage linked quiz game with auto-zooming vector GeoJSON map,
 * streak combos, hints, timers, and celebratory game-over summary.
 */

import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  CountryGeoFeature,
  COUNTRIES_DATA,
  DIFFICULTY_CONFIG
} from '../data/geoData';
import { InteractiveMap } from './InteractiveMap';
import { soundManager } from '../utils/soundEffects';
import { recordGameSession, PlayerStats } from '../utils/storage';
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
  PlayCircle
} from 'lucide-react';

interface QuizScreenProps {
  difficulty: 1 | 2 | 3 | 4;
  gameMode: 'dual' | 'country_only' | 'capital_only';
  onExit: () => void;
  onStatsUpdated: (stats: PlayerStats) => void;
}

type QuizStage = 'country_quiz' | 'capital_quiz' | 'summary';

interface QuestionRecord {
  country: CountryGeoFeature;
  countryAnsweredCorrectly?: boolean;
  capitalAnsweredCorrectly?: boolean;
  userCountryChoice?: string;
  userCapitalChoice?: string;
}

export const QuizScreen: React.FC<QuizScreenProps> = ({
  difficulty,
  gameMode,
  onExit,
  onStatsUpdated
}) => {
  const diffConfig = DIFFICULTY_CONFIG[difficulty];
  const TOTAL_ROUNDS = 10;

  // Question Deck
  const [deck, setDeck] = useState<CountryGeoFeature[]>([]);
  const [roundIndex, setRoundIndex] = useState(0);
  const [stage, setStage] = useState<QuizStage>('country_quiz');

  // Score & Gameplay State
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [maxStreak, setMaxStreak] = useState(0);
  const [history, setHistory] = useState<QuestionRecord[]>([]);

  // Current Question Data
  const currentCountry = deck[roundIndex];
  const [countryOptions, setCountryOptions] = useState<string[]>([]);
  const [capitalOptions, setCapitalOptions] = useState<string[]>([]);

  // Selection & Feedback States
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  const [isAnswerCorrect, setIsAnswerCorrect] = useState<boolean | null>(null);
  const [isAnsweringLocked, setIsAnsweringLocked] = useState(false);
  const [dualStageChoice, setDualStageChoice] = useState<{ isCorrect: boolean; choice: string } | null>(null);

  // Timer, Hints & Rewarded Ad state
  const [timeLeft, setTimeLeft] = useState(diffConfig.timePerQuestion);
  const [hintsRevealed, setHintsRevealed] = useState(0);
  const [freeHintsUsed, setFreeHintsUsed] = useState(0);
  const [isWatchingAd, setIsWatchingAd] = useState(false);
  const [isZenMode, setIsZenMode] = useState(false);
  const [isLockingOn, setIsLockingOn] = useState(false);
  const timerRef = useRef<number | null>(null);

  const buildShuffledDeck = useCallback(() => {
    const eligible = COUNTRIES_DATA.filter(c => c.difficulty <= difficulty);
    const pool = eligible.length >= TOTAL_ROUNDS ? eligible : COUNTRIES_DATA;
    return [...pool].sort(() => Math.random() - 0.5).slice(0, TOTAL_ROUNDS);
  }, [difficulty]);

  // Initialize deck based on difficulty
  useEffect(() => {
    setDeck(buildShuffledDeck());
    setRoundIndex(0);
    setScore(0);
    setStreak(0);
    setMaxStreak(0);
    setHistory([]);
    setDualStageChoice(null);
    setFreeHintsUsed(0);
    setStage(gameMode === 'capital_only' ? 'capital_quiz' : 'country_quiz');
  }, [difficulty, gameMode, buildShuffledDeck]);

  // Generate options when round or stage changes with guaranteed 4 unique options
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
    setIsAnsweringLocked(false);
    setHintsRevealed(0);
    setFreeHintsUsed(0);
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
      setupOptions();
    }
  }, [roundIndex, stage, setupOptions]);

  // Countdown Timer with Camera Lock-On Grace Period, Zen Mode & Rewarded Ad pause support
  useEffect(() => {
    if (stage === 'summary' || isAnsweringLocked || isZenMode || isLockingOn || isWatchingAd) return;

    timerRef.current = window.setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          clearInterval(timerRef.current!);
          handleAnswer('TIME_OUT');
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
  }, [roundIndex, stage, isAnsweringLocked, isZenMode, isLockingOn, isWatchingAd]);

  // Answer handler
  const handleAnswer = (choice: string) => {
    if (isAnsweringLocked || !currentCountry) return;
    setIsAnsweringLocked(true);
    if (timerRef.current) clearInterval(timerRef.current);

    setSelectedAnswer(choice);

    const isCountryPhase = stage === 'country_quiz';
    const correctAnswer = isCountryPhase ? currentCountry.name : currentCountry.capital;
    const isCorrect = choice === correctAnswer;
    setIsAnswerCorrect(isCorrect);

    if (isCorrect) {
      soundManager.playCorrect();
      const newStreak = streak + 1;
      setStreak(newStreak);
      setMaxStreak(prev => Math.max(prev, newStreak));

      // Calculate score with streak multiplier and speed bonus (no timer bonus in Zen mode)
      const streakMultiplier = 1 + Math.min(newStreak - 1, 5) * 0.25;
      const speedBonus = isZenMode ? 0 : timeLeft * 4;
      const paidHints = Math.max(0, hintsRevealed - freeHintsUsed);
      const hintPenalty = paidHints * diffConfig.hintCost;
      const roundScore = Math.max(
        Math.round((diffConfig.pointsPerCorrect + speedBonus - hintPenalty) * streakMultiplier),
        25
      );
      setScore(prev => prev + roundScore);
    } else {
      soundManager.playWrong();
      setStreak(0);
    }

    // Advance flow
    setTimeout(() => {
      if (isCountryPhase) {
        if (gameMode === 'dual') {
          // Store Stage 1 country choice and transition to Stage 2 capital quiz for same country
          setDualStageChoice({ isCorrect, choice });
          setStage('capital_quiz');
        } else {
          advanceRound(isCorrect, choice, undefined, undefined);
        }
      } else {
        if (gameMode === 'dual') {
          advanceRound(
            dualStageChoice?.isCorrect,
            dualStageChoice?.choice,
            isCorrect,
            choice
          );
          setDualStageChoice(null);
        } else {
          advanceRound(undefined, undefined, isCorrect, choice);
        }
      }
    }, 1600);
  };

  const advanceRound = (
    countryCorrect?: boolean,
    userCountryChoice?: string,
    capitalCorrect?: boolean,
    userCapitalChoice?: string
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

    if (roundIndex + 1 < TOTAL_ROUNDS) {
      setRoundIndex(prev => prev + 1);
      setStage(gameMode === 'capital_only' ? 'capital_quiz' : 'country_quiz');
    } else {
      finishGame(nextHistory);
    }
  };

  const finishGame = (finalHistory: QuestionRecord[]) => {
    setStage('summary');
    soundManager.playVictory();

    // Calculate exact accuracy across all answered questions
    const totalAnswered = finalHistory.length * (gameMode === 'dual' ? 2 : 1);
    let correctCount = 0;
    finalHistory.forEach(h => {
      if (gameMode === 'dual') {
        if (h.countryAnsweredCorrectly) correctCount++;
        if (h.capitalAnsweredCorrectly) correctCount++;
      } else if (gameMode === 'country_only') {
        if (h.countryAnsweredCorrectly) correctCount++;
      } else {
        if (h.capitalAnsweredCorrectly) correctCount++;
      }
    });

    // Trigger celebratory confetti
    if (score >= 600 || correctCount >= (totalAnswered * 0.7)) {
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

    // Save to local storage
    const storageMode =
      gameMode === 'dual'
        ? 'country_then_capital'
        : gameMode === 'country_only'
        ? 'country_only'
        : 'capital_only';

    const { stats } = recordGameSession(
      difficulty,
      score,
      correctCount,
      totalAnswered,
      maxStreak,
      storageMode
    );
    onStatsUpdated(stats);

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
      const earned = await adManager.showRewardedHint();
      if (earned) {
        soundManager.playCorrect();
        setHintsRevealed(prev => prev + 1);
        setFreeHintsUsed(prev => prev + 1);
      }
    } finally {
      setIsWatchingAd(false);
    }
  };

  const handlePlayAgain = async () => {
    soundManager.playClick();
    await adManager.maybeShowInterstitial();
    setDeck(buildShuffledDeck());
    setRoundIndex(0);
    setScore(0);
    setStreak(0);
    setMaxStreak(0);
    setHistory([]);
    setDualStageChoice(null);
    setFreeHintsUsed(0);
    setStage(gameMode === 'capital_only' ? 'capital_quiz' : 'country_quiz');
  };

  const handleReturnToMenu = async () => {
    soundManager.playClick();
    await adManager.maybeShowInterstitial();
    onExit();
  };

  if (stage === 'summary') {
    const totalPossible = history.length * (gameMode === 'dual' ? 2 : 1);
    let correctCount = 0;
    history.forEach(h => {
      if (gameMode === 'dual') {
        if (h.countryAnsweredCorrectly) correctCount++;
        if (h.capitalAnsweredCorrectly) correctCount++;
      } else if (gameMode === 'country_only') {
        if (h.countryAnsweredCorrectly) correctCount++;
      } else {
        if (h.capitalAnsweredCorrectly) correctCount++;
      }
    });

    const accuracy = totalPossible > 0 ? Math.round((correctCount / totalPossible) * 100) : 0;
    
    let grade = 'C';
    if (accuracy >= 90) grade = 'S';
    else if (accuracy >= 80) grade = 'A';
    else if (accuracy >= 65) grade = 'B';

    return (
      <div className="flex flex-col h-full overflow-y-auto px-4 py-6 md:px-8 max-w-xl mx-auto space-y-6">
        {/* Victory Header */}
        <div className="text-center space-y-2 pt-4">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-3xl bg-amber-500/20 border border-amber-500/40 text-amber-400 mb-2">
            <Award className="w-8 h-8" />
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-white">
            Challenge Completed!
          </h2>
          <p className="text-xs text-slate-400">
            {diffConfig.label} Difficulty · Mode: {gameMode.replace('_', ' ').toUpperCase()} · Accuracy: {accuracy}%
          </p>
        </div>

        {/* Score & Grade Card */}
        <div className="p-5 rounded-3xl bg-slate-900/80 border border-slate-800 text-center space-y-4 shadow-xl">
          <div className="flex items-center justify-center gap-6">
            <div>
              <div className="text-xs text-slate-400">Final Score</div>
              <div className="font-mono text-3xl font-black text-amber-400 tabular-nums">
                {score.toLocaleString()}
              </div>
            </div>
            <div className="w-px h-10 bg-slate-800" />
            <div>
              <div className="text-xs text-slate-400">Mastery Grade</div>
              <div className="font-mono text-3xl font-black text-emerald-400 tabular-nums">
                {grade}
              </div>
            </div>
            <div className="w-px h-10 bg-slate-800" />
            <div>
              <div className="text-xs text-slate-400">Max Streak</div>
              <div className="font-mono text-3xl font-black text-sky-400 tabular-nums flex items-center justify-center gap-1">
                <Flame className="w-5 h-5 text-amber-500 fill-amber-500" />
                {maxStreak}
              </div>
            </div>
          </div>
        </div>

        {/* Round Breakdown Review */}
        <div className="space-y-2">
          <h3 className="text-xs font-semibold text-slate-300 uppercase tracking-wider">
            Match Review ({history.length} Nations · {correctCount}/{totalPossible} Correct)
          </h3>
          <div className="space-y-1.5 max-h-56 overflow-y-auto pr-1">
            {history.map((item, idx) => {
              const countryOk = item.countryAnsweredCorrectly;
              const capitalOk = item.capitalAnsweredCorrectly;

              return (
                <div
                  key={idx}
                  className="flex items-center justify-between p-3 rounded-xl bg-slate-900/50 border border-slate-800/80 text-xs"
                >
                  <div className="flex items-center gap-2.5 min-w-0 pr-2">
                    <span className="text-lg shrink-0">{item.country.flag}</span>
                    <div className="min-w-0">
                      <div className="font-semibold text-slate-200 truncate">{item.country.name}</div>
                      <div className="text-[11px] text-slate-400 truncate">
                        Capital: <span className="text-amber-400">{item.country.capital}</span>
                      </div>
                    </div>
                  </div>

                  <div className="shrink-0 flex items-center gap-1.5">
                    {gameMode === 'dual' ? (
                      countryOk && capitalOk ? (
                        <span className="text-emerald-400 font-medium flex items-center gap-1 text-[11px] bg-emerald-500/10 px-2 py-0.5 rounded-lg border border-emerald-500/20">
                          <CheckCircle2 className="w-3.5 h-3.5" /> 2/2 Perfect
                        </span>
                      ) : countryOk || capitalOk ? (
                        <span className="text-amber-400 font-medium flex items-center gap-1 text-[11px] bg-amber-500/10 px-2 py-0.5 rounded-lg border border-amber-500/20">
                          <CheckCircle2 className="w-3.5 h-3.5" /> 1/2 Partial
                        </span>
                      ) : (
                        <span className="text-rose-400 font-medium flex items-center gap-1 text-[11px] bg-rose-500/10 px-2 py-0.5 rounded-lg border border-rose-500/20">
                          <XCircle className="w-3.5 h-3.5" /> 0/2 Missed
                        </span>
                      )
                    ) : (
                      (gameMode === 'country_only' ? countryOk : capitalOk) ? (
                        <span className="text-emerald-400 font-medium flex items-center gap-1">
                          <CheckCircle2 className="w-4 h-4" /> Correct
                        </span>
                      ) : (
                        <span className="text-rose-400 font-medium flex items-center gap-1">
                          <XCircle className="w-4 h-4" /> Missed
                        </span>
                      )
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Action Buttons */}
        <div className="grid grid-cols-2 gap-3 pt-2">
          <button
            onClick={() => void handlePlayAgain()}
            className="py-3.5 px-4 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs flex items-center justify-center gap-2 transition-all cursor-pointer shadow-lg shadow-amber-950"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Play Again</span>
          </button>

          <button
            onClick={() => void handleReturnToMenu()}
            className="py-3.5 px-4 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-200 font-semibold text-xs flex items-center justify-center gap-2 transition-colors cursor-pointer"
          >
            <Home className="w-4 h-4" />
            <span>Main Menu</span>
          </button>
        </div>
      </div>
    );
  }

  // Fallback loading indicator if deck is still initializing
  if (!currentCountry) {
    return (
      <div className="flex flex-col items-center justify-center h-full bg-slate-950 text-slate-400 gap-3">
        <div className="w-8 h-8 border-2 border-amber-500 border-t-transparent rounded-full animate-spin" />
        <span className="text-xs font-mono tracking-wide">Calibrating satellite telemetry...</span>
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
      <div className="flex items-center justify-between px-4 py-3 bg-slate-900/90 border-b border-slate-800 shrink-0">
        <div className="flex items-center gap-3">
          <button
            onClick={() => {
              soundManager.playClick();
              onExit();
            }}
            className="w-8 h-8 rounded-lg bg-slate-800 hover:bg-slate-700 flex items-center justify-center text-slate-300 hover:text-white transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>

          <div>
            <div className="text-xs font-semibold text-slate-200">
              Round {roundIndex + 1} / {TOTAL_ROUNDS}
            </div>
            <div className="text-[10px] text-slate-400">
              {isCountryPhase ? 'Stage 1: Identify Nation' : 'Stage 2: Capital City'}
            </div>
          </div>
        </div>

        {/* Center / Right Metrics: Score, Streak & Timer */}
        <div className="flex items-center gap-3">
          {/* Streak Indicator */}
          {streak > 1 && (
            <div className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-amber-500/10 border border-amber-500/20 text-xs font-bold text-amber-400">
              <Flame className="w-3.5 h-3.5 fill-amber-500 text-amber-500 animate-bounce" />
              <span>{streak}x</span>
            </div>
          )}

          {/* Current Score */}
          <div className="text-right">
            <div className="text-[10px] text-slate-400">Score</div>
            <div className="font-mono text-sm font-bold text-amber-400 tabular-nums">
              {score.toLocaleString()}
            </div>
          </div>

          {/* Timer / Lock-on / Zen Mode Badge */}
          <button
            type="button"
            onClick={() => setIsZenMode(prev => !prev)}
            title={
              isZenMode
                ? 'Zen Mode Active (Untimed) — tap to enable timed mode'
                : 'Timed Mode — tap to switch to Zen Mode (untimed)'
            }
            className={`flex items-center gap-1.5 px-2.5 py-1 rounded-xl border text-xs font-mono font-bold tabular-nums transition-all cursor-pointer hover:scale-105 active:scale-95 ${
              isLockingOn
                ? 'bg-cyan-500/15 border-cyan-500/40 text-cyan-300 animate-pulse'
                : isZenMode
                ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300'
                : timeLeft <= 5
                ? 'bg-rose-500/20 border-rose-500 text-rose-300 animate-pulse'
                : 'bg-slate-800 border-slate-700 text-slate-200 hover:border-slate-600'
            }`}
          >
            {isLockingOn ? (
              <>
                <Crosshair className="w-3.5 h-3.5 text-cyan-400 animate-spin" />
                <span className="text-[11px] font-sans font-medium">Focusing</span>
              </>
            ) : isZenMode ? (
              <>
                <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
                <span className="text-[11px] font-sans font-medium">Zen (∞)</span>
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

      {/* Tactile Progress Bar Strip across 10 rounds */}
      <div className="w-full bg-slate-900/80 h-1 shrink-0 relative overflow-hidden">
        <div
          className="h-full bg-gradient-to-r from-amber-500 via-amber-400 to-amber-300 transition-all duration-300 ease-out"
          style={{
            width: `${Math.min(100, Math.max(8, ((roundIndex + (isCountryPhase ? 0.5 : 1)) / TOTAL_ROUNDS) * 100))}%`
          }}
        />
      </div>

      {/* Main Content Area: Split between Interactive Map & Question Controls */}
      <div className="flex-1 flex flex-col lg:flex-row overflow-hidden">
        {/* Interactive Vector GeoJSON World Map Canvas - Dominant viewport space for maximum player support */}
        <div className="flex-1 min-h-[290px] sm:min-h-[400px] md:min-h-[480px] lg:min-h-0 lg:h-full p-1 sm:p-2 lg:p-3 relative overflow-hidden">
          <InteractiveMap
            highlightedCountryId={currentCountry?.id || null}
            autoZoomOnHighlight={true}
            showLabels={isAnsweringLocked}
            interactive={true}
          />
        </div>

        {/* Question & Options Deck (Anchored to right on Desktop, bottom bar on Mobile & Tablet) */}
        <div className="shrink-0 w-full lg:w-[380px] xl:w-[420px] bg-slate-900/90 border-t lg:border-t-0 lg:border-l border-slate-800 p-2.5 sm:p-3.5 lg:p-5 flex flex-col justify-between overflow-y-auto">
          {/* Question Header */}
          <div className="space-y-1 sm:space-y-2 shrink-0">
            <div className="flex items-center justify-between">
              <span className="text-[10px] sm:text-[11px] font-semibold tracking-wider uppercase text-amber-400">
                {isCountryPhase ? 'Boundary Identification' : 'Capital Challenge'}
              </span>

              {/* Hint Triggers: Point-based Hint or Opt-in Rewarded Ad Free Hint */}
              {hintsRevealed < diffConfig.maxHints && !isAnsweringLocked && (
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={isWatchingAd}
                    onClick={() => void useRewardedHint()}
                    title="Watch a short ad to unlock a hint with 0 point penalty"
                    className="flex items-center gap-1 px-2 py-0.5 rounded-lg bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/35 text-[10px] sm:text-[11px] font-semibold text-emerald-300 transition-colors cursor-pointer disabled:opacity-50"
                  >
                    <PlayCircle className="w-3 h-3 text-emerald-400 shrink-0" />
                    <span>Free Hint</span>
                  </button>

                  <button
                    type="button"
                    disabled={isWatchingAd}
                    onClick={useHint}
                    className="flex items-center gap-1 text-[10px] sm:text-[11px] text-slate-400 hover:text-amber-300 transition-colors cursor-pointer disabled:opacity-50"
                  >
                    <Lightbulb className="w-3 h-3 text-amber-400 shrink-0" />
                    <span>-{diffConfig.hintCost}pts</span>
                  </button>
                </div>
              )}
            </div>

            <h3 className="text-sm sm:text-base font-bold text-white tracking-tight leading-snug">
              {isCountryPhase ? (
                'Which country is highlighted in glowing amber on the map?'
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
              <div className="p-2 rounded-xl bg-amber-500/10 border border-amber-500/20 text-[11px] text-amber-200/90 space-y-0.5 animate-in fade-in">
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

          {/* 4 Multiple Choice Options: 2x2 grid on mobile/tablet, stacked on desktop */}
          <div className="grid grid-cols-2 lg:grid-cols-1 gap-2 my-1.5 sm:my-2.5 shrink-0">
            {currentOptions.map((option, idx) => {
              const isSelected = selectedAnswer === option;
              const isCorrectTarget = option === targetAnswer;
              const letterKey = ['A', 'B', 'C', 'D'][idx] || `${idx + 1}`;

              let btnStyle = 'bg-slate-900/90 border-slate-800 text-slate-200 hover:bg-slate-800/90 hover:border-slate-700 hover:shadow-md';
              let badgeStyle = 'bg-slate-800 text-slate-400 group-hover:text-amber-300 group-hover:bg-slate-700/80';

              if (isAnsweringLocked) {
                if (isCorrectTarget) {
                  btnStyle = 'bg-emerald-500/20 border-emerald-500 text-emerald-300 ring-2 ring-emerald-500/40 font-bold shadow-lg shadow-emerald-950/40';
                  badgeStyle = 'bg-emerald-500 text-slate-950 font-black';
                } else if (isSelected && !isCorrectTarget) {
                  btnStyle = 'bg-rose-500/20 border-rose-500 text-rose-300 ring-2 ring-rose-500/40 shadow-lg shadow-rose-950/40';
                  badgeStyle = 'bg-rose-500 text-slate-950 font-black';
                } else {
                  btnStyle = 'opacity-35 bg-slate-900/50 border-slate-800/80 text-slate-500';
                  badgeStyle = 'bg-slate-800/40 text-slate-600';
                }
              }

              return (
                <button
                  key={idx}
                  disabled={isAnsweringLocked}
                  onClick={() => handleAnswer(option)}
                  className={`group w-full min-h-[46px] py-2 px-2.5 sm:px-3 rounded-xl border text-left text-xs sm:text-sm font-semibold flex items-center justify-between transition-all duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 ${btnStyle}`}
                >
                  <div className="flex items-center gap-2.5 min-w-0 pr-1">
                    <span className={`w-5 h-5 rounded-lg flex items-center justify-center font-mono text-[10px] shrink-0 transition-colors ${badgeStyle}`}>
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

          {/* Factoid or Footer Note when answered */}
          {isAnsweringLocked && currentCountry && (
            <div className="p-2 sm:p-2.5 rounded-xl bg-slate-800/60 border border-slate-700/60 text-[11px] text-slate-300 animate-in fade-in line-clamp-2">
              <span className="text-amber-400 font-semibold">Did you know? </span>
              {currentCountry.funFact}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
