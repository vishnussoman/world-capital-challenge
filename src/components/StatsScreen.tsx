/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * 
 * Statistics & Achievements Screen
 * Local Room/DataStore statistics viewer with trophies, high scores,
 * and detailed match logs.
 */

import React, { useState } from 'react';
import { PlayerStats, resetPlayerStats } from '../utils/storage';
import { DIFFICULTY_CONFIG } from '../data/geoData';
import { soundManager } from '../utils/soundEffects';
import {
  ArrowLeft,
  Trophy,
  Flame,
  Target,
  Award,
  History,
  RotateCcw,
  Sparkles,
  CheckCircle2,
  Lock
} from 'lucide-react';

interface StatsScreenProps {
  stats: PlayerStats;
  onBack: () => void;
  onStatsUpdated: (stats: PlayerStats) => void;
}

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

  const handleReset = () => {
    soundManager.playClick();
    const fresh = resetPlayerStats();
    onStatsUpdated(fresh);
    setConfirmReset(false);
  };

  return (
    <div className="flex flex-col h-full bg-slate-950 text-slate-100 overflow-y-auto px-4 py-6 md:px-8 max-w-2xl mx-auto space-y-6">
      {/* Top Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <button
            onClick={() => {
              soundManager.playClick();
              onBack();
            }}
            className="w-8 h-8 rounded-lg bg-slate-800 hover:bg-slate-700 flex items-center justify-center text-slate-300 hover:text-white transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div>
            <h2 className="text-base font-bold text-white">Records &amp; Trophies</h2>
            <p className="text-xs text-slate-400">Track your performance, high scores &amp; career achievements</p>
          </div>
        </div>

        <button
          onClick={() => setConfirmReset(!confirmReset)}
          className="text-xs text-rose-400 hover:text-rose-300 transition-colors"
        >
          {confirmReset ? 'Cancel' : 'Reset Stats'}
        </button>
      </div>

      {confirmReset && (
        <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-xs flex items-center justify-between">
          <span className="text-rose-300">Are you sure? This erases all high scores.</span>
          <button
            onClick={handleReset}
            className="px-3 py-1 bg-rose-600 hover:bg-rose-500 text-white rounded-lg font-bold"
          >
            Confirm Reset
          </button>
        </div>
      )}

      {/* KPI Overview Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
        <div className="p-3 rounded-2xl bg-slate-900/80 border border-slate-800">
          <div className="text-[10px] text-slate-400">Games Played</div>
          <div className="font-mono text-xl font-bold text-white mt-1 tabular-nums">
            {stats.totalGames}
          </div>
        </div>

        <div className="p-3 rounded-2xl bg-slate-900/80 border border-slate-800">
          <div className="text-[10px] text-slate-400">Total Correct</div>
          <div className="font-mono text-xl font-bold text-emerald-400 mt-1 tabular-nums">
            {stats.totalCorrect}
          </div>
        </div>

        <div className="p-3 rounded-2xl bg-slate-900/80 border border-slate-800">
          <div className="text-[10px] text-slate-400">Global Accuracy</div>
          <div className="font-mono text-xl font-bold text-amber-400 mt-1 tabular-nums">
            {overallAccuracy}%
          </div>
        </div>

        <div className="p-3 rounded-2xl bg-slate-900/80 border border-slate-800">
          <div className="text-[10px] text-slate-400">Longest Streak</div>
          <div className="font-mono text-xl font-bold text-sky-400 mt-1 tabular-nums flex items-center gap-1">
            <Flame className="w-4 h-4 text-amber-500 fill-amber-500" />
            {stats.longestStreak}
          </div>
        </div>
      </div>

      {/* High Scores by Difficulty Tier */}
      <div className="space-y-2.5">
        <h3 className="text-xs font-semibold text-slate-300 uppercase tracking-wider flex items-center gap-2">
          <Trophy className="w-3.5 h-3.5 text-amber-400" />
          <span>High Scores by Difficulty</span>
        </h3>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {([1, 2, 3, 4] as const).map(diff => {
            const config = DIFFICULTY_CONFIG[diff];
            const score = stats.highScores[diff] || 0;
            return (
              <div
                key={diff}
                className="p-3 rounded-xl bg-slate-900/50 border border-slate-800"
              >
                <div className="text-xs font-semibold text-slate-300">{config.label}</div>
                <div className="font-mono text-lg font-bold text-amber-400 mt-1 tabular-nums">
                  {score.toLocaleString()}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Trophies & Achievements Gallery */}
      <div className="space-y-2.5">
        <h3 className="text-xs font-semibold text-slate-300 uppercase tracking-wider flex items-center gap-2">
          <Award className="w-3.5 h-3.5 text-sky-400" />
          <span>Achievements ({stats.achievements.filter(a => a.unlocked).length}/{stats.achievements.length})</span>
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {stats.achievements.map(ach => (
            <div
              key={ach.id}
              className={`p-3 rounded-xl border flex items-center gap-3 transition-all ${
                ach.unlocked
                  ? 'bg-amber-500/10 border-amber-500/30'
                  : 'bg-slate-900/40 border-slate-800/80 opacity-60'
              }`}
            >
              <div className="text-2xl shrink-0">{ach.icon}</div>
              <div className="min-w-0 flex-1">
                <div className="text-xs font-bold text-slate-100 flex items-center gap-1.5">
                  <span>{ach.title}</span>
                  {ach.unlocked ? (
                    <CheckCircle2 className="w-3 h-3 text-emerald-400" />
                  ) : (
                    <Lock className="w-3 h-3 text-slate-500" />
                  )}
                </div>
                <div className="text-[10px] text-slate-400 mt-0.5 line-clamp-1">
                  {ach.description}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Recent Match Logs */}
      <div className="space-y-2.5">
        <h3 className="text-xs font-semibold text-slate-300 uppercase tracking-wider flex items-center gap-2">
          <History className="w-3.5 h-3.5 text-purple-400" />
          <span>Recent Match History</span>
        </h3>

        {stats.history.length === 0 ? (
          <div className="p-4 rounded-xl bg-slate-900/40 border border-slate-800/60 text-center text-xs text-slate-500">
            No matches completed yet. Play your first quiz to record statistics!
          </div>
        ) : (
          <div className="space-y-1.5 max-h-56 overflow-y-auto pr-1">
            {stats.history.map(item => (
              <div
                key={item.id}
                className="flex items-center justify-between p-3 rounded-xl bg-slate-900/50 border border-slate-800/80 text-xs"
              >
                <div>
                  <div className="font-semibold text-slate-200">
                    {DIFFICULTY_CONFIG[item.difficulty].label} · {item.accuracy}% Accuracy
                  </div>
                  <div className="text-[10px] text-slate-500">
                    {new Date(item.timestamp).toLocaleDateString()} {new Date(item.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </div>
                </div>

                <div className="text-right">
                  <div className="font-mono font-bold text-amber-400 tabular-nums">
                    +{item.score} pts
                  </div>
                  <div className="text-[10px] text-slate-400">
                    {item.correctAnswers} / {item.totalQuestions} Correct
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
