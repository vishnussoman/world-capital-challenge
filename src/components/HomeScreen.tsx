/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * Home Screen Component
 * Zero-overflow, fit-to-screen launcher across Phone, Tablet, and Desktop:
 * - Zero horizontal scrolling on every viewport size
 * - Clean fit-to-screen vertical rhythm on mobile, tablet, and desktop
 * - Daily World Challenge habit card + Streak, Region Focus selector,
 *   Difficulty & Game Mode segmented controls, and live World Atlas preview
 */

import React, { useEffect, useState } from 'react';
import { COUNTRIES_DATA, ContinentFilter, DIFFICULTY_CONFIG } from '../data/geoData';
import { InteractiveMap } from './InteractiveMap';
import { soundManager } from '../utils/soundEffects';
import { getTodayDateKey, PlayerStats } from '../utils/storage';
import {
  Play,
  Compass,
  Trophy,
  Flame,
  Globe2,
  Zap,
  Target,
  Calendar,
  CheckCircle2,
  MapPin,
  ChevronDown,
  Lock
} from 'lucide-react';

interface HomeScreenProps {
  difficulty: 1 | 2 | 3 | 4;
  setDifficulty: (diff: 1 | 2 | 3 | 4) => void;
  gameMode: 'dual' | 'country_only' | 'capital_only';
  setGameMode: (mode: 'dual' | 'country_only' | 'capital_only') => void;
  region: ContinentFilter;
  setRegion: (region: ContinentFilter) => void;
  onStartGame: () => void;
  onStartDailyChallenge: () => void;
  onOpenPractice: () => void;
  onOpenStats: () => void;
  stats: PlayerStats;
}

const REGION_OPTIONS: { id: ContinentFilter; label: string }[] = [
  { id: 'All', label: 'All World' },
  { id: 'Europe', label: 'Europe' },
  { id: 'Asia', label: 'Asia' },
  { id: 'Africa', label: 'Africa' },
  { id: 'North America', label: 'North America' },
  { id: 'South America', label: 'South America' },
  { id: 'Oceania', label: 'Oceania' }
];

const SPOTLIGHT_COUNTRIES = COUNTRIES_DATA.slice(0, 18);

export const HomeScreen: React.FC<HomeScreenProps> = ({
  difficulty,
  setDifficulty,
  gameMode,
  setGameMode,
  region,
  setRegion,
  onStartGame,
  onStartDailyChallenge,
  onOpenPractice,
  onOpenStats,
  stats
}) => {
  const currentDiffConfig = DIFFICULTY_CONFIG[difficulty];
  const highScore = stats.highScores[difficulty] || 0;
  const accuracy =
    stats.totalQuestions > 0
      ? Math.round((stats.totalCorrect / stats.totalQuestions) * 100)
      : 0;

  const todayKey = getTodayDateKey();
  const todayDaily = stats.dailyResults[todayKey];
  const masteredCount = stats.masteredCountryIds.length;
  const totalNations = COUNTRIES_DATA.length;

  const regionCount =
    region === 'All'
      ? totalNations
      : COUNTRIES_DATA.filter(c => c.continent === region).length;
  const roundCount = Math.min(10, regionCount);

  // Inline unlock hint when user taps a locked stage
  const [lockedHintStage, setLockedHintStage] = useState<2 | 3 | 4 | null>(null);
  const activeLockedHint =
    lockedHintStage && lockedHintStage > stats.highestUnlockedStage ? lockedHintStage : null;

  // Gently cycle featured spotlight nations on tablet/desktop atlas preview
  const [spotlightIndex, setSpotlightIndex] = useState(0);
  useEffect(() => {
    const id = window.setInterval(() => {
      setSpotlightIndex(prev => (prev + 1) % Math.max(SPOTLIGHT_COUNTRIES.length, 1));
    }, 5000);
    return () => clearInterval(id);
  }, []);

  const spotlightCountry = SPOTLIGHT_COUNTRIES[spotlightIndex] || COUNTRIES_DATA[0];

  return (
    <div className="flex-1 h-full relative overflow-hidden flex flex-col">
      {/* Clipped atmospheric backdrop — strictly isolated inside overflow-hidden so it NEVER triggers scrollbars */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none" aria-hidden="true">
        <div className="absolute -top-12 left-1/3 w-72 h-40 bg-amber-500/8 rounded-full blur-3xl" />
        <div className="absolute -bottom-12 right-12 w-64 h-40 bg-sky-500/8 rounded-full blur-3xl" />
      </div>

      {/* Scrollable safety wrapper: fits cleanly without scrolling on normal phones/tablets/desktops, scrolls vertically only on tiny screens */}
      <div className="flex-1 h-full overflow-y-auto overflow-x-hidden px-3.5 py-2.5 @2xl:px-6 @2xl:py-4 @4xl:px-8 relative z-10 flex flex-col">
        <div className="w-full max-w-lg @2xl:max-w-2xl @4xl:max-w-5xl @6xl:max-w-6xl mx-auto min-h-full @4xl:min-h-0 @4xl:my-auto grid grid-cols-1 @4xl:grid-cols-12 gap-3 @4xl:gap-7 @4xl:items-center">
          {/* Left Column (Wide Canvas @4xl+): Live Interactive World Atlas Showcase */}
          <div className="hidden @4xl:flex @4xl:col-span-6 @5xl:col-span-7 flex-col gap-4 h-full justify-center min-w-0">
            <div className="space-y-2">
              <div className="text-xs font-semibold tracking-wider uppercase text-amber-400 flex items-center gap-2">
                <Globe2 className="w-4 h-4 text-amber-400" />
                <span>{totalNations} Verified Nations · Offline Ready</span>
              </div>
              <h1 className="text-3xl @5xl:text-4xl font-extrabold text-white tracking-tight leading-[1.15] [text-wrap:balance]">
                Master Every Border &amp;{' '}
                <span className="bg-gradient-to-r from-amber-400 via-amber-300 to-amber-500 bg-clip-text text-transparent">
                  Capital City
                </span>
              </h1>
              <p className="text-sm text-slate-400 max-w-lg leading-relaxed">
                Pinpoint sovereign nations on authentic vector borders, drill by continent, and keep your daily geography streak alive.
              </p>
            </div>

            {/* Live Vector Map Showcase Frame */}
            <div className="relative w-full aspect-[16/10] rounded-2xl overflow-hidden border border-slate-800/90 shadow-2xl bg-slate-950">
              <InteractiveMap
                highlightedCountryId={spotlightCountry?.id || null}
                autoZoomOnHighlight={false}
                showLabels={false}
                interactive={false}
                compactMode={true}
              />

              {spotlightCountry && (
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950/95 via-slate-950/70 to-transparent px-4 pt-8 pb-3.5 flex items-end justify-between gap-4 pointer-events-none">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className="text-2xl shrink-0">{spotlightCountry.flag}</span>
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-white truncate">
                        {spotlightCountry.name}
                      </div>
                      <div className="text-[11px] text-slate-300 flex items-center gap-1.5">
                        <span className="truncate">Capital: {spotlightCountry.capital}</span>
                        <span className="text-slate-600" aria-hidden="true">·</span>
                        <span className="text-slate-400 shrink-0">{spotlightCountry.continent}</span>
                      </div>
                    </div>
                  </div>

                  <div className="text-[11px] font-mono text-slate-400 tabular-nums shrink-0">
                    {masteredCount > 0
                      ? `${masteredCount} / ${totalNations} Mastered`
                      : `${totalNations} Nations · Offline Ready`}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Right Column (Full width on Mobile/Tablet Portrait, 6/5 cols on Wide/Landscape @4xl+) */}
          <div className="col-span-1 @4xl:col-span-6 @5xl:col-span-5 flex flex-col gap-2.5 @2xl:gap-3 w-full min-w-0">
            {/* Mobile & Portrait Tablet Live World Atlas Hero (flexes smoothly on tall phones to showcase the map with zero dead space) */}
            <button
              type="button"
              onClick={() => {
                soundManager.playClick();
                onOpenPractice();
              }}
              aria-label="Open Interactive World Explorer"
              className="block @4xl:hidden relative w-full flex-1 min-h-[124px] max-h-[210px] @2xl:min-h-[144px] @2xl:max-h-[230px] rounded-2xl overflow-hidden border border-slate-800/90 hover:border-amber-500/40 shadow-xl bg-slate-950 text-left cursor-pointer group transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
            >
              <InteractiveMap
                highlightedCountryId={spotlightCountry?.id || null}
                autoZoomOnHighlight={false}
                showLabels={false}
                interactive={false}
                compactMode={true}
              />

              {/* Subtle top-left live atlas badge */}
              <div className="absolute top-2.5 left-3 pointer-events-none flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wider text-amber-300/90">
                <Globe2 className="w-3 h-3 text-amber-400 shrink-0" />
                <span>{totalNations} Verified Nations</span>
              </div>

              {spotlightCountry && (
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950/95 via-slate-950/70 to-transparent px-3.5 pt-6 pb-2.5 flex items-end justify-between gap-2 pointer-events-none">
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="text-xl shrink-0">{spotlightCountry.flag}</span>
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-white truncate">
                        {spotlightCountry.name}
                      </div>
                      <div className="text-[11px] text-slate-300 truncate">
                        Capital: {spotlightCountry.capital} · {spotlightCountry.continent}
                      </div>
                    </div>
                  </div>
                  <span className="text-[10px] font-semibold text-sky-300 group-hover:text-sky-200 flex items-center gap-1 shrink-0">
                    <Compass className="w-3 h-3 shrink-0" />
                    <span>Explore</span>
                  </span>
                </div>
              )}
            </button>

            {/* Daily World Challenge Habit Card */}
            <button
              type="button"
              onClick={() => {
                soundManager.playClick();
                onStartDailyChallenge();
              }}
              className={`w-full text-left px-3 py-2.5 rounded-2xl border flex items-center justify-between gap-2.5 transition-all duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 ${
                todayDaily
                  ? 'bg-emerald-500/10 border-emerald-500/30 hover:bg-emerald-500/15'
                  : 'bg-gradient-to-r from-amber-500/12 via-slate-900/90 to-sky-500/12 border-amber-500/30 hover:border-amber-400/55'
              }`}
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <div
                  className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 border ${
                    todayDaily
                      ? 'bg-emerald-500/20 border-emerald-500/40 text-emerald-400'
                      : 'bg-amber-500/15 border-amber-500/35 text-amber-400'
                  }`}
                >
                  {todayDaily ? (
                    <CheckCircle2 className="w-4 h-4" />
                  ) : (
                    <Calendar className="w-4 h-4" />
                  )}
                </div>
                <div className="min-w-0">
                  <div className="text-xs font-bold text-white flex items-center gap-1.5">
                    <span className="truncate">Daily World Challenge</span>
                    {stats.dailyStreak > 0 && (
                      <span className="inline-flex items-center gap-0.5 text-[11px] font-mono text-amber-400 shrink-0 tabular-nums">
                        <Flame className="w-3 h-3 fill-amber-500 text-amber-500" />
                        {stats.dailyStreak}d
                      </span>
                    )}
                  </div>
                  <div className="text-[11px] text-slate-300 truncate mt-0.5">
                    {todayDaily
                      ? `Grade ${todayDaily.grade} (${todayDaily.accuracy}%) · Tap to replay`
                      : '5 global nations · Same daily run for everyone'}
                  </div>
                </div>
              </div>

              <span
                className={`shrink-0 text-[11px] font-bold px-2.5 py-1.5 rounded-lg border ${
                  todayDaily
                    ? 'bg-emerald-500/15 border-emerald-500/35 text-emerald-300'
                    : 'bg-amber-500/15 border-amber-400/40 text-amber-300'
                }`}
              >
                {todayDaily ? 'Replay' : 'Play'}
              </span>
            </button>

            {/* Quick Stats Strip (Single Elevation Surface) */}
            <div className="grid grid-cols-3 divide-x divide-slate-800/80 py-2 px-1.5 rounded-2xl bg-slate-900/80 border border-slate-800/90 text-center">
              <div className="px-1.5 min-w-0">
                <div className="text-[10px] font-medium text-slate-400 truncate">Best Score</div>
                <div className="font-mono text-sm @2xl:text-base font-bold text-amber-400 tabular-nums mt-0.5 truncate">
                  {highScore.toLocaleString()}
                </div>
              </div>
              <div className="px-1.5 min-w-0">
                <div className="text-[10px] font-medium text-slate-400 truncate">Mastered</div>
                <div className="font-mono text-sm @2xl:text-base font-bold text-sky-400 tabular-nums mt-0.5 truncate">
                  {masteredCount}
                  <span className="text-[10px] font-normal text-slate-500">/{totalNations}</span>
                </div>
              </div>
              <div className="px-1.5 min-w-0">
                <div className="text-[10px] font-medium text-slate-400 truncate">
                  {stats.totalGames > 0 ? 'Accuracy' : 'Games'}
                </div>
                <div className="font-mono text-sm @2xl:text-base font-bold text-emerald-400 tabular-nums mt-0.5 truncate">
                  {stats.totalGames > 0 ? `${accuracy}%` : stats.totalGames}
                </div>
              </div>
            </div>

            {/* Sequential Challenge Stage Selector */}
            <div className="space-y-1">
              <div className="flex items-center justify-between text-xs px-0.5 gap-2">
                <span className="font-semibold text-slate-200 flex items-center gap-1.5 min-w-0">
                  <Target className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                  <span className="truncate">{currentDiffConfig.fullLabel}</span>
                </span>
                <span className="text-[11px] text-slate-400 font-mono tabular-nums shrink-0">
                  {currentDiffConfig.timePerQuestion}s · +{currentDiffConfig.pointsPerCorrect} pts
                </span>
              </div>

              <div
                className="grid grid-cols-4 gap-1 p-1 bg-slate-900/90 rounded-2xl border border-slate-800/90"
                role="radiogroup"
                aria-label="Challenge stage"
              >
                {([1, 2, 3, 4] as const).map(diff => {
                  const isLocked = diff > stats.highestUnlockedStage;
                  const isSelected = difficulty === diff && !isLocked;
                  const config = DIFFICULTY_CONFIG[diff];
                  return (
                    <button
                      key={diff}
                      type="button"
                      role="radio"
                      aria-checked={isSelected}
                      aria-disabled={isLocked}
                      title={
                        isLocked
                          ? `Locked · Reach ${config.unlockMinAccuracy}%+ accuracy in ${DIFFICULTY_CONFIG[(diff - 1) as 1 | 2 | 3].label} to unlock`
                          : `${config.fullLabel} (${config.tierHint})`
                      }
                      onClick={() => {
                        soundManager.playClick();
                        if (isLocked) {
                          setLockedHintStage(diff as 2 | 3 | 4);
                        } else {
                          setLockedHintStage(null);
                          setDifficulty(diff);
                        }
                      }}
                      className={`min-h-[36px] min-w-0 py-1.5 px-1 text-center rounded-xl text-[11px] @2xl:text-xs transition-all duration-150 cursor-pointer flex items-center justify-center gap-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 ${
                        isSelected
                          ? 'bg-amber-500 text-slate-950 font-bold shadow-md shadow-amber-950/60'
                          : isLocked
                          ? 'text-slate-500 bg-slate-950/40 hover:bg-slate-800/40 font-medium'
                          : 'text-slate-300 hover:text-slate-100 hover:bg-slate-800/60 font-medium'
                      }`}
                    >
                      {isLocked && <Lock className="w-2.5 h-2.5 shrink-0 opacity-80" />}
                      <span className="truncate">{config.label}</span>
                    </button>
                  );
                })}
              </div>

              {activeLockedHint && (
                <div className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-amber-500/10 border border-amber-500/25 text-[11px] text-amber-200 leading-snug">
                  <Lock className="w-3 h-3 text-amber-400 shrink-0" />
                  <span>
                    Unlock <strong className="text-white">{DIFFICULTY_CONFIG[activeLockedHint].fullLabel}</strong>:
                    Score{' '}
                    <span className="font-mono font-bold text-amber-300">
                      {DIFFICULTY_CONFIG[activeLockedHint].unlockMinAccuracy}%+
                    </span>{' '}
                    in a <strong className="text-white">{DIFFICULTY_CONFIG[(activeLockedHint - 1) as 1 | 2 | 3].label}</strong> match.
                  </span>
                </div>
              )}
            </div>

            {/* Quiz Mode Segmented Control */}
            <div className="space-y-1">
              <div className="flex items-center justify-between text-xs px-0.5 gap-2">
                <span className="font-semibold text-slate-200 flex items-center gap-1.5 shrink-0">
                  <Zap className="w-3.5 h-3.5 text-sky-400 shrink-0" />
                  <span>Game Mode</span>
                </span>
                <span className="text-[11px] text-slate-400 font-mono tabular-nums shrink-0">
                  {roundCount} Rounds
                </span>
              </div>

              <div
                className="grid grid-cols-3 gap-1 p-1 bg-slate-900/90 rounded-2xl border border-slate-800/90"
                role="radiogroup"
                aria-label="Game mode"
              >
                {[
                  { id: 'dual' as const, label: '2-Stage Combo' },
                  { id: 'country_only' as const, label: 'Country Only' },
                  { id: 'capital_only' as const, label: 'Capital Only' }
                ].map(mode => {
                  const active = gameMode === mode.id;
                  return (
                    <button
                      key={mode.id}
                      type="button"
                      role="radio"
                      aria-checked={active}
                      onClick={() => {
                        soundManager.playClick();
                        setGameMode(mode.id);
                      }}
                      className={`min-h-[36px] min-w-0 py-1.5 px-1 text-center rounded-xl text-[11px] @2xl:text-xs transition-all duration-150 cursor-pointer truncate focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 ${
                        active
                          ? 'bg-sky-500 text-slate-950 font-bold shadow-md shadow-sky-950/60'
                          : 'text-slate-400 hover:text-slate-100 hover:bg-slate-800/60 font-medium'
                      }`}
                    >
                      {mode.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Region Focus Inline Selector (Zero horizontal scrolling, saves vertical space) */}
            <div className="flex items-center justify-between gap-3 px-3 py-2 rounded-2xl bg-slate-900/90 border border-slate-800/90">
              <label
                htmlFor="region-focus-select"
                className="text-xs font-semibold text-slate-200 flex items-center gap-1.5 shrink-0"
              >
                <MapPin className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                <span>Region</span>
              </label>

              <div className="relative flex-1 max-w-[220px]">
                <select
                  id="region-focus-select"
                  value={region}
                  onChange={e => {
                    soundManager.playClick();
                    setRegion(e.target.value as ContinentFilter);
                  }}
                  className="w-full appearance-none min-h-[34px] pl-3 pr-8 py-1 rounded-xl bg-slate-800/90 hover:bg-slate-800 border border-slate-700/80 text-xs font-semibold text-emerald-300 cursor-pointer focus:outline-none focus:ring-2 focus:ring-emerald-400/60"
                >
                  {REGION_OPTIONS.map(opt => {
                    const count =
                      opt.id === 'All'
                        ? totalNations
                        : COUNTRIES_DATA.filter(c => c.continent === opt.id).length;
                    return (
                      <option key={opt.id} value={opt.id} className="bg-slate-900 text-slate-100">
                        {opt.label} ({count})
                      </option>
                    );
                  })}
                </select>
                <ChevronDown className="w-3.5 h-3.5 text-slate-400 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              </div>
            </div>

            {/* Primary Focal CTA: Single unmistakable hero action */}
            <div className="pt-0.5 space-y-2 shrink-0">
              <button
                type="button"
                onClick={() => {
                  soundManager.playClick();
                  onStartGame();
                }}
                className="w-full min-h-[50px] py-3 px-5 rounded-2xl bg-gradient-to-r from-amber-500 via-amber-400 to-amber-500 hover:brightness-110 active:scale-[0.98] text-slate-950 font-extrabold text-sm @2xl:text-base flex items-center justify-center gap-2 shadow-xl shadow-amber-950/60 border border-amber-300/40 transition-all duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300"
              >
                <Play className="w-4 h-4 fill-slate-950 text-slate-950 shrink-0" />
                <span className="truncate">
                  {region === 'All'
                    ? `Start ${currentDiffConfig.label} Stage`
                    : `Start ${region} · ${currentDiffConfig.label}`}
                </span>
              </button>

              {/* Secondary Actions: Shown only on wide desktop canvas (@4xl+) so mobile/tablet never duplicate bottom or top nav */}
              <div className="hidden @4xl:grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => {
                    soundManager.playClick();
                    onOpenPractice();
                  }}
                  className="min-h-[40px] min-w-0 py-2 px-3 rounded-xl bg-slate-900/85 hover:bg-slate-800/90 border border-slate-800 hover:border-slate-700 text-xs font-semibold text-slate-200 flex items-center justify-center gap-1.5 transition-all duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
                >
                  <Compass className="w-4 h-4 text-sky-400 shrink-0" />
                  <span className="truncate">Explore Map</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    soundManager.playClick();
                    onOpenStats();
                  }}
                  className="min-h-[40px] min-w-0 py-2 px-3 rounded-xl bg-slate-900/85 hover:bg-slate-800/90 border border-slate-800 hover:border-slate-700 text-xs font-semibold text-slate-200 flex items-center justify-center gap-1.5 transition-all duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
                >
                  <Trophy className="w-4 h-4 text-amber-400 shrink-0" />
                  <span className="truncate">Records &amp; Stats</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
