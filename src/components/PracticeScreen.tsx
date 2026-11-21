/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * 
 * Practice & World Explorer Screen
 * Free-roam interactive world map exploration with country inspection,
 * continent filtering, search, and instant single-country quizzes.
 */

import React, { useState } from 'react';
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
  Globe2,
  Users,
  Coins,
  Sparkles,
  Play
} from 'lucide-react';

interface PracticeScreenProps {
  onBack: () => void;
  onLaunchSingleQuiz: (country: CountryGeoFeature) => void;
}

const CONTINENTS = ['All', 'Africa', 'Asia', 'Europe', 'North America', 'South America', 'Oceania'] as const;

export const PracticeScreen: React.FC<PracticeScreenProps> = ({
  onBack,
  onLaunchSingleQuiz
}) => {
  const [selectedContinent, setSelectedContinent] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCountry, setSelectedCountry] = useState<CountryGeoFeature | null>(
    COUNTRIES_DATA[0] // Default to USA or first
  );

  const filteredCountries = WORLD_COUNTRIES_DATA.filter(country => {
    const matchesContinent =
      selectedContinent === 'All' || country.continent === selectedContinent;
    const matchesSearch =
      country.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      country.capital.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesContinent && matchesSearch;
  });

  const handleSelectCountry = (country: CountryGeoFeature) => {
    soundManager.playClick();
    setSelectedCountry(country);
    setSearchQuery('');
  };

  return (
    <div className="flex flex-col h-full bg-slate-950 text-slate-100 overflow-hidden">
      {/* Top Header & Search Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 bg-slate-900/90 border-b border-slate-800 shrink-0">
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
            <h2 className="text-sm font-bold text-slate-100">World Explorer</h2>
            <p className="text-[10px] text-slate-400">
              Tap any nation on the map to inspect authentic borders &amp; capitals
            </p>
          </div>
        </div>

        {/* Search Input with Autocomplete */}
        <div className="relative w-full sm:w-72">
          <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Search country or capital..."
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-3 py-1.5 bg-slate-800/80 border border-slate-700/80 rounded-xl text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-amber-400/80"
          />

          {searchQuery.trim().length > 0 && (
            <div className="absolute top-full left-0 right-0 mt-1 max-h-52 overflow-y-auto bg-slate-900/95 border border-slate-700 rounded-xl shadow-2xl z-50 divide-y divide-slate-800">
              {filteredCountries.slice(0, 8).map(c => (
                <button
                  key={c.id}
                  onClick={() => handleSelectCountry(c)}
                  className="w-full px-3 py-2 text-left hover:bg-slate-800 text-xs flex items-center justify-between transition-colors"
                >
                  <div className="flex items-center gap-2">
                    <span>{c.flag}</span>
                    <span className="font-semibold text-slate-200">{c.name}</span>
                  </div>
                  <span className="text-[10px] text-amber-400">{c.capital}</span>
                </button>
              ))}
              {filteredCountries.length === 0 && (
                <div className="px-3 py-2 text-xs text-slate-500">No matching countries found</div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Continent Filter Scroller */}
      <div className="flex items-center gap-1.5 px-4 py-2 bg-slate-900/40 border-b border-slate-800/80 overflow-x-auto no-scrollbar shrink-0">
        {CONTINENTS.map(cont => {
          const active = selectedContinent === cont;
          return (
            <button
              key={cont}
              onClick={() => {
                soundManager.playClick();
                setSelectedContinent(cont);
              }}
              className={`px-3 py-1 rounded-lg text-xs font-medium whitespace-nowrap transition-colors ${
                active
                  ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
              }`}
            >
              {cont}
            </button>
          );
        })}
      </div>

      {/* Main Explorer View: Map + Country Detail Drawer */}
      <div className="flex-1 flex flex-col lg:flex-row overflow-hidden relative">
        {/* Full Vector Map - Dominant viewport space for mobile & tablet */}
        <div className="flex-1 p-1 sm:p-2 lg:p-3 min-h-[300px] sm:min-h-[420px] md:min-h-[500px] lg:min-h-0 lg:h-full relative overflow-hidden">
          <InteractiveMap
            selectedCountryId={selectedCountry?.id || null}
            focusCountryId={selectedCountry?.id || null}
            onCountryClick={handleSelectCountry}
            showLabels={true}
            interactive={true}
          />
        </div>

        {/* Country Inspection Panel (Sidebar on desktop, bottom sheet on mobile & tablet) */}
        <div className="w-full lg:w-[360px] xl:w-[400px] shrink-0 bg-slate-900/90 border-t lg:border-t-0 lg:border-l border-slate-800 p-3 sm:p-4 lg:p-5 flex flex-col justify-between overflow-y-auto max-h-[36vh] sm:max-h-[40vh] lg:max-h-none">
          {selectedCountry ? (
            <div className="space-y-3 sm:space-y-4">
              {/* Header with Flag & Name */}
              <div className="flex items-start justify-between">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-3xl">{selectedCountry.flag}</span>
                    <div>
                      <h3 className="text-lg font-bold text-white tracking-tight">
                        {selectedCountry.name}
                      </h3>
                      <div className="text-xs text-amber-400 font-medium">
                        Capital: {selectedCountry.capital}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="px-2.5 py-1 rounded-lg bg-slate-800 border border-slate-700 text-[10px] font-mono text-slate-300">
                  {selectedCountry.id}
                </div>
              </div>

              {/* Geographical Metrics Grid */}
              <div className="grid grid-cols-2 gap-2 text-xs">
                <div className="p-2.5 rounded-xl bg-slate-800/50 border border-slate-800">
                  <div className="text-[10px] text-slate-400 flex items-center gap-1">
                    <Globe2 className="w-3 h-3 text-sky-400" /> Continent
                  </div>
                  <div className="font-semibold text-slate-200 mt-0.5">
                    {selectedCountry.continent}
                  </div>
                </div>

                <div className="p-2.5 rounded-xl bg-slate-800/50 border border-slate-800">
                  <div className="text-[10px] text-slate-400 flex items-center gap-1">
                    <Users className="w-3 h-3 text-emerald-400" /> Population
                  </div>
                  <div className="font-semibold text-slate-200 mt-0.5">
                    {selectedCountry.population}
                  </div>
                </div>

                <div className="p-2.5 rounded-xl bg-slate-800/50 border border-slate-800">
                  <div className="text-[10px] text-slate-400 flex items-center gap-1">
                    <Coins className="w-3 h-3 text-amber-400" /> Currency
                  </div>
                  <div className="font-semibold text-slate-200 mt-0.5">
                    {selectedCountry.currency}
                  </div>
                </div>

                <div className="p-2.5 rounded-xl bg-slate-800/50 border border-slate-800">
                  <div className="text-[10px] text-slate-400 flex items-center gap-1">
                    <MapPin className="w-3 h-3 text-purple-400" /> Coordinates
                  </div>
                  <div className="font-mono text-[11px] text-slate-200 mt-0.5 tabular-nums">
                    {selectedCountry.centroid[1].toFixed(1)}°, {selectedCountry.centroid[0].toFixed(1)}°
                  </div>
                </div>
              </div>

              {/* Geographic Trivia & Neighbors */}
              <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/20 text-xs space-y-1">
                <div className="text-amber-400 font-semibold flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5" /> Fun Fact
                </div>
                <p className="text-slate-300 leading-relaxed text-[11px]">
                  {selectedCountry.funFact}
                </p>
              </div>

              <div className="p-3 rounded-xl bg-slate-800/40 border border-slate-800 text-xs space-y-1">
                <div className="text-slate-400 font-medium">Border &amp; Surrounding Clue:</div>
                <p className="text-slate-300 leading-relaxed text-[11px]">
                  {selectedCountry.hintNeighbors}
                </p>
              </div>

              {/* Launch Challenge CTA for this country */}
              <div className="pt-2">
                <button
                  onClick={() => {
                    soundManager.playClick();
                    onLaunchSingleQuiz(selectedCountry);
                  }}
                  className="w-full py-3 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs flex items-center justify-center gap-2 shadow-lg shadow-amber-950 transition-all cursor-pointer"
                >
                  <Play className="w-4 h-4 fill-slate-950" />
                  <span>Practice Quiz with this Country</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="h-full flex flex-col items-center justify-center text-center p-6 text-slate-500">
              <MapPin className="w-8 h-8 mb-2 opacity-50" />
              <p className="text-xs">Click any nation on the map or search above to view details</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
