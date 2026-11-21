/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * 
 * World Capital Challenge - Master Application Entry Point
 * Implements Android Jetpack Compose simulator, vector GeoJSON map,
 * and complete Android Studio project center.
 */

import React, { useState, useEffect } from 'react';
import { HomeScreen } from './components/HomeScreen';
import { QuizScreen } from './components/QuizScreen';
import { PracticeScreen } from './components/PracticeScreen';
import { StatsScreen } from './components/StatsScreen';
import { AdBannerSlot } from './components/AdBannerSlot';
import { AdOverlayModal } from './components/AdOverlayModal';
import { CountryGeoFeature } from './data/geoData';
import { loadPlayerStats, PlayerStats } from './utils/storage';
import { soundManager } from './utils/soundEffects';
import { adManager } from './utils/adManager';
import {
  Globe2,
  Gamepad2,
  Smartphone,
  Maximize2,
  Compass,
  Trophy,
  Volume2,
  VolumeX,
  Sparkles,
  Wifi,
  BatteryMedium
} from 'lucide-react';

export default function App() {
  // Navigation Game Screen State
  const [gameScreen, setGameScreen] = useState<'home' | 'quiz' | 'practice' | 'stats'>('home');

  // Game Settings State
  const [difficulty, setDifficulty] = useState<1 | 2 | 3 | 4>(1); // Easy by default
  const [gameMode, setGameMode] = useState<'dual' | 'country_only' | 'capital_only'>('dual');
  const [isDeviceFrame, setIsDeviceFrame] = useState(false); // Toggle phone shell vs wide canvas
  const [isMuted, setIsMuted] = useState(() => soundManager.getMuted());

  // Player Local Statistics (Room/DataStore emulation)
  const [playerStats, setPlayerStats] = useState<PlayerStats>(loadPlayerStats);

  // Initialize Capacitor AdMob SDK (safe no-op on web preview)
  useEffect(() => {
    void adManager.initialize(soundManager.getMuted());
  }, []);

  // Current time for status bar
  const [currentTime, setCurrentTime] = useState('09:41');
  useEffect(() => {
    const updateTime = () => {
      const d = new Date();
      setCurrentTime(d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
    };
    updateTime();
    const timer = setInterval(updateTime, 30000);
    return () => clearInterval(timer);
  }, []);

  const handleLaunchSingleCountryQuiz = (country: CountryGeoFeature) => {
    setDifficulty(country.difficulty);
    setGameMode('dual');
    setGameScreen('quiz');
  };

  return (
    <div className="h-[100dvh] max-h-[100dvh] bg-carto-grid text-slate-100 flex flex-col font-sans selection:bg-amber-500/30 overflow-hidden">
      {/* Universal Top Bar Contract: 3 zones separated by gap-8 */}
      <header className="flex items-center justify-between gap-4 sm:gap-8 px-3.5 sm:px-6 py-2 sm:py-3 bg-slate-950/85 border-b border-slate-800/90 backdrop-blur-xl shrink-0 z-50">
        {/* Zone 1: Single text element wordmark */}
        <div className="flex items-center gap-2.5 whitespace-nowrap shrink-0">
          <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400 shadow-sm shadow-amber-950/40">
            <Globe2 className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-amber-400" />
          </div>
          <span className="text-sm sm:text-base font-extrabold tracking-tight text-white">
            World Capital <span className="text-amber-400">Challenge</span>
          </span>
        </div>

        {/* Zone 2: Concise single-line game navigation links */}
        <nav className="hidden md:flex items-center gap-6 text-xs font-medium text-slate-400">
          <button
            onClick={() => {
              soundManager.playClick();
              setGameScreen('home');
            }}
            className={`hover:text-amber-300 transition-colors whitespace-nowrap shrink-0 py-1 border-b-2 cursor-pointer ${
              gameScreen === 'home'
                ? 'text-amber-400 border-amber-400 font-semibold'
                : 'border-transparent'
            }`}
          >
            Play Quiz
          </button>
          <button
            onClick={() => {
              soundManager.playClick();
              setGameScreen('practice');
            }}
            className={`hover:text-amber-300 transition-colors whitespace-nowrap shrink-0 py-1 border-b-2 cursor-pointer ${
              gameScreen === 'practice'
                ? 'text-amber-400 border-amber-400 font-semibold'
                : 'border-transparent'
            }`}
          >
            World Explorer
          </button>
          <button
            onClick={() => {
              soundManager.playClick();
              setGameScreen('stats');
            }}
            className={`hover:text-amber-300 transition-colors whitespace-nowrap shrink-0 py-1 border-b-2 cursor-pointer ${
              gameScreen === 'stats'
                ? 'text-amber-400 border-amber-400 font-semibold'
                : 'border-transparent'
            }`}
          >
            Records &amp; Stats
          </button>
        </nav>

        {/* Zone 3: Primary Action & Controls */}
        <div className="flex items-center gap-2 shrink-0">
          {/* Phone Frame Toggle */}
          <button
            onClick={() => {
              soundManager.playClick();
              setIsDeviceFrame(!isDeviceFrame);
            }}
            title={isDeviceFrame ? 'Switch to Full Width Canvas' : 'Simulate Android Phone Shell'}
            className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-900/90 hover:bg-slate-800 border border-slate-800 hover:border-slate-700 text-xs text-slate-300 hover:text-white transition-all whitespace-nowrap shrink-0 shadow-sm cursor-pointer"
          >
            {isDeviceFrame ? (
              <>
                <Maximize2 className="w-3.5 h-3.5" />
                <span>Full Canvas</span>
              </>
            ) : (
              <>
                <Smartphone className="w-3.5 h-3.5" />
                <span>Phone Frame</span>
              </>
            )}
          </button>

          {/* Sound Toggle */}
          <button
            onClick={() => {
              const nextMuted = !isMuted;
              setIsMuted(nextMuted);
              soundManager.setMuted(nextMuted);
              void adManager.setMuted(nextMuted);
              if (!nextMuted) soundManager.playClick();
            }}
            title={isMuted ? 'Unmute Sound' : 'Mute Sound'}
            className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg bg-slate-800 hover:bg-slate-700 flex items-center justify-center text-slate-300 hover:text-white transition-colors cursor-pointer"
          >
            {isMuted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
          </button>
        </div>
      </header>

      {/* Main Workspace Canvas */}
      <main className="flex-1 flex flex-col p-0 sm:p-1.5 md:p-2 lg:p-3 overflow-hidden h-[calc(100dvh-3rem)]">
        {/* Live Android Simulator View */}
        <div className="flex-1 flex items-center justify-center w-full h-full overflow-hidden">
          <div
            className={`w-full transition-all duration-300 flex flex-col h-full ${
              isDeviceFrame
                ? 'max-w-[420px] max-h-[820px] bg-slate-950 rounded-[44px] border-[6px] border-slate-700/80 shadow-[0_25px_60px_-15px_rgba(0,0,0,0.9)] overflow-hidden relative'
                : 'max-w-6xl xl:max-w-7xl bg-slate-950 rounded-none sm:rounded-xl border-0 sm:border border-slate-800 shadow-2xl overflow-hidden'
            }`}
          >
            {/* Android Phone Status Bar (if phone frame enabled) */}
              {isDeviceFrame && (
                <div className="flex items-center justify-between px-6 pt-3 pb-1 bg-slate-950 text-slate-400 text-[11px] font-mono select-none shrink-0 z-30">
                  <span>{currentTime}</span>
                  {/* Camera Punchhole */}
                  <div className="w-4 h-4 rounded-full bg-slate-900 border border-slate-800" />
                  <div className="flex items-center gap-1.5">
                    <Wifi className="w-3.5 h-3.5" />
                    <span className="text-[10px]">5G</span>
                    <BatteryMedium className="w-4 h-4" />
                  </div>
                </div>
              )}

              {/* Screen Body */}
              <div className="flex-1 overflow-hidden relative flex flex-col">
                {gameScreen === 'home' && (
                  <HomeScreen
                    difficulty={difficulty}
                    setDifficulty={setDifficulty}
                    gameMode={gameMode}
                    setGameMode={setGameMode}
                    onStartGame={() => setGameScreen('quiz')}
                    onOpenPractice={() => setGameScreen('practice')}
                    onOpenStats={() => setGameScreen('stats')}
                    stats={playerStats}
                  />
                )}

                {gameScreen === 'quiz' && (
                  <QuizScreen
                    difficulty={difficulty}
                    gameMode={gameMode}
                    onExit={() => setGameScreen('home')}
                    onStatsUpdated={stats => setPlayerStats(stats)}
                  />
                )}

                {gameScreen === 'practice' && (
                  <PracticeScreen
                    onBack={() => setGameScreen('home')}
                    onLaunchSingleQuiz={handleLaunchSingleCountryQuiz}
                  />
                )}

                {gameScreen === 'stats' && (
                  <StatsScreen
                    stats={playerStats}
                    onBack={() => setGameScreen('home')}
                    onStatsUpdated={stats => setPlayerStats(stats)}
                  />
                )}

                {/* Web-only test preview modal for Interstitial & Rewarded AdMob flows */}
                <AdOverlayModal />
              </div>

              {/* Safe Adaptive Banner Slot (Only on Home & Stats — never during active Quiz gameplay) */}
              <AdBannerSlot
                visible={gameScreen === 'home' || gameScreen === 'stats'}
                bottomMarginDp={56}
              />

              {/* Bottom Android Navigation Bar (In-Game Navigation: Quiz, Explore, Stats) */}
              {gameScreen !== 'quiz' && (
                <div className="grid grid-cols-3 items-center h-14 bg-slate-950/90 border-t border-slate-800/90 backdrop-blur-xl shrink-0 select-none z-30 px-2">
                  <button
                    onClick={() => {
                      soundManager.playClick();
                      setGameScreen('home');
                    }}
                    className={`flex flex-col items-center justify-center h-full relative transition-all duration-150 cursor-pointer ${
                      gameScreen === 'home'
                        ? 'text-amber-400 font-bold'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    {gameScreen === 'home' && (
                      <div className="absolute top-0 w-8 h-0.5 bg-amber-400 rounded-full" />
                    )}
                    <Gamepad2 className="w-4 h-4" />
                    <span className="text-[10px] tracking-tight mt-0.5">Quiz</span>
                  </button>

                  <button
                    onClick={() => {
                      soundManager.playClick();
                      setGameScreen('practice');
                    }}
                    className={`flex flex-col items-center justify-center h-full relative transition-all duration-150 cursor-pointer ${
                      gameScreen === 'practice'
                        ? 'text-amber-400 font-bold'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    {gameScreen === 'practice' && (
                      <div className="absolute top-0 w-8 h-0.5 bg-amber-400 rounded-full" />
                    )}
                    <Compass className="w-4 h-4" />
                    <span className="text-[10px] tracking-tight mt-0.5">Explore</span>
                  </button>

                  <button
                    onClick={() => {
                      soundManager.playClick();
                      setGameScreen('stats');
                    }}
                    className={`flex flex-col items-center justify-center h-full relative transition-all duration-150 cursor-pointer ${
                      gameScreen === 'stats'
                        ? 'text-amber-400 font-bold'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    {gameScreen === 'stats' && (
                      <div className="absolute top-0 w-8 h-0.5 bg-amber-400 rounded-full" />
                    )}
                    <Trophy className="w-4 h-4" />
                    <span className="text-[10px] tracking-tight mt-0.5">Stats</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        </main>
      </div>
    );
  }
