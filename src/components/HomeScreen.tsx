/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * 
 * Home Screen Component
 * Ergonomic Material 3 game launcher optimized for zero-scroll on mobile & tablet.
 * Adheres to universal frontend design standards: zero-pill typography, tactile controls,
 * and authentic cartographic command interface aesthetics.
 */

import React from 'react';
import { DIFFICULTY_CONFIG } from '../data/geoData';
import { soundManager } from '../utils/soundEffects';
import { PlayerStats } from '../utils/storage';
import {
  Play,
  Compass,
  Trophy,
  Flame,
  Globe2,
  Sparkles,
  Zap,
  Target
} from 'lucide-react';

interface HomeScreenProps {
  difficulty: 1 | 2 | 3 | 4;
  setDifficulty: (diff: 1 | 2 | 3 | 4) => void;
  gameMode: 'dual' | 'country_only' | 'capital_only';
  setGameMode: (mode: 'dual' | 'country_only' | 'capital_only') => void;
  onStartGame: () => void;
  onOpenPractice: () => void;
  onOpenStats: () => void;
  stats: PlayerStats;
}

export const HomeScreen: React.FC<HomeScreenProps> = ({
  difficulty,
  setDifficulty,
  gameMode,
  setGameMode,
  onStartGame,
  onOpenPractice,
  onOpenStats,
  stats
}) => {
  const currentDiffConfig = DIFFICULTY_CONFIG[difficulty];
  const highScore = stats.highScores[difficulty] || 0;

  return (
    <div className="flex flex-col h-full justify-between px-4 py-3 sm:py-5 max-w-xl mx-auto w-full overflow-y-auto sm:overflow-hidden relative">
      {/* Ambient background glows */}
      <div className="absolute -top-10 left-1/2 -translate-x-1/2 w-72 h-36 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute -bottom-10 right-10 w-64 h-36 bg-sky-500/10 rounded-full blur-3xl pointer-events-none" />

      {/* Hero Title & Cartographic Header */}
      <div className="text-center space-y-1.5 shrink-0 pt-1 pb-1 relative z-10">
        {/* Player-Friendly Subtitle / Kicker */}
        <div className="text-[10px] sm:text-[11px] font-semibold tracking-wider uppercase text-amber-400/90 flex items-center justify-center gap-2">
          <span className="flex items-center gap-1.5">
            <Globe2 className="w-3.5 h-3.5 text-amber-400" />
            Interactive World Geography Quiz
          </span>
        </div>

        <h1 className="text-2xl sm:text-3xl md:text-4xl font-extrabold text-white tracking-tight leading-tight">
          World Capital <span className="bg-gradient-to-r from-amber-400 via-amber-300 to-amber-500 bg-clip-text text-transparent">Challenge</span>
        </h1>
        <p className="text-[11px] sm:text-xs text-slate-400 max-w-sm mx-auto line-clamp-1">
          Master global sovereign borders, capitals &amp; geography telemetry
        </p>
      </div>

      {/* Quick Stats Strip */}
      <div className="grid grid-cols-3 gap-2 p-2.5 rounded-2xl bg-slate-900/80 border border-slate-800/90 backdrop-blur-md text-center shrink-0 shadow-lg relative z-10">
        <div className="p-1">
          <div className="text-[10px] uppercase font-mono tracking-wider text-slate-400">High Score</div>
          <div className="font-mono text-base sm:text-lg font-bold text-amber-400 tabular-nums mt-0.5">
            {highScore.toLocaleString()}
          </div>
        </div>
        <div className="border-x border-slate-800/80 p-1">
          <div className="text-[10px] uppercase font-mono tracking-wider text-slate-400">Streak</div>
          <div className="font-mono text-base sm:text-lg font-bold text-sky-400 tabular-nums flex items-center justify-center gap-1 mt-0.5">
            <Flame className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
            {stats.longestStreak}
          </div>
        </div>
        <div className="p-1">
          <div className="text-[10px] uppercase font-mono tracking-wider text-slate-400">Games Won</div>
          <div className="font-mono text-base sm:text-lg font-bold text-emerald-400 tabular-nums mt-0.5">
            {stats.totalGames}
          </div>
        </div>
      </div>

      {/* Difficulty Tier Segmented Bar */}
      <div className="space-y-1.5 shrink-0 relative z-10">
        <div className="flex items-center justify-between text-xs px-0.5">
          <span className="font-semibold text-slate-300 uppercase tracking-wide text-[11px] flex items-center gap-1.5">
            <Target className="w-3.5 h-3.5 text-amber-400" /> Difficulty Tier
          </span>
          <span className="text-[11px] text-amber-400/90 font-mono tabular-nums">
            {difficulty === 4 ? 'World Master · ' : ''}{currentDiffConfig.timePerQuestion}s · +{currentDiffConfig.pointsPerCorrect} pts
          </span>
        </div>

        <div className="grid grid-cols-4 gap-1.5 p-1 bg-slate-900/90 rounded-2xl border border-slate-800/90 backdrop-blur-md">
          {([1, 2, 3, 4] as const).map(diff => {
            const isSelected = difficulty === diff;
            const config = DIFFICULTY_CONFIG[diff];
            return (
              <button
                key={diff}
                onClick={() => {
                  soundManager.playClick();
                  setDifficulty(diff);
                }}
                className={`py-2 px-1 text-center rounded-xl transition-all duration-150 cursor-pointer ${
                  isSelected
                    ? 'bg-amber-500 text-slate-950 font-bold shadow-md shadow-amber-950/60 ring-1 ring-amber-400/50'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60 font-medium'
                }`}
              >
                <div className="text-[11px] sm:text-xs flex items-center justify-center gap-1 whitespace-nowrap">
                  <span>{config.label}</span>
                  {diff === 4 && <Sparkles className="w-2.5 h-2.5 shrink-0" />}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Quiz Mode Segmented Bar */}
      <div className="space-y-1.5 shrink-0 relative z-10">
        <div className="flex items-center justify-between text-xs px-0.5">
          <span className="font-semibold text-slate-300 uppercase tracking-wide text-[11px] flex items-center gap-1.5">
            <Zap className="w-3.5 h-3.5 text-sky-400" /> Challenge Mode
          </span>
          <span className="text-[11px] text-slate-400 font-mono">
            10 Round Session
          </span>
        </div>

        <div className="grid grid-cols-3 gap-1.5 p-1 bg-slate-900/90 rounded-2xl border border-slate-800/90 backdrop-blur-md">
          <button
            onClick={() => {
              soundManager.playClick();
              setGameMode('dual');
            }}
            className={`py-2 px-1 text-center rounded-xl text-xs transition-all duration-150 cursor-pointer ${
              gameMode === 'dual'
                ? 'bg-sky-500 text-slate-950 font-bold shadow-md shadow-sky-950/60 ring-1 ring-sky-400/50'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60 font-medium'
            }`}
          >
            Combo 2-Stage
          </button>

          <button
            onClick={() => {
              soundManager.playClick();
              setGameMode('country_only');
            }}
            className={`py-2 px-1 text-center rounded-xl text-xs transition-all duration-150 cursor-pointer ${
              gameMode === 'country_only'
                ? 'bg-sky-500 text-slate-950 font-bold shadow-md shadow-sky-950/60 ring-1 ring-sky-400/50'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60 font-medium'
            }`}
          >
            Country Only
          </button>

          <button
            onClick={() => {
              soundManager.playClick();
              setGameMode('capital_only');
            }}
            className={`py-2 px-1 text-center rounded-xl text-xs transition-all duration-150 cursor-pointer ${
              gameMode === 'capital_only'
                ? 'bg-sky-500 text-slate-950 font-bold shadow-md shadow-sky-950/60 ring-1 ring-sky-400/50'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60 font-medium'
            }`}
          >
            Capital Only
          </button>
        </div>
      </div>

      {/* Primary Action Button: Start Challenge */}
      <div className="shrink-0 pt-1 relative z-10">
        <button
          onClick={() => {
            soundManager.playClick();
            onStartGame();
          }}
          className="w-full py-3.5 sm:py-4 rounded-2xl bg-gradient-to-r from-amber-500 via-amber-400 to-amber-500 hover:brightness-110 active:scale-[0.98] text-slate-950 font-extrabold text-sm sm:text-base flex items-center justify-center gap-2.5 shadow-xl shadow-amber-950/70 border border-amber-300/40 transition-all duration-200 cursor-pointer"
        >
          <Play className="w-4 h-4 sm:w-5 sm:h-5 fill-slate-950 text-slate-950" />
          <span>Start Challenge (10 Rounds)</span>
        </button>
      </div>

      {/* Secondary Actions: Practice Explorer & Statistics */}
      <div className="grid grid-cols-2 gap-2.5 shrink-0 pt-0.5 relative z-10">
        <button
          onClick={() => {
            soundManager.playClick();
            onOpenPractice();
          }}
          className="py-2.5 px-3 rounded-2xl bg-slate-900/80 hover:bg-slate-800/90 border border-slate-800 text-xs font-semibold text-slate-200 flex items-center justify-center gap-2 transition-all cursor-pointer hover:border-slate-700 shadow-md"
        >
          <Compass className="w-3.5 h-3.5 text-sky-400" />
          <span>Explore Map</span>
        </button>

        <button
          onClick={() => {
            soundManager.playClick();
            onOpenStats();
          }}
          className="py-2.5 px-3 rounded-2xl bg-slate-900/80 hover:bg-slate-800/90 border border-slate-800 text-xs font-semibold text-slate-200 flex items-center justify-center gap-2 transition-all cursor-pointer hover:border-slate-700 shadow-md"
        >
          <Trophy className="w-3.5 h-3.5 text-amber-400" />
          <span>Trophies &amp; Stats</span>
        </button>
      </div>
    </div>
  );
};
