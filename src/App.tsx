/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * 
 * Atlas Quest: World Capitals - Master Application Entry Point
 * Implements responsive web & Android Capacitor layout, vector GeoJSON map,
 * sequential stage progression, and offline geography mastery.
 */

import React, { useState, useEffect, useRef } from 'react';
import { HomeScreen } from './components/HomeScreen';
import { QuizScreen } from './components/QuizScreen';
import { PracticeScreen } from './components/PracticeScreen';
import { StatsScreen } from './components/StatsScreen';
import { AdBannerSlot } from './components/AdBannerSlot';
import { AdOverlayModal } from './components/AdOverlayModal';
import { CountryGeoFeature, ContinentFilter } from './data/geoData';
import { loadPlayerStats, PlayerStats } from './utils/storage';
import { soundManager } from './utils/soundEffects';
import { adManager } from './utils/adManager';
import {
  Globe2,
  Gamepad2,
  Smartphone,
  Tablet,
  Maximize2,
  Compass,
  Trophy,
  Volume2,
  VolumeX,
  Wifi,
  BatteryMedium
} from 'lucide-react';

type ViewportFrameMode = 'full' | 'tablet' | 'phone';

export default function App() {
  // Navigation Game Screen State
  const [gameScreen, setGameScreen] = useState<'home' | 'quiz' | 'practice' | 'stats'>('home');

  // Game Settings State
  const [difficulty, setDifficulty] = useState<1 | 2 | 3 | 4>(1); // Easy by default
  const [gameMode, setGameMode] = useState<'dual' | 'country_only' | 'capital_only'>('dual');
  const [region, setRegion] = useState<ContinentFilter>('All');
  const [isDailyChallenge, setIsDailyChallenge] = useState(false);
  const [initialQuizCountry, setInitialQuizCountry] = useState<CountryGeoFeature | null>(null);
  const [frameMode, setFrameMode] = useState<ViewportFrameMode>('full'); // Web preview simulator (Full / Tablet / Phone)
  const [isMuted, setIsMuted] = useState(() => soundManager.getMuted());
  const [isCompactViewport, setIsCompactViewport] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth < 768 : true
  );
  const bottomNavRef = useRef<HTMLDivElement | null>(null);
  const [bottomNavHeightDp, setBottomNavHeightDp] = useState<number>(56);
  const isNativeApp = adManager.isNative();

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const onResize = () => setIsCompactViewport(window.innerWidth < 768);
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  // Measure actual bottom nav height (includes Android gesture-bar safe-area inset)
  // so the native AdMob banner never overlaps navigation icons.
  useEffect(() => {
    if (gameScreen === 'quiz') return;
    const measure = () => {
      const el = bottomNavRef.current;
      if (el) {
        const rect = el.getBoundingClientRect();
        if (rect.height > 0) {
          setBottomNavHeightDp(Math.ceil(rect.height));
          return;
        }
      }
      setBottomNavHeightDp(frameMode === 'phone' || isCompactViewport ? 56 : 0);
    };
    measure();
    if (typeof ResizeObserver !== 'undefined' && bottomNavRef.current) {
      const observer = new ResizeObserver(measure);
      observer.observe(bottomNavRef.current);
      return () => observer.disconnect();
    }
    window.addEventListener('resize', measure);
    return () => window.removeEventListener('resize', measure);
  }, [gameScreen, frameMode, isCompactViewport]);

  // Player Local Statistics (Offline persistent storage)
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

  const handleStatsUpdated = (stats: PlayerStats) => {
    setPlayerStats(stats);
    setDifficulty(prev => (prev > stats.highestUnlockedStage ? stats.highestUnlockedStage : prev));
  };

  const handleLaunchSingleCountryQuiz = (country: CountryGeoFeature) => {
    const allowedStage = Math.min(country.difficulty, playerStats.highestUnlockedStage) as 1 | 2 | 3 | 4;
    setDifficulty(allowedStage);
    setGameMode('dual');
    setRegion('All');
    setIsDailyChallenge(false);
    setInitialQuizCountry(country);
    setGameScreen('quiz');
  };

  return (
    <div className="h-[100dvh] max-h-[100dvh] bg-carto-grid text-slate-100 flex flex-col font-sans selection:bg-amber-500/30 overflow-hidden">
      {/* Universal Top Bar: clean responsive spacing across phone, 768px tablet, and desktop */}
      <header className="flex items-center justify-between gap-3 lg:gap-8 px-3.5 sm:px-5 lg:px-6 pt-[calc(0.5rem+env(safe-area-inset-top))] pb-2 sm:py-2.5 bg-slate-950/85 border-b border-slate-800/90 backdrop-blur-xl shrink-0 z-50">
        {/* Zone 1: Brand wordmark */}
        <div className="flex items-center gap-2 whitespace-nowrap shrink-0">
          <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400 shadow-sm shadow-amber-950/40">
            <Globe2 className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-amber-400" />
          </div>
          <span className="text-sm sm:text-base font-extrabold tracking-tight text-white">
            Atlas <span className="text-amber-400">Quest</span>
          </span>
        </div>

        {/* Zone 2: Concise single-line game navigation links */}
        <nav className="hidden md:flex items-center gap-4 lg:gap-6 text-xs font-medium text-slate-400">
          <button
            type="button"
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
            type="button"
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
            type="button"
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
          {/* Viewport Frame Switcher (Web preview only — cycles Full -> Tablet -> Phone; hidden on native builds) */}
          {!isNativeApp && (
            <button
              type="button"
              onClick={() => {
                soundManager.playClick();
                setFrameMode(prev =>
                  prev === 'full' ? 'tablet' : prev === 'tablet' ? 'phone' : 'full'
                );
              }}
              title={
                frameMode === 'full'
                  ? 'Switch to Tablet Preview (768px)'
                  : frameMode === 'tablet'
                  ? 'Switch to Phone Preview (420px)'
                  : 'Switch to Full Width Canvas'
              }
              className="hidden sm:flex items-center gap-1.5 px-2.5 lg:px-3 py-1.5 rounded-xl bg-slate-900/90 hover:bg-slate-800 border border-slate-800 hover:border-slate-700 text-xs text-slate-300 hover:text-white transition-all whitespace-nowrap shrink-0 shadow-sm cursor-pointer"
            >
              {frameMode === 'full' ? (
                <>
                  <Tablet className="w-3.5 h-3.5" />
                  <span className="hidden lg:inline">Tablet</span>
                </>
              ) : frameMode === 'tablet' ? (
                <>
                  <Smartphone className="w-3.5 h-3.5" />
                  <span className="hidden lg:inline">Phone</span>
                </>
              ) : (
                <>
                  <Maximize2 className="w-3.5 h-3.5" />
                  <span className="hidden lg:inline">Full Canvas</span>
                </>
              )}
            </button>
          )}

          {/* Sound Toggle */}
          <button
            type="button"
            onClick={() => {
              const nextMuted = !isMuted;
              setIsMuted(nextMuted);
              soundManager.setMuted(nextMuted);
              void adManager.setMuted(nextMuted);
              if (!nextMuted) soundManager.playClick();
            }}
            title={isMuted ? 'Unmute Sound' : 'Mute Sound'}
            aria-label={isMuted ? 'Unmute Sound' : 'Mute Sound'}
            className="w-9 h-9 rounded-xl bg-slate-800 hover:bg-slate-700 flex items-center justify-center text-slate-300 hover:text-white transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
          >
            {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
          </button>
        </div>
      </header>

      {/* Main Workspace Canvas */}
      <main className="flex-1 flex flex-col p-0 sm:p-1.5 md:p-2 lg:p-3 overflow-hidden min-h-0">
        {/* Live Responsive Device / Canvas Frame */}
        <div className="flex-1 flex items-center justify-center w-full h-full overflow-hidden">
          <div
            className={`@container w-full transition-all duration-300 flex flex-col h-full ${
              frameMode === 'phone'
                ? 'max-w-[420px] max-h-[820px] bg-slate-950 rounded-[44px] border-[6px] border-slate-700/80 shadow-[0_25px_60px_-15px_rgba(0,0,0,0.9)] overflow-hidden relative'
                : frameMode === 'tablet'
                ? 'max-w-[820px] max-h-[1080px] bg-slate-950 rounded-[28px] border-[6px] border-slate-700/80 shadow-[0_25px_60px_-15px_rgba(0,0,0,0.9)] overflow-hidden relative'
                : 'max-w-6xl xl:max-w-7xl bg-slate-950 rounded-none sm:rounded-xl border-0 sm:border border-slate-800 shadow-2xl overflow-hidden'
            }`}
          >
            {/* Device Status Bar (when Phone or Tablet frame preview is enabled) */}
              {frameMode !== 'full' && (
                <div className="flex items-center justify-between px-6 pt-2.5 pb-1 bg-slate-950 text-slate-400 text-[11px] font-mono select-none shrink-0 z-30">
                  <span>{currentTime}</span>
                  {frameMode === 'phone' ? (
                    <div className="w-4 h-4 rounded-full bg-slate-900 border border-slate-800" />
                  ) : (
                    <span className="text-[10px] text-slate-500">Tablet Preview</span>
                  )}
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
                    region={region}
                    setRegion={setRegion}
                    onStartGame={() => {
                      setIsDailyChallenge(false);
                      setInitialQuizCountry(null);
                      setGameScreen('quiz');
                    }}
                    onStartDailyChallenge={() => {
                      setIsDailyChallenge(true);
                      setInitialQuizCountry(null);
                      setGameScreen('quiz');
                    }}
                    onOpenPractice={() => setGameScreen('practice')}
                    onOpenStats={() => setGameScreen('stats')}
                    stats={playerStats}
                  />
                )}

                {gameScreen === 'quiz' && (
                  <QuizScreen
                    difficulty={difficulty}
                    gameMode={gameMode}
                    region={region}
                    isDailyChallenge={isDailyChallenge}
                    initialCountry={initialQuizCountry}
                    highestUnlockedStage={playerStats.highestUnlockedStage}
                    onExit={() => {
                      setInitialQuizCountry(null);
                      setIsDailyChallenge(false);
                      setGameScreen('home');
                    }}
                    onStatsUpdated={handleStatsUpdated}
                    onAdvanceToStage={nextStage => {
                      setIsDailyChallenge(false);
                      setInitialQuizCountry(null);
                      setDifficulty(nextStage);
                    }}
                  />
                )}

                {gameScreen === 'practice' && (
                  <PracticeScreen
                    onBack={() => setGameScreen('home')}
                    onLaunchSingleQuiz={handleLaunchSingleCountryQuiz}
                    masteredCountryIds={playerStats.masteredCountryIds}
                  />
                )}

                {gameScreen === 'stats' && (
                  <StatsScreen
                    stats={playerStats}
                    onBack={() => setGameScreen('home')}
                    onStatsUpdated={handleStatsUpdated}
                  />
                )}

                {/* Web-only test preview modal for Interstitial & Rewarded AdMob flows */}
                <AdOverlayModal />
              </div>

              {/* Safe Adaptive Banner Slot (Home, Explorer & Stats — never during active Quiz gameplay) */}
              <AdBannerSlot
                visible={gameScreen === 'home' || gameScreen === 'practice' || gameScreen === 'stats'}
                bottomMarginDp={frameMode === 'phone' || isCompactViewport ? bottomNavHeightDp : 0}
              />

              {/* Bottom Navigation Bar (Shown on Mobile or Phone Frame — hidden on Tablet/Desktop where top nav is active) */}
              {gameScreen !== 'quiz' && (
                <div
                  ref={bottomNavRef}
                  className={`${
                    frameMode === 'phone' ? 'grid' : 'grid md:hidden'
                  } grid-cols-3 items-center min-h-14 pb-[env(safe-area-inset-bottom)] bg-slate-950/95 border-t border-slate-800/90 backdrop-blur-xl shrink-0 select-none z-30 px-2`}
                >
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
