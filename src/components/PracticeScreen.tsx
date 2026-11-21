/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * Practice & World Explorer Screen
 * Interactive world map exploration with continent camera jumping,
 * search autocomplete, continent cycling, and single-country quiz launch.
 */

import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  COUNTRIES_DATA,
  WORLD_COUNTRIES_DATA,
  CountryGeoFeature
} from '../data/geoData';
import { InteractiveMap } from './InteractiveMap';
import { soundManager } from '../utils/soundEffects';
import {
  ArrowLeft,
  Search,
  MapPin,
  ChevronLeft,
  ChevronRight,
  Play,
  X,
  CheckCircle2
} from 'lucide-react';

interface PracticeScreenProps {
  onBack: () => void;
  onLaunchSingleQuiz: (country: CountryGeoFeature) => void;
  masteredCountryIds?: string[];
}

const CONTINENTS = ['All', 'Africa', 'Asia', 'Europe', 'North America', 'South America', 'Oceania'] as const;

export const PracticeScreen: React.FC<PracticeScreenProps> = ({
  onBack,
  onLaunchSingleQuiz,
  masteredCountryIds = []
}) => {
  const masteredSet = useMemo(() => new Set(masteredCountryIds), [masteredCountryIds]);
  const [selectedContinent, setSelectedContinent] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const searchBoxRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!searchQuery) return;
    const handleOutsideClick = (e: MouseEvent) => {
      if (searchBoxRef.current && !searchBoxRef.current.contains(e.target as Node)) {
        setSearchQuery('');
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, [searchQuery]);
  const [selectedCountry, setSelectedCountry] = useState<CountryGeoFeature | null>(
    COUNTRIES_DATA[0] || null
  );
  // Track whether map camera should prioritize continent view vs specific selected country
  const [focusCountryId, setFocusCountryId] = useState<string | null>(
    COUNTRIES_DATA[0]?.id || null
  );

  const continentCountries = useMemo(() => {
    return WORLD_COUNTRIES_DATA.filter(
      country => selectedContinent === 'All' || country.continent === selectedContinent
    );
  }, [selectedContinent]);

  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    return continentCountries.filter(
      country =>
        country.name.toLowerCase().includes(q) ||
        country.capital.toLowerCase().includes(q)
    );
  }, [continentCountries, searchQuery]);

  const handleSelectCountry = (country: CountryGeoFeature) => {
    soundManager.playClick();
    setSelectedCountry(country);
    setFocusCountryId(country.id);
    setSearchQuery('');
  };

  const handleContinentChange = (continent: string) => {
    soundManager.playClick();
    setSelectedContinent(continent);
    // Clear focusCountryId so InteractiveMap smoothly flies to the continent preset
    setFocusCountryId(null);

    // Keep sidebar synced to a country inside the chosen continent
    if (continent !== 'All' && selectedCountry?.continent !== continent) {
      const firstInContinent =
        COUNTRIES_DATA.find(c => c.continent === continent) ||
        WORLD_COUNTRIES_DATA.find(c => c.continent === continent) ||
        null;
      setSelectedCountry(firstInContinent);
    }
  };

  const stepCountry = (direction: -1 | 1) => {
    if (continentCountries.length === 0) return;
    soundManager.playClick();
    const currentIdx = selectedCountry
      ? continentCountries.findIndex(c => c.id === selectedCountry.id)
      : -1;
    const nextIdx =
      currentIdx === -1
        ? 0
        : (currentIdx + direction + continentCountries.length) % continentCountries.length;
    const nextCountry = continentCountries[nextIdx];
    setSelectedCountry(nextCountry);
    setFocusCountryId(nextCountry.id);
  };

  const currentContinentIdx = selectedCountry
    ? continentCountries.findIndex(c => c.id === selectedCountry.id)
    : -1;

  return (
    <div className="flex flex-col h-full bg-slate-950 text-slate-100 overflow-hidden">
      {/* Top Header & Search Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-2.5 bg-slate-900/90 border-b border-slate-800 shrink-0">
        <div className="flex items-center gap-3">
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
          <div>
            <h2 className="text-sm sm:text-base font-bold text-slate-100 leading-tight">
              World Explorer
            </h2>
            <p className="text-[11px] text-slate-400">
              Tap any country on the map or browse by continent
            </p>
          </div>
        </div>

        {/* Search Input with Autocomplete */}
        <div ref={searchBoxRef} className="relative w-full sm:w-72">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
          <input
            type="text"
            placeholder="Search country or capital..."
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            onKeyDown={e => {
              if (e.key === 'Escape') {
                setSearchQuery('');
              }
            }}
            aria-label="Search country or capital"
            className="w-full min-h-[40px] pl-9 pr-9 py-2 bg-slate-800/80 border border-slate-700/80 rounded-xl text-xs text-slate-100 placeholder-slate-400 focus:outline-none focus:border-amber-400/80 focus:ring-1 focus:ring-amber-400/40"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              aria-label="Clear search"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 w-6 h-6 rounded-md flex items-center justify-center text-slate-400 hover:text-white cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}

          {searchQuery.trim().length > 0 && (
            <div className="absolute top-full left-0 right-0 mt-1.5 max-h-60 overflow-y-auto bg-slate-900 border border-slate-700 rounded-xl shadow-2xl z-50 divide-y divide-slate-800/80">
              {searchResults.slice(0, 8).map(c => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => handleSelectCountry(c)}
                  className="w-full min-h-[42px] px-3 py-2 text-left hover:bg-slate-800 text-xs flex items-center justify-between gap-2 transition-colors cursor-pointer"
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="shrink-0">{c.flag}</span>
                    <span className="font-semibold text-slate-100 truncate">{c.name}</span>
                  </div>
                  <span className="text-[11px] text-amber-400 shrink-0">{c.capital}</span>
                </button>
              ))}
              {searchResults.length === 0 && (
                <div className="px-3 py-3 text-xs text-slate-400 text-center">
                  No matching countries in {selectedContinent === 'All' ? 'World' : selectedContinent}
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Continent Filter Scroller (actively jumps map camera + filters browser) */}
      <div
        className="flex items-center gap-1.5 px-4 py-2 bg-slate-900/50 border-b border-slate-800/80 overflow-x-auto no-scrollbar shrink-0"
        role="tablist"
        aria-label="Filter by continent"
      >
        {CONTINENTS.map(cont => {
          const active = selectedContinent === cont;
          return (
            <button
              key={cont}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => handleContinentChange(cont)}
              className={`min-h-[34px] px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 ${
                active
                  ? 'bg-amber-500 text-slate-950 font-bold'
                  : 'text-slate-400 hover:text-slate-100 hover:bg-slate-800/70'
              }`}
            >
              {cont}
            </button>
          );
        })}
      </div>

      {/* Main Explorer View: Map + Country Detail Drawer */}
      <div className="flex-1 flex flex-col @4xl:flex-row overflow-hidden relative min-h-0">
        {/* Full Vector Map */}
        <div className="flex-1 p-1.5 @2xl:p-2.5 @4xl:p-3 min-h-[210px] @4xl:min-h-0 @4xl:h-full relative overflow-hidden">
          <InteractiveMap
            selectedCountryId={selectedCountry?.id || null}
            focusCountryId={focusCountryId}
            focusContinent={selectedContinent}
            onCountryClick={handleSelectCountry}
            showLabels={true}
            interactive={true}
          />
        </div>

        {/* Country Inspection Panel (Single-elevation editorial layout with hairline dividers) */}
        <div className="w-full @4xl:w-[320px] @5xl:w-[360px] @6xl:w-[400px] shrink-0 bg-slate-900/95 border-t @4xl:border-t-0 @4xl:border-l border-slate-800 p-4 @4xl:p-5 flex flex-col justify-between overflow-y-auto overflow-x-hidden max-h-[42%] @4xl:max-h-none">
          {selectedCountry ? (
            <div className="flex flex-col justify-between h-full gap-4">
              <div className="space-y-4">
                {/* Country Stepper Header */}
                <div className="flex items-center justify-between text-[11px] text-slate-400 pb-3 border-b border-slate-800/80">
                  <span className="font-mono tabular-nums">
                    {selectedContinent === 'All' ? 'World' : selectedContinent}
                    {currentContinentIdx >= 0 && ` · ${currentContinentIdx + 1} / ${continentCountries.length}`}
                  </span>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => stepCountry(-1)}
                      aria-label="Previous country"
                      className="w-8 h-8 rounded-lg bg-slate-800/80 hover:bg-slate-700 text-slate-300 hover:text-white flex items-center justify-center transition-colors cursor-pointer"
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => stepCountry(1)}
                      aria-label="Next country"
                      className="w-8 h-8 rounded-lg bg-slate-800/80 hover:bg-slate-700 text-slate-300 hover:text-white flex items-center justify-center transition-colors cursor-pointer"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* Flag, Name & Unboxed Metadata */}
                <div className="flex items-start gap-3">
                  <span className="text-3xl leading-none shrink-0 mt-0.5">{selectedCountry.flag}</span>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="text-lg font-bold text-white tracking-tight leading-snug">
                        {selectedCountry.name}
                      </h3>
                      {masteredSet.has(selectedCountry.id) && (
                        <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-400">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>Mastered</span>
                        </span>
                      )}
                    </div>
                    <div className="text-xs text-slate-300 mt-0.5 flex flex-wrap items-center gap-x-1.5 gap-y-0.5">
                      <span>
                        Capital: <strong className="text-amber-400 font-semibold">{selectedCountry.capital}</strong>
                      </span>
                      <span className="text-slate-600" aria-hidden="true">·</span>
                      <span className="text-slate-400 font-mono text-[11px]">{selectedCountry.id}</span>
                    </div>
                  </div>
                </div>

                {/* Clean 2x2 Key Facts Grid (Hairline borders, no nested card clutter) */}
                <div className="grid grid-cols-2 gap-x-4 gap-y-3 py-3 border-y border-slate-800/80 text-xs">
                  <div>
                    <div className="text-[11px] text-slate-400">Continent</div>
                    <div className="font-semibold text-slate-100 mt-0.5">{selectedCountry.continent}</div>
                  </div>
                  <div>
                    <div className="text-[11px] text-slate-400">Population</div>
                    <div className="font-semibold text-slate-100 mt-0.5 tabular-nums">{selectedCountry.population}</div>
                  </div>
                  <div>
                    <div className="text-[11px] text-slate-400">Currency</div>
                    <div className="font-semibold text-slate-100 mt-0.5 truncate">{selectedCountry.currency}</div>
                  </div>
                  <div>
                    <div className="text-[11px] text-slate-400">Coordinates</div>
                    <div className="font-mono text-[11px] text-slate-200 mt-0.5 tabular-nums">
                      {selectedCountry.centroid[1].toFixed(1)}°, {selectedCountry.centroid[0].toFixed(1)}°
                    </div>
                  </div>
                </div>

                {/* Editorial Trivia & Border Clue */}
                <div className="space-y-3 text-xs">
                  <div className="space-y-1">
                    <div className="text-[11px] font-semibold text-amber-400">Did You Know?</div>
                    <p className="text-slate-300 leading-relaxed">{selectedCountry.funFact}</p>
                  </div>

                  <div className="space-y-1">
                    <div className="text-[11px] font-semibold text-slate-400">Geography &amp; Borders</div>
                    <p className="text-slate-300 leading-relaxed">{selectedCountry.hintNeighbors}</p>
                  </div>
                </div>
              </div>

              {/* Primary Action: Launch Quiz starting with this country */}
              <div className="pt-2 shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    soundManager.playClick();
                    onLaunchSingleQuiz(selectedCountry);
                  }}
                  className="w-full min-h-[46px] py-3 px-4 rounded-xl bg-amber-500 hover:bg-amber-400 active:scale-[0.98] text-slate-950 font-bold text-xs sm:text-sm flex items-center justify-center gap-2 shadow-lg shadow-amber-950/60 transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300"
                >
                  <Play className="w-4 h-4 fill-slate-950 shrink-0" />
                  <span>Start Quiz with {selectedCountry.name}</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="h-full flex flex-col items-center justify-center text-center p-6 text-slate-400">
              <MapPin className="w-8 h-8 mb-2 opacity-50" />
              <p className="text-xs">Select any nation on the map or search above to view details</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
