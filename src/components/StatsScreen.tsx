/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * Statistics & World Mastery Screen
 * Responsive career dashboard showing World Mastery progress by continent,
 * Daily Challenge streaks, high scores, achievements, match logs, and Ad Privacy.
 */

import React, { useMemo, useState } from 'react';
import { PlayerStats, resetPlayerStats } from '../utils/storage';
import { COUNTRIES_DATA, DIFFICULTY_CONFIG } from '../data/geoData';
import { soundManager } from '../utils/soundEffects';
import { adManager } from '../utils/adManager';
import {
  ArrowLeft,
  Trophy,
  Flame,
  Award,
  History,
  CheckCircle2,
  Lock,
  ShieldCheck,
  Trash2,
  Globe2,
  Calendar
} from 'lucide-react';

interface StatsScreenProps {
  stats: PlayerStats;
  onBack: () => void;
  onStatsUpdated: (stats: PlayerStats) => void;
}

const CONTINENT_LIST = [
  'Africa',
  'Asia',
  'Europe',
  'North America',
  'South America',
  'Oceania'
] as const;

export const StatsScreen: React.FC<StatsScreenProps> = ({
  stats,
  onBack,
  onStatsUpdated
}) => {
  const [confirmReset, setConfirmReset] = useState(false);

  const overallAccuracy =
    stats.totalQuestions > 0
      ? Math.round((stats.totalCorrect / stats.totalQuestions) * 100)
      : 0;

  const unlockedCount = stats.achievements.filter(a => a.unlocked).length;

  const masteryByContinent = useMemo(() => {
    const masteredSet = new Set(stats.masteredCountryIds);
    return CONTINENT_LIST.map(continent => {
      const nations = COUNTRIES_DATA.filter(c => c.continent === continent);
      const mastered = nations.filter(c => masteredSet.has(c.id)).length;
      const pct = nations.length > 0 ? Math.round((mastered / nations.length) * 100) : 0;
      return { continent, mastered, total: nations.length, pct };
    });
  }, [stats.masteredCountryIds]);

  const totalMastered = stats.masteredCountryIds.length;
  const totalNations = COUNTRIES_DATA.length;
  const worldMasteryPct =
    totalNations > 0 ? Math.round((totalMastered / totalNations) * 100) : 0;

  const handleReset = () => {
    soundManager.playClick();
    const fresh = resetPlayerStats();
    onStatsUpdated(fresh);
    setConfirmReset(false);
  };

  return (
    <div className="flex flex-col h-full bg-slate-950 text-slate-100 overflow-y-auto overflow-x-hidden px-4 py-5 @2xl:px-6 @4xl:px-8">
      <div className="w-full max-w-4xl mx-auto space-y-6 pb-4">
        {/* Top Header */}
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => {
                soundManager.playClick();
                onBack();
              }}
              aria-label="Back to Home"
              className="w-10 h-10 rounded-xl bg-slate-800 hover:bg-slate-700 flex items-center justify-center text-slate-300 hover:text-white transition-colors cursor-pointer shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <div className="min-w-0">
              <h2 className="text-base sm:text-lg font-bold text-white leading-tight truncate">
                Records &amp; Mastery
              </h2>
              <p className="text-xs text-slate-400 truncate">
                World mastery progress, daily streaks &amp; unlocked trophies
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {adManager.isNative() && (
              <button
                type="button"
                onClick={() => {
                  soundManager.playClick();
                  void adManager.openPrivacyOptions();
                }}
                className="min-h-[40px] px-3 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-800 text-xs font-medium text-slate-300 hover:text-white flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
              >
                <ShieldCheck className="w-3.5 h-3.5 text-sky-400" />
                <span className="hidden sm:inline">Ad Privacy</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => {
                soundManager.playClick();
                setConfirmReset(!confirmReset);
              }}
              className="min-h-[40px] px-3 py-2 rounded-xl bg-slate-900 hover:bg-rose-500/15 border border-slate-800 hover:border-rose-500/40 text-xs font-medium text-rose-400 flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>{confirmReset ? 'Cancel' : 'Reset'}</span>
            </button>
          </div>
        </div>

        {confirmReset && (
          <div className="p-3.5 rounded-2xl bg-rose-500/10 border border-rose-500/30 text-xs flex flex-wrap items-center justify-between gap-3">
            <span className="text-rose-200">
              Erase all mastery progress, high scores, daily streaks, and history? This cannot be undone.
            </span>
            <button
              type="button"
              onClick={handleReset}
              className="min-h-[38px] px-4 py-1.5 bg-rose-600 hover:bg-rose-500 text-white rounded-xl font-bold transition-colors cursor-pointer whitespace-nowrap"
            >
              Confirm Reset
            </button>
          </div>
        )}

        {/* KPI Overview Strip */}
        <div className="grid grid-cols-2 @2xl:grid-cols-4 gap-3">
          <div className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800/90">
            <div className="text-xs text-slate-400">Games Played</div>
            <div className="font-mono text-2xl font-bold text-white mt-1 tabular-nums">
              {stats.totalGames}
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800/90">
            <div className="text-xs text-slate-400">Global Accuracy</div>
            <div className="font-mono text-2xl font-bold text-emerald-400 mt-1 tabular-nums">
              {overallAccuracy}%
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800/90">
            <div className="text-xs text-slate-400 flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5 text-amber-400" />
              <span>Daily Streak</span>
            </div>
            <div className="font-mono text-2xl font-bold text-amber-400 mt-1 tabular-nums flex items-baseline gap-1.5">
              <span>{stats.dailyStreak}d</span>
              {stats.bestDailyStreak > 0 && (
                <span className="text-[11px] font-normal text-slate-500">
                  best {stats.bestDailyStreak}d
                </span>
              )}
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800/90">
            <div className="text-xs text-slate-400">Longest Streak</div>
            <div className="font-mono text-2xl font-bold text-sky-400 mt-1 tabular-nums flex items-center gap-1.5">
              <Flame className="w-4 h-4 text-amber-500 fill-amber-500 shrink-0" />
              <span>{stats.longestStreak}</span>
            </div>
          </div>
        </div>

        {/* World Mastery Progress by Continent */}
        <section className="p-4 rounded-2xl bg-slate-900/70 border border-slate-800/90 space-y-4">
          <div className="flex items-center justify-between gap-3">
            <h3 className="text-xs font-semibold text-slate-200 uppercase tracking-wider flex items-center gap-2">
              <Globe2 className="w-3.5 h-3.5 text-emerald-400" />
              <span>World Atlas Mastery</span>
            </h3>
            <span className="text-xs font-mono text-emerald-400 font-bold tabular-nums">
              {totalMastered} / {totalNations} ({worldMasteryPct}%)
            </span>
          </div>

          <div className="w-full h-2 rounded-full bg-slate-800 overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-emerald-500 via-sky-400 to-amber-400 transition-all duration-300"
              style={{ width: `${Math.max(worldMasteryPct, totalMastered > 0 ? 3 : 0)}%` }}
            />
          </div>

          <div className="grid grid-cols-2 @2xl:grid-cols-3 gap-3 pt-1">
            {masteryByContinent.map(item => (
              <div key={item.continent} className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-300 font-medium truncate">{item.continent}</span>
                  <span className="font-mono text-[11px] text-slate-400 tabular-nums shrink-0">
                    {item.mastered}/{item.total}
                  </span>
                </div>
                <div className="w-full h-1.5 rounded-full bg-slate-800/90 overflow-hidden">
                  <div
                    className="h-full bg-emerald-400/90 rounded-full transition-all duration-300"
                    style={{ width: `${item.pct}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Stage Progression & High Scores */}
        <section className="space-y-3">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-xs font-semibold text-slate-200 uppercase tracking-wider flex items-center gap-2">
              <Trophy className="w-3.5 h-3.5 text-amber-400" />
              <span>Stage Progression &amp; High Scores</span>
            </h3>
            <span className="text-xs font-mono text-slate-400 tabular-nums">
              {stats.highestUnlockedStage} / 4 unlocked
            </span>
          </div>

          <div className="grid grid-cols-2 @2xl:grid-cols-4 gap-3">
            {([1, 2, 3, 4] as const).map(diff => {
              const config = DIFFICULTY_CONFIG[diff];
              const score = stats.highScores[diff] || 0;
              const isLocked = diff > stats.highestUnlockedStage;
              const prevStage = diff > 1 ? DIFFICULTY_CONFIG[(diff - 1) as 1 | 2 | 3] : null;
              return (
                <div
                  key={diff}
                  className={`p-3.5 rounded-2xl border ${
                    isLocked
                      ? 'bg-slate-900/35 border-slate-800/60 opacity-75'
                      : 'bg-slate-900/70 border-slate-800/90'
                  }`}
                >
                  <div className="flex items-center justify-between gap-1.5">
                    <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                      Stage {config.stageNumber}
                    </span>
                    {isLocked ? (
                      <Lock className="w-3 h-3 text-slate-500 shrink-0" />
                    ) : (
                      <CheckCircle2 className="w-3 h-3 text-emerald-400 shrink-0" />
                    )}
                  </div>
                  <div className="text-xs font-bold text-slate-100 mt-0.5 truncate">
                    {diff === 4 ? 'Atlas Legend' : config.label}
                  </div>
                  {isLocked && prevStage ? (
                    <div className="text-[11px] text-slate-400 mt-1.5 leading-snug">
                      Reach {config.unlockMinAccuracy}%+ in {prevStage.label}
                    </div>
                  ) : (
                    <div className="font-mono text-xl font-bold text-amber-400 mt-1 tabular-nums">
                      {score.toLocaleString()}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>

        {/* Trophies & Achievements Gallery */}
        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-semibold text-slate-200 uppercase tracking-wider flex items-center gap-2">
              <Award className="w-3.5 h-3.5 text-sky-400" />
              <span>Achievements</span>
            </h3>
            <span className="text-xs font-mono text-slate-400 tabular-nums">
              {unlockedCount} / {stats.achievements.length} unlocked
            </span>
          </div>

          <div className="grid grid-cols-1 @2xl:grid-cols-2 gap-3">
            {stats.achievements.map(ach => (
              <div
                key={ach.id}
                className={`p-3.5 rounded-2xl border flex items-center gap-3 transition-colors ${
                  ach.unlocked
                    ? 'bg-amber-500/10 border-amber-500/30'
                    : 'bg-slate-900/50 border-slate-800/80 opacity-65'
                }`}
              >
                <div className="text-2xl shrink-0">{ach.icon}</div>
                <div className="min-w-0 flex-1">
                  <div className="text-xs font-bold text-slate-100 flex items-center gap-1.5">
                    <span className="truncate">{ach.title}</span>
                    {ach.unlocked ? (
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                    ) : (
                      <Lock className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                    )}
                  </div>
                  <div className="text-[11px] text-slate-400 mt-0.5 line-clamp-1">
                    {ach.description}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Recent Match Logs */}
        <section className="space-y-3">
          <h3 className="text-xs font-semibold text-slate-200 uppercase tracking-wider flex items-center gap-2">
            <History className="w-3.5 h-3.5 text-slate-400" />
            <span>Recent Match History</span>
          </h3>

          {stats.history.length === 0 ? (
            <div className="p-6 rounded-2xl bg-slate-900/50 border border-slate-800/80 text-center text-xs text-slate-400">
              No matches completed yet. Play your first challenge to start tracking your world mastery.
            </div>
          ) : (
            <div className="rounded-2xl bg-slate-900/60 border border-slate-800/90 divide-y divide-slate-800/80 overflow-hidden">
              {stats.history.map(item => (
                <div
                  key={item.id}
                  className="flex items-center justify-between gap-3 px-4 py-3 text-xs"
                >
                  <div className="min-w-0">
                    <div className="font-semibold text-slate-100 flex items-center gap-1.5 flex-wrap">
                      <span>
                        {item.mode === 'daily_challenge'
                          ? 'Daily Challenge'
                          : DIFFICULTY_CONFIG[item.difficulty].fullLabel}
                      </span>
                      <span className="text-slate-600" aria-hidden="true">·</span>
                      <span className="text-emerald-400 font-mono tabular-nums">{item.accuracy}% Accuracy</span>
                    </div>
                    <div className="text-[11px] text-slate-400 mt-0.5">
                      {new Date(item.timestamp).toLocaleDateString()} ·{' '}
                      {new Date(item.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </div>
                  </div>

                  <div className="text-right shrink-0">
                    <div className="font-mono font-bold text-amber-400 tabular-nums">
                      +{item.score.toLocaleString()} pts
                    </div>
                    <div className="text-[11px] text-slate-400 font-mono tabular-nums">
                      {item.correctAnswers} / {item.totalQuestions} Correct
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
};
