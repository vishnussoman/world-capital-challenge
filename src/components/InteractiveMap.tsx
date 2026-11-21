/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * 
 * Interactive World Map Component - Authentic Natural Earth Cartography Engine
 * Features:
 * - 100% authentic Natural Earth vector boundaries from world-atlas
 * - Mathematically exact country shapes, coastlines, bays, and islands via d3-geo
 * - 3 Map Projections: Natural Earth (True Curve), Web Mercator, Equirectangular
 * - 4 Visual Themes: Satellite Abyss, Tactical Gold, Cyber Neon, Atlas Topo
 * - Automatic zoom-to-fit using exact country bounding box vectors
 * - Tactical Lock-On reticle, sonar radar rings, and telemetry coordinates HUD
 * - Interactive Global Radar Mini-Map
 */

import React, { useRef, useState, useEffect, useCallback, useMemo } from 'react';
import * as d3 from 'd3-geo';
import {
  WORLD_COUNTRIES_DATA,
  GLOBAL_LAND_GEOJSON,
  CONTINENT_PRESETS,
  CountryGeoFeature,
  createMapProjection,
  projectCoordinates,
  ProjectionType
} from '../data/geoData';
import { soundManager } from '../utils/soundEffects';
import {
  ZoomIn,
  ZoomOut,
  RotateCcw,
  Compass,
  Palette,
  Crosshair,
  Layers,
  MapPin,
  Radio,
  EyeOff,
  Globe2
} from 'lucide-react';

export type MapTheme = 'satellite' | 'tactical' | 'cyber' | 'atlas';

interface InteractiveMapProps {
  highlightedCountryId?: string | null;
  selectedCountryId?: string | null;
  onCountryClick?: (country: CountryGeoFeature) => void;
  showLabels?: boolean;
  interactive?: boolean;
  focusCountryId?: string | null;
  focusContinent?: string | null;
  autoZoomOnHighlight?: boolean;
  compactMode?: boolean;
}

const MAP_WIDTH = 1200;
const MAP_HEIGHT = 640;

const THEME_STYLES: Record<MapTheme, {
  name: string;
  oceanBg: string;
  oceanRadialCenter: string;
  oceanGrid: string;
  graticuleLine: string;
  graticuleMajor: string;
  landmassFill: string;
  landmassStroke: string;
  countryFill: string;
  countryStroke: string;
  countryHoverFill: string;
  highlightGlow: string;
  highlightFill: string;
  highlightStroke: string;
  selectedFill: string;
  selectedStroke: string;
  coastalGlow: string;
  hudBg: string;
  accent: string;
}> = {
  satellite: {
    name: 'Satellite Abyss',
    oceanBg: '#050a16',
    oceanRadialCenter: '#0e1e3e',
    oceanGrid: 'rgba(56, 189, 248, 0.06)',
    graticuleLine: 'rgba(56, 189, 248, 0.12)',
    graticuleMajor: 'rgba(56, 189, 248, 0.3)',
    landmassFill: '#111e33',
    landmassStroke: '#1e3352',
    countryFill: '#162842',
    countryStroke: '#25446e',
    countryHoverFill: '#233f66',
    highlightGlow: '#f59e0b',
    highlightFill: 'rgba(245, 158, 11, 0.45)',
    highlightStroke: '#fbbf24',
    selectedFill: 'rgba(56, 189, 248, 0.45)',
    selectedStroke: '#38bdf8',
    coastalGlow: 'rgba(56, 189, 248, 0.35)',
    hudBg: 'rgba(7, 13, 26, 0.9)',
    accent: '#38bdf8'
  },
  tactical: {
    name: 'Tactical Gold',
    oceanBg: '#080a0f',
    oceanRadialCenter: '#141822',
    oceanGrid: 'rgba(245, 158, 11, 0.05)',
    graticuleLine: 'rgba(245, 158, 11, 0.12)',
    graticuleMajor: 'rgba(245, 158, 11, 0.32)',
    landmassFill: '#141824',
    landmassStroke: '#283044',
    countryFill: '#1a2030',
    countryStroke: '#36435c',
    countryHoverFill: '#28324a',
    highlightGlow: '#f59e0b',
    highlightFill: 'rgba(245, 158, 11, 0.5)',
    highlightStroke: '#f59e0b',
    selectedFill: 'rgba(245, 158, 11, 0.35)',
    selectedStroke: '#fcd34d',
    coastalGlow: 'rgba(245, 158, 11, 0.25)',
    hudBg: 'rgba(12, 15, 22, 0.92)',
    accent: '#f59e0b'
  },
  cyber: {
    name: 'Cyber Neon',
    oceanBg: '#070514',
    oceanRadialCenter: '#160d33',
    oceanGrid: 'rgba(168, 85, 247, 0.08)',
    graticuleLine: 'rgba(236, 72, 153, 0.12)',
    graticuleMajor: 'rgba(168, 85, 247, 0.35)',
    landmassFill: '#140e2b',
    landmassStroke: '#2d1b54',
    countryFill: '#1c143d',
    countryStroke: '#3f2675',
    countryHoverFill: '#2e1f61',
    highlightGlow: '#06b6d4',
    highlightFill: 'rgba(6, 182, 212, 0.5)',
    highlightStroke: '#22d3ee',
    selectedFill: 'rgba(236, 72, 153, 0.45)',
    selectedStroke: '#f472b6',
    coastalGlow: 'rgba(168, 85, 247, 0.4)',
    hudBg: 'rgba(11, 8, 25, 0.92)',
    accent: '#a855f7'
  },
  atlas: {
    name: 'Atlas Topo',
    oceanBg: '#090f1d',
    oceanRadialCenter: '#101d36',
    oceanGrid: 'rgba(148, 163, 184, 0.06)',
    graticuleLine: 'rgba(148, 163, 184, 0.12)',
    graticuleMajor: 'rgba(148, 163, 184, 0.28)',
    landmassFill: '#1a2638',
    landmassStroke: '#2d3f59',
    countryFill: '#223249',
    countryStroke: '#3a5173',
    countryHoverFill: '#2f4463',
    highlightGlow: '#eab308',
    highlightFill: 'rgba(234, 179, 8, 0.45)',
    highlightStroke: '#facc15',
    selectedFill: 'rgba(56, 189, 248, 0.4)',
    selectedStroke: '#38bdf8',
    coastalGlow: 'rgba(96, 165, 250, 0.3)',
    hudBg: 'rgba(13, 20, 36, 0.92)',
    accent: '#38bdf8'
  }
};

export const InteractiveMap: React.FC<InteractiveMapProps> = ({
  highlightedCountryId,
  selectedCountryId,
  onCountryClick,
  showLabels = false,
  interactive = true,
  focusCountryId,
  focusContinent,
  autoZoomOnHighlight = true,
  compactMode = false
}) => {
  const containerRef = useRef<HTMLDivElement>(null);

  // Viewport transform state: scale and pan offset
  const [transform, setTransform] = useState({ scale: 1, x: 0, y: 0 });
  const [hoveredCountry, setHoveredCountry] = useState<CountryGeoFeature | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const dragStartRef = useRef({ x: 0, y: 0 });
  const transformStartRef = useRef({ x: 0, y: 0 });
  const didDragRef = useRef(false);

  // Map Feature Toggles & Themes
  const [theme, setTheme] = useState<MapTheme>('satellite');
  const [projectionType, setProjectionType] = useState<ProjectionType>('naturalEarth');
  const [showGraticule, setShowGraticule] = useState(true);
  const [showCapitals, setShowCapitals] = useState(true);
  const [showMiniMap, setShowMiniMap] = useState(true);

  const currentTheme = THEME_STYLES[theme];

  // Create D3 Projection and Path Generator
  const projection = useMemo(() => {
    return createMapProjection(projectionType, MAP_WIDTH, MAP_HEIGHT);
  }, [projectionType]);

  const pathGenerator = useMemo(() => {
    return d3.geoPath().projection(projection);
  }, [projection]);

  // Pre-generate path for the global landmass background
  const globalLandPath = useMemo(() => {
    return pathGenerator(GLOBAL_LAND_GEOJSON) || '';
  }, [pathGenerator]);

  // Active highlighted country feature
  const highlightedCountry = useMemo(() => {
    return WORLD_COUNTRIES_DATA.find(c => c.id === highlightedCountryId || c.name === highlightedCountryId) || null;
  }, [highlightedCountryId]);

  // Reset viewport to global view
  const resetView = useCallback(() => {
    soundManager.playClick();
    setTransform({ scale: 1, x: 0, y: 0 });
  }, []);

  // Zoom by factor around viewport center
  const zoom = useCallback((factor: number) => {
    soundManager.playClick();
    setTransform(prev => {
      const newScale = Math.min(Math.max(prev.scale * factor, 0.8), 12);
      const centerX = MAP_WIDTH / 2;
      const centerY = MAP_HEIGHT / 2;
      const newX = centerX - (centerX - prev.x) * (newScale / prev.scale);
      const newY = centerY - (centerY - prev.y) * (newScale / prev.scale);
      return { scale: newScale, x: newX, y: newY };
    });
  }, []);

  // Smoothly zoom and center on a country's authentic bounding box
  const zoomToCountry = useCallback((country: CountryGeoFeature) => {
    if (!containerRef.current) return;

    // Use d3.geoPath().bounds to get the true projected pixel bounds
    const bounds = pathGenerator.bounds(country.geoJson);
    const [[p1x, p1y], [p2x, p2y]] = bounds;

    const countryWidth = Math.max(Math.abs(p2x - p1x), 50);
    const countryHeight = Math.max(Math.abs(p2y - p1y), 50);

    const [cx, cy] = projectCoordinates(projection, country.centroid[0], country.centroid[1]);

    // Handle antimeridian-crossing archipelagos (e.g., Fiji) whose projected bounds wrap full width
    const isAntimeridianIsland = countryWidth > 1000 && countryHeight < 120;

    // Calculate optimal zoom scale with padding
    const targetScale = isAntimeridianIsland
      ? 4.2
      : Math.min(
          Math.max(
            Math.min((MAP_WIDTH * 0.44) / countryWidth, (MAP_HEIGHT * 0.44) / countryHeight),
            1.8
          ),
          8
        );

    const targetX = MAP_WIDTH / 2 - cx * targetScale;
    const targetY = MAP_HEIGHT / 2 - cy * targetScale;

    soundManager.playZoom();
    setTransform({
      scale: targetScale,
      x: targetX,
      y: targetY
    });
  }, [pathGenerator, projection]);

  // Auto zoom on highlight or focus
  useEffect(() => {
    const targetId = focusCountryId || (autoZoomOnHighlight ? highlightedCountryId : null);
    if (targetId) {
      const country = WORLD_COUNTRIES_DATA.find(c => c.id === targetId || c.name === targetId);
      if (country) {
        zoomToCountry(country);
      }
    }
  }, [focusCountryId, highlightedCountryId, autoZoomOnHighlight, zoomToCountry]);

  // Jump to continent preset
  const jumpToContinent = useCallback((preset: typeof CONTINENT_PRESETS[0], silent = false) => {
    if (!silent) soundManager.playClick();
    if (preset.name === 'world') {
      if (!silent) soundManager.playClick();
      setTransform({ scale: 1, x: 0, y: 0 });
      return;
    }
    const [cx, cy] = projectCoordinates(projection, preset.centroid[0], preset.centroid[1]);
    const targetX = MAP_WIDTH / 2 - cx * preset.scale;
    const targetY = MAP_HEIGHT / 2 - cy * preset.scale;
    if (!silent) soundManager.playZoom();
    setTransform({
      scale: preset.scale,
      x: targetX,
      y: targetY
    });
  }, [projection]);

  // Sync map camera when PracticeScreen continent filter changes
  useEffect(() => {
    if (!focusContinent) return;
    if (focusContinent === 'All') {
      setTransform({ scale: 1, x: 0, y: 0 });
      return;
    }
    const preset = CONTINENT_PRESETS.find(
      p => p.label.toLowerCase() === focusContinent.toLowerCase()
    );
    if (preset) {
      jumpToContinent(preset, true);
    }
  }, [focusContinent, jumpToContinent]);

  // Mouse pan handlers (scaled to SVG viewBox units with drag-threshold click guard)
  const handleMouseDown = (e: React.MouseEvent) => {
    if (!interactive) return;
    setIsDragging(true);
    didDragRef.current = false;
    dragStartRef.current = { x: e.clientX, y: e.clientY };
    transformStartRef.current = { x: transform.x, y: transform.y };
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!interactive || !isDragging) return;
    const rawDx = e.clientX - dragStartRef.current.x;
    const rawDy = e.clientY - dragStartRef.current.y;
    if (Math.hypot(rawDx, rawDy) > 6) {
      didDragRef.current = true;
    }
    const rect = containerRef.current?.getBoundingClientRect();
    const scaleX = rect && rect.width > 0 ? MAP_WIDTH / rect.width : 1;
    const scaleY = rect && rect.height > 0 ? MAP_HEIGHT / rect.height : 1;
    setTransform(prev => ({
      ...prev,
      x: transformStartRef.current.x + rawDx * scaleX,
      y: transformStartRef.current.y + rawDy * scaleY
    }));
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  useEffect(() => {
    const el = containerRef.current;
    if (!el || !interactive) return;

    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      const factor = e.deltaY < 0 ? 1.15 : 0.87;
      const rect = el.getBoundingClientRect();
      const mouseX = ((e.clientX - rect.left) / rect.width) * MAP_WIDTH;
      const mouseY = ((e.clientY - rect.top) / rect.height) * MAP_HEIGHT;

      setTransform(prev => {
        const newScale = Math.min(Math.max(prev.scale * factor, 0.8), 12);
        const newX = mouseX - (mouseX - prev.x) * (newScale / prev.scale);
        const newY = mouseY - (mouseY - prev.y) * (newScale / prev.scale);
        return { scale: newScale, x: newX, y: newY };
      });
    };

    el.addEventListener('wheel', onWheel, { passive: false });
    return () => {
      el.removeEventListener('wheel', onWheel);
    };
  }, [interactive]);

  // Touch handlers (1-finger pan scaled to SVG viewBox, 2-finger pinch anchored at midpoint)
  const touchStartRef = useRef<{ dist: number; x: number; y: number } | null>(null);

  const handleTouchStart = (e: React.TouchEvent) => {
    if (!interactive) return;
    if (e.touches.length === 1) {
      setIsDragging(true);
      didDragRef.current = false;
      dragStartRef.current = { x: e.touches[0].clientX, y: e.touches[0].clientY };
      transformStartRef.current = { x: transform.x, y: transform.y };
    } else if (e.touches.length === 2) {
      setIsDragging(false);
      didDragRef.current = true;
      const dx = e.touches[0].clientX - e.touches[1].clientX;
      const dy = e.touches[0].clientY - e.touches[1].clientY;
      const dist = Math.max(Math.sqrt(dx * dx + dy * dy), 1);
      touchStartRef.current = {
        dist,
        x: (e.touches[0].clientX + e.touches[1].clientX) / 2,
        y: (e.touches[0].clientY + e.touches[1].clientY) / 2
      };
    }
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (!interactive) return;
    const rect = containerRef.current?.getBoundingClientRect();
    const scaleX = rect && rect.width > 0 ? MAP_WIDTH / rect.width : 1;
    const scaleY = rect && rect.height > 0 ? MAP_HEIGHT / rect.height : 1;

    if (e.touches.length === 1 && isDragging) {
      const rawDx = e.touches[0].clientX - dragStartRef.current.x;
      const rawDy = e.touches[0].clientY - dragStartRef.current.y;
      if (Math.hypot(rawDx, rawDy) > 6) {
        didDragRef.current = true;
      }
      setTransform(prev => ({
        ...prev,
        x: transformStartRef.current.x + rawDx * scaleX,
        y: transformStartRef.current.y + rawDy * scaleY
      }));
    } else if (e.touches.length === 2 && touchStartRef.current && rect && rect.width > 0 && rect.height > 0) {
      const dx = e.touches[0].clientX - e.touches[1].clientX;
      const dy = e.touches[0].clientY - e.touches[1].clientY;
      const dist = Math.max(Math.sqrt(dx * dx + dy * dy), 1);
      const factor = dist / touchStartRef.current.dist;

      const midX = ((e.touches[0].clientX + e.touches[1].clientX) / 2 - rect.left) * scaleX;
      const midY = ((e.touches[0].clientY + e.touches[1].clientY) / 2 - rect.top) * scaleY;

      setTransform(prev => {
        const newScale = Math.min(Math.max(prev.scale * factor, 0.8), 12);
        const ratio = newScale / prev.scale;
        return {
          scale: newScale,
          x: midX - (midX - prev.x) * ratio,
          y: midY - (midY - prev.y) * ratio
        };
      });
      touchStartRef.current.dist = dist;
    }
  };

  const handleTouchEnd = () => {
    setIsDragging(false);
    touchStartRef.current = null;
  };

  // Compute mini-map viewport box
  const miniViewportBox = useMemo(() => {
    const boxW = Math.min(100 / transform.scale, 100);
    const boxH = Math.min(60 / transform.scale, 60);
    const boxX = Math.max(0, Math.min(50 - (transform.x / MAP_WIDTH) * (100 / transform.scale) - boxW / 2, 100 - boxW));
    const boxY = Math.max(0, Math.min(30 - (transform.y / MAP_HEIGHT) * (60 / transform.scale) - boxH / 2, 60 - boxH));
    return { x: boxX, y: boxY, w: boxW, h: boxH };
  }, [transform]);

  return (
    <div
      ref={containerRef}
      className={`relative w-full h-full overflow-hidden select-none border border-slate-800 rounded-2xl shadow-2xl transition-colors duration-500 ${
        interactive ? 'cursor-grab active:cursor-grabbing touch-none' : ''
      }`}
      style={{ backgroundColor: currentTheme.oceanBg }}
      onMouseDown={handleMouseDown}
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
      onMouseLeave={handleMouseUp}
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
    >
      {/* High-Precision Vector Cartographic Engine */}
      <svg
        viewBox={`0 0 ${MAP_WIDTH} ${MAP_HEIGHT}`}
        className="w-full h-full"
        style={{
          transformOrigin: '0 0',
          transition: isDragging ? 'none' : 'transform 0.4s cubic-bezier(0.16, 1, 0.3, 1)'
        }}
      >
        <defs>
          {/* Radial Oceanic Depth Gradient */}
          <radialGradient id="ocean-radial-depth" cx="50%" cy="50%" r="70%">
            <stop offset="0%" stopColor={currentTheme.oceanRadialCenter} stopOpacity="0.85" />
            <stop offset="65%" stopColor={currentTheme.oceanBg} stopOpacity="0.9" />
            <stop offset="100%" stopColor="#020409" stopOpacity="1" />
          </radialGradient>

          {/* Graticule Fine Grid Pattern */}
          <pattern id="graticule-grid" width="40" height="40" patternUnits="userSpaceOnUse">
            <path
              d="M 40 0 L 0 0 0 40"
              fill="none"
              stroke={currentTheme.oceanGrid}
              strokeWidth="0.8"
            />
          </pattern>

          {/* Continental Elevation 3D Drop Shadow */}
          <filter id="continental-elevation" x="-10%" y="-10%" width="120%" height="120%">
            <feDropShadow dx="0" dy="2.5" stdDeviation="3" floodColor="#000000" floodOpacity="0.7" />
          </filter>

          {/* Neon Target Glowing Shader */}
          <filter id="target-neon-glow" x="-60%" y="-60%" width="220%" height="220%">
            <feGaussianBlur in="SourceGraphic" stdDeviation="6" result="blur1" />
            <feGaussianBlur in="SourceGraphic" stdDeviation="2.5" result="blur2" />
            <feMerge>
              <feMergeNode in="blur1" />
              <feMergeNode in="blur2" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* 1. Deep Oceanic Abyss & Vignette Layer */}
        <rect width={MAP_WIDTH} height={MAP_HEIGHT} fill={currentTheme.oceanBg} />
        <rect width={MAP_WIDTH} height={MAP_HEIGHT} fill="url(#ocean-radial-depth)" />
        <rect width={MAP_WIDTH} height={MAP_HEIGHT} fill="url(#graticule-grid)" />

        {/* 2. World Camera Transform Group */}
        <g
          transform={`translate(${transform.x}, ${transform.y}) scale(${transform.scale})`}
          style={{ transition: isDragging ? 'none' : 'transform 0.4s cubic-bezier(0.16, 1, 0.3, 1)' }}
        >
          {/* Graticule Latitude/Longitude Coordinate Lines */}
          {showGraticule && (
            <g className="pointer-events-none opacity-70">
              <path
                d={pathGenerator(d3.geoGraticule10()) || ''}
                fill="none"
                stroke={currentTheme.graticuleLine}
                strokeWidth="0.6"
                strokeDasharray="3 3"
              />
              {/* Equator (0° latitude = 90° radius from North Pole) */}
              <path
                d={pathGenerator(d3.geoCircle().center([0, 90]).radius(90)()) || ''}
                fill="none"
                stroke={currentTheme.graticuleMajor}
                strokeWidth="1.2"
                strokeDasharray="6 3"
              />
            </g>
          )}

          {/* 3. Global Natural Earth Landmass Baseline (Continuous Coastlines) */}
          <g filter="url(#continental-elevation)">
            {/* Coastal shelf atmospheric glow */}
            <path
              d={globalLandPath}
              fill="none"
              stroke={currentTheme.coastalGlow}
              strokeWidth="3.5"
              strokeLinejoin="round"
              opacity="0.5"
            />
            {/* Continental land fill */}
            <path
              d={globalLandPath}
              fill={currentTheme.landmassFill}
              stroke={currentTheme.landmassStroke}
              strokeWidth="0.8"
              strokeLinejoin="round"
            />
          </g>

          {/* 4. Authentic Sovereign Country Polygons Layer (177 Real Nations) */}
          {WORLD_COUNTRIES_DATA.map(country => {
            const isHighlighted = country.id === highlightedCountryId || country.name === highlightedCountryId;
            const isSelected = country.id === selectedCountryId || country.name === selectedCountryId;
            const isHovered = hoveredCountry?.id === country.id;

            const pathD = pathGenerator(country.geoJson);
            if (!pathD) return null;

            let fillColor = currentTheme.countryFill;
            let strokeColor = currentTheme.countryStroke;
            let strokeWidth = '0.7';
            let filter = 'none';

            if (isHighlighted) {
              fillColor = currentTheme.highlightFill;
              strokeColor = currentTheme.highlightStroke;
              strokeWidth = '2.8';
              filter = 'url(#target-neon-glow)';
            } else if (isSelected) {
              fillColor = currentTheme.selectedFill;
              strokeColor = currentTheme.selectedStroke;
              strokeWidth = '2';
            } else if (isHovered) {
              fillColor = currentTheme.countryHoverFill;
              strokeColor = currentTheme.accent;
              strokeWidth = '1.2';
            }

            const [cx, cy] = projectCoordinates(projection, country.centroid[0], country.centroid[1]);

            return (
              <g key={country.id} className="transition-colors duration-150">
                {/* Natural Earth Country Boundary Polygon */}
                <path
                  d={pathD}
                  fill={fillColor}
                  stroke={strokeColor}
                  strokeWidth={strokeWidth}
                  strokeLinejoin="round"
                  filter={filter}
                  className="cursor-pointer transition-all duration-150 hover:brightness-110"
                  onClick={e => {
                    e.stopPropagation();
                    if (didDragRef.current) {
                      didDragRef.current = false;
                      return;
                    }
                    if (onCountryClick) {
                      soundManager.playClick();
                      onCountryClick(country);
                    }
                  }}
                  onMouseEnter={() => setHoveredCountry(country)}
                  onMouseLeave={() => setHoveredCountry(null)}
                />

                {/* 1. Tactical Target Lock-On Overlay (Rendered UNDER the location pin to prevent occlusion) */}
                {isHighlighted && cx > 0 && cy > 0 && (() => {
                  const reticleR = Math.max(20 / transform.scale, 7);
                  const bracketLen = Math.max(6 / transform.scale, 2.5);
                  return (
                    <g transform={`translate(${cx}, ${cy})`} className="pointer-events-none">
                      {/* Concentric Sonar Pulses */}
                      <circle
                        r={reticleR + 4}
                        fill="none"
                        stroke={currentTheme.highlightStroke}
                        strokeWidth={1.4 / transform.scale}
                        className="animate-ping opacity-75"
                      />
                      <circle
                        r={reticleR * 1.5}
                        fill="none"
                        stroke={currentTheme.highlightStroke}
                        strokeWidth={1 / transform.scale}
                        strokeDasharray="4 4"
                        className="animate-spin opacity-50"
                        style={{ animationDuration: '8s' }}
                      />

                      {/* Tactical Target Reticle Bounding Brackets [ + ] framing location */}
                      <path
                        d={`M ${-reticleR} ${-reticleR + bracketLen} L ${-reticleR} ${-reticleR} L ${-reticleR + bracketLen} ${-reticleR}
                           M ${reticleR - bracketLen} ${-reticleR} L ${reticleR} ${-reticleR} L ${reticleR} ${-reticleR + bracketLen}
                           M ${reticleR} ${reticleR - bracketLen} L ${reticleR} ${reticleR} L ${reticleR - bracketLen} ${reticleR}
                           M ${-reticleR + bracketLen} ${reticleR} L ${-reticleR} ${reticleR} L ${-reticleR} ${reticleR - bracketLen}`}
                        fill="none"
                        stroke={currentTheme.highlightStroke}
                        strokeWidth={1.6 / transform.scale}
                      />
                    </g>
                  );
                })()}

                {/* 2. Country Location Symbol & Capital Pin (Rendered ON TOP with high-contrast beacon) */}
                {(showCapitals || isHighlighted || isSelected) && (transform.scale > 1.6 || isHighlighted || isSelected) && cx > 0 && cy > 0 && (
                  <g
                    transform={`translate(${cx}, ${cy})`}
                    className="pointer-events-none transition-all duration-200"
                  >
                    {/* Outer ambient glow beacon */}
                    <circle
                      r={Math.max(6.5 / Math.sqrt(transform.scale), 3)}
                      fill={isHighlighted ? 'rgba(251, 191, 36, 0.28)' : 'rgba(56, 189, 248, 0.22)'}
                      stroke={isHighlighted ? '#f59e0b' : '#38bdf8'}
                      strokeWidth={1 / Math.sqrt(transform.scale)}
                    />

                    {/* Elevated Cartographic Location Marker Head */}
                    <circle
                      r={Math.max(3.4 / Math.sqrt(transform.scale), 1.6)}
                      fill={isHighlighted ? '#fbbf24' : '#38bdf8'}
                      stroke="#020617"
                      strokeWidth={1.2 / Math.sqrt(transform.scale)}
                    />

                    {/* Central Location Pin Core */}
                    <circle
                      r={Math.max(1.3 / Math.sqrt(transform.scale), 0.7)}
                      fill="#ffffff"
                    />

                    {/* Capital text label (strictly requires showLabels === true so it never spoils quiz answers) */}
                    {showLabels && (transform.scale > 1.8 || isSelected || isHighlighted) && (
                      <text
                        x={0}
                        y={-Math.max(8 / Math.sqrt(transform.scale), 4.5)}
                        textAnchor="middle"
                        fill="#ffffff"
                        fontSize={Math.max(8.5 / Math.sqrt(transform.scale), 4.5)}
                        fontWeight="800"
                        stroke="#020617"
                        strokeWidth={2.4 / Math.sqrt(transform.scale)}
                        paintOrder="stroke fill"
                        className="select-none font-sans tracking-tight drop-shadow-[0_2px_4px_rgba(0,0,0,0.9)]"
                      >
                        {country.capital} ★
                      </text>
                    )}
                  </g>
                )}
              </g>
            );
          })}
        </g>
      </svg>

      {/* Top HUD Bar: Coordinated responsive header preventing Target Lock from overriding toolbar/location symbol */}
      {!compactMode && (
      <div className="absolute top-2 left-2 right-2 sm:top-3 sm:left-3 sm:right-3 flex items-start justify-between gap-2 pointer-events-none z-20">
        {/* Left Controls Strip: Theme, Projection, Graticule & Location Pin Toggle */}
        <div className="flex items-center gap-1 sm:gap-1.5 flex-wrap pointer-events-auto max-w-[calc(100%-140px)] sm:max-w-none">
          <div
            className="flex items-center gap-1.5 sm:gap-2 px-2 sm:px-2.5 py-1 sm:py-1.5 rounded-xl border border-slate-700/80 text-[10px] sm:text-xs text-slate-200 shadow-xl backdrop-blur-md shrink-0"
            style={{ backgroundColor: currentTheme.hudBg }}
          >
            <Compass className="w-3.5 h-3.5 text-amber-400 animate-spin" style={{ animationDuration: '24s' }} />
            <span className="hidden sm:inline font-semibold text-slate-100">{currentTheme.name}</span>
            <span className="hidden sm:inline text-slate-500">·</span>
            <span className="font-mono text-slate-300 tabular-nums">
              {transform.scale.toFixed(1)}x
            </span>
          </div>

          {/* Projection Switcher (Natural Earth / Mercator / Equirectangular) */}
          <button
            onClick={() => {
              soundManager.playClick();
              const projs: ProjectionType[] = ['naturalEarth', 'mercator', 'equirectangular'];
              const nextIdx = (projs.indexOf(projectionType) + 1) % projs.length;
              setProjectionType(projs[nextIdx]);
            }}
            title="Switch Projection (Natural Earth / Mercator / Equirectangular)"
            className="flex items-center gap-1 sm:gap-1.5 px-2 sm:px-2.5 py-1 sm:py-1.5 rounded-xl bg-slate-900/85 hover:bg-slate-800 border border-slate-700/80 text-[10px] sm:text-xs font-medium text-slate-300 hover:text-white transition-all backdrop-blur-md shadow-lg shrink-0"
          >
            <Globe2 className="w-3.5 h-3.5 text-sky-400" />
            <span className="hidden md:inline capitalize">{projectionType.replace(/([A-Z])/g, ' $1')}</span>
          </button>

          {/* Theme Palette Switcher */}
          <button
            onClick={() => {
              soundManager.playClick();
              const themes: MapTheme[] = ['satellite', 'tactical', 'cyber', 'atlas'];
              const nextIdx = (themes.indexOf(theme) + 1) % themes.length;
              setTheme(themes[nextIdx]);
            }}
            title="Switch Visual Theme"
            className="p-1 sm:p-1.5 rounded-xl bg-slate-900/85 hover:bg-slate-800 border border-slate-700/80 text-xs text-slate-300 hover:text-white transition-all backdrop-blur-md shadow-lg shrink-0"
          >
            <Palette className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-amber-400" />
          </button>

          {/* Graticule & Capitals Layer Toggles */}
          <button
            onClick={() => {
              soundManager.playClick();
              setShowGraticule(!showGraticule);
            }}
            title="Toggle Graticule Mesh"
            className={`p-1 sm:p-1.5 rounded-xl border text-xs transition-colors backdrop-blur-md shadow-lg shrink-0 ${
              showGraticule
                ? 'bg-amber-500/20 border-amber-500/50 text-amber-300'
                : 'bg-slate-900/85 border-slate-800 text-slate-400 hover:text-slate-200'
            }`}
          >
            <Layers className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
          </button>

          {/* Location Pin / Capital Markers Toggle (Always isolated & clickable) */}
          <button
            onClick={() => {
              soundManager.playClick();
              setShowCapitals(!showCapitals);
            }}
            title={showCapitals ? 'Location Symbols: Active (Tap to Hide)' : 'Location Symbols: Hidden (Tap to Show)'}
            aria-label="Toggle Location Pins and Capital Markers"
            className={`flex items-center gap-1 p-1 sm:px-2 sm:py-1.5 rounded-xl border text-xs transition-all backdrop-blur-md shadow-lg shrink-0 ${
              showCapitals
                ? 'bg-sky-500/20 border-sky-400/60 text-sky-300 shadow-sky-950/40'
                : 'bg-slate-900/85 border-slate-800 text-slate-400 hover:text-slate-200'
            }`}
          >
            <MapPin className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-sky-400" />
            <span className="hidden xl:inline text-[10px] font-medium">Locations</span>
          </button>
        </div>

        {/* Right Section: Tactical Target Lock Telemetry (Never collides with toolbar) */}
        <div className="shrink-0 pointer-events-auto">
          {highlightedCountry ? (
            <div
              className="flex items-center gap-1.5 sm:gap-2.5 px-2 sm:px-3 py-1 sm:py-1.5 rounded-xl border border-amber-500/40 shadow-2xl backdrop-blur-md animate-in fade-in slide-in-from-top-1 duration-300"
              style={{ backgroundColor: currentTheme.hudBg }}
            >
              <Radio className="w-3.5 h-3.5 text-amber-400 animate-pulse shrink-0" />
              <div className="min-w-0">
                <div className="text-[9px] sm:text-[10px] uppercase tracking-wider font-mono text-amber-400 font-bold leading-none">
                  Target Lock
                </div>
                <div className="hidden sm:block font-mono text-[10px] text-slate-300 tabular-nums mt-0.5">
                  {Math.abs(highlightedCountry.centroid[1]).toFixed(1)}°
                  {highlightedCountry.centroid[1] >= 0 ? 'N' : 'S'},{' '}
                  {Math.abs(highlightedCountry.centroid[0]).toFixed(1)}°
                  {highlightedCountry.centroid[0] >= 0 ? 'E' : 'W'}
                </div>
              </div>
              {showLabels && (
                <>
                  <div className="hidden md:block h-3.5 sm:h-5 w-px bg-slate-700/80 shrink-0" />
                  <div className="hidden sm:block text-[10px] sm:text-[11px] text-slate-400">
                    <span className="hidden md:inline">Region: </span>
                    <span className="text-white font-medium">{highlightedCountry.continent}</span>
                  </div>
                </>
              )}
            </div>
          ) : (
            /* Continent Quick Jumper Strip */
            <div className="hidden lg:flex items-center gap-1 bg-slate-900/85 backdrop-blur-md p-1 rounded-xl border border-slate-800/80 shadow-xl">
              {CONTINENT_PRESETS.map(preset => (
                <button
                  key={preset.name}
                  onClick={() => jumpToContinent(preset)}
                  className="px-2.5 py-1 text-[11px] font-medium text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition-colors whitespace-nowrap"
                >
                  {preset.label}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
      )}

      {/* Bottom Left: Interactive Mini-Map / Radar Overview */}
      {!compactMode && showMiniMap && (
        <div className="absolute bottom-3 left-3 sm:bottom-4 sm:left-4 z-20 hidden md:block">
          <div
            className="p-2 rounded-2xl border border-slate-800 shadow-2xl backdrop-blur-md space-y-1.5"
            style={{ backgroundColor: currentTheme.hudBg }}
          >
            <div className="flex items-center justify-between text-[10px] font-mono text-slate-400 px-1">
              <span className="flex items-center gap-1 text-slate-300 font-semibold">
                <Crosshair className="w-3 h-3 text-amber-400" /> Global Radar
              </span>
              <button
                onClick={() => setShowMiniMap(false)}
                className="hover:text-white"
                title="Hide Radar"
              >
                <EyeOff className="w-3 h-3" />
              </button>
            </div>

            {/* Thumbnail World Globe with Viewport Bounding Box */}
            <div
              className="w-32 h-20 bg-slate-950/80 rounded-xl border border-slate-800 relative overflow-hidden cursor-crosshair"
              onClick={e => {
                const rect = e.currentTarget.getBoundingClientRect();
                const clickX = ((e.clientX - rect.left) / rect.width) * MAP_WIDTH;
                const clickY = ((e.clientY - rect.top) / rect.height) * MAP_HEIGHT;
                soundManager.playClick();
                setTransform(prev => ({
                  ...prev,
                  x: MAP_WIDTH / 2 - clickX * prev.scale,
                  y: MAP_HEIGHT / 2 - clickY * prev.scale
                }));
              }}
            >
              <svg viewBox={`0 0 ${MAP_WIDTH} ${MAP_HEIGHT}`} className="w-full h-full opacity-60">
                <path d={globalLandPath} fill="#25446e" stroke="none" />
              </svg>

              {/* Viewport Box Indicator */}
              <div
                className="absolute border-2 border-amber-400/90 bg-amber-400/20 rounded pointer-events-none transition-all duration-150"
                style={{
                  left: `${miniViewportBox.x}%`,
                  top: `${miniViewportBox.y}%`,
                  width: `${miniViewportBox.w}%`,
                  height: `${miniViewportBox.h}%`
                }}
              />
            </div>
          </div>
        </div>
      )}

      {/* Bottom Right: Floating Navigation HUD (Focus Target, Zoom In, Zoom Out, Reset) */}
      {!compactMode && (
      <div className="absolute bottom-2.5 right-2.5 sm:bottom-4 sm:right-4 flex flex-col gap-1 sm:gap-1.5 bg-slate-950/85 backdrop-blur-xl p-1 sm:p-1.5 rounded-2xl border border-slate-700/60 shadow-2xl z-20">
        {/* Refocus Target Country Button - Instant Snapping for Player Support */}
        {highlightedCountry && (
          <button
            onClick={() => zoomToCountry(highlightedCountry)}
            title="Refocus Target Country (Snap to Center)"
            aria-label="Refocus Target Country"
            className="w-10 h-10 sm:w-9 sm:h-9 flex items-center justify-center rounded-xl text-amber-400 bg-amber-500/20 hover:bg-amber-500/35 border border-amber-500/50 transition-all hover:scale-105 active:scale-95 cursor-pointer shadow-sm shadow-amber-950/50"
          >
            <Crosshair className="w-4 h-4 text-amber-400 animate-pulse" />
          </button>
        )}
        <button
          onClick={() => zoom(1.35)}
          title="Zoom In"
          aria-label="Zoom In"
          className="w-10 h-10 sm:w-9 sm:h-9 flex items-center justify-center rounded-xl text-slate-300 hover:text-white hover:bg-slate-800/80 transition-colors cursor-pointer"
        >
          <ZoomIn className="w-4 h-4" />
        </button>
        <button
          onClick={() => zoom(0.74)}
          title="Zoom Out"
          aria-label="Zoom Out"
          className="w-10 h-10 sm:w-9 sm:h-9 flex items-center justify-center rounded-xl text-slate-300 hover:text-white hover:bg-slate-800/80 transition-colors cursor-pointer"
        >
          <ZoomOut className="w-4 h-4" />
        </button>
        <div className="h-px bg-slate-800/80 my-0.5" />
        <button
          onClick={resetView}
          title="Reset Global View"
          aria-label="Reset Global View"
          className="w-10 h-10 sm:w-9 sm:h-9 flex items-center justify-center rounded-xl text-slate-300 hover:text-white hover:bg-slate-800/80 transition-colors cursor-pointer"
        >
          <RotateCcw className="w-4 h-4" />
        </button>
      </div>
      )}

      {/* Hover Inspection Card (Practice Mode only when showLabels is true) */}
      {hoveredCountry && !highlightedCountryId && showLabels && (
        <div
          className="absolute bottom-4 left-4 sm:left-40 flex items-center gap-3 px-4 py-2.5 rounded-2xl border border-slate-700/80 shadow-2xl text-xs text-slate-200 pointer-events-none z-20 backdrop-blur-md animate-in fade-in duration-150"
          style={{ backgroundColor: currentTheme.hudBg }}
        >
          <span className="text-2xl">{hoveredCountry.flag}</span>
          <div>
            <div className="font-bold text-slate-100 flex items-center gap-1.5">
              <span>{hoveredCountry.name}</span>
              <span className="text-[10px] font-mono text-slate-400">({hoveredCountry.id})</span>
            </div>
            <div className="text-[11px] text-slate-300 mt-0.5">
              Capital: <span className="text-amber-400 font-semibold">{hoveredCountry.capital}</span> · Pop: {hoveredCountry.population}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
