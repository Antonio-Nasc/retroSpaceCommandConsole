'use client';

import React, { useState, useEffect, useRef } from 'react';
import { playClick } from '@/utils/sound';

const PRESET_NAMES = [
  'KRONOS-IV', 'ZEPHYR-7', 'AETHER-9', 'HELIOS-B', 'ONYX-PRIME', 
  'PANDORA-MINIMUS', 'NEXUS-X', 'VULCAN-II', 'OSIRIS-5', 'ELYSION-3'
];

interface ExoplanetData {
  name: string;
  mass: number;        // in Earth masses
  distance: number;    // in AU
  starType: 'red_dwarf' | 'yellow_sun' | 'blue_giant';
  atmosphere: 'none' | 'nitrogen_oxygen' | 'methane' | 'carbon_dioxide' | 'noble_gases';
}

export default function ExoplanetLab() {
  const [planet, setPlanet] = useState<ExoplanetData>({
    name: 'ZEPHYR-7',
    mass: 1.2,
    distance: 1.0,
    starType: 'yellow_sun',
    atmosphere: 'nitrogen_oxygen'
  });

  const [activePreset, setActivePreset] = useState(1);

  // Play click sound on interactive state changes
  const updatePlanet = <K extends keyof ExoplanetData>(field: K, value: ExoplanetData[K]) => {
    playClick();
    setPlanet(prev => ({ ...prev, [field]: value }));
  };

  const randomizeName = () => {
    const idx = Math.floor(Math.random() * PRESET_NAMES.length);
    setActivePreset(idx);
    updatePlanet('name', PRESET_NAMES[idx]);
  };

  // 1. Calculate Orbit Year Length (Kepler's Third Law: T^2 = a^3 -> T = a^1.5)
  const orbitalPeriod = Math.round(365 * Math.pow(planet.distance, 1.5));

  // 2. Calculate Surface Temperature (Simplistic scientific model based on star type, distance and atmosphere)
  // Star temperatures: Blue Giant = 12000K, Yellow Sun = 5800K, Red Dwarf = 3000K
  const getStarBaseTemp = () => {
    switch (planet.starType) {
      case 'blue_giant': return 350; // Celsius base at 1 AU
      case 'yellow_sun': return 15;  // Celsius base at 1 AU
      case 'red_dwarf': return -80; // Celsius base at 1 AU
    }
  };

  const getAtmosphereGreenhouse = () => {
    switch (planet.atmosphere) {
      case 'none': return 0;
      case 'nitrogen_oxygen': return 15; // Earth-like
      case 'methane': return 90; // High warming
      case 'carbon_dioxide': return 250; // Extreme runaway (like Venus)
      case 'noble_gases': return 5;
    }
  };

  const rawTemp = Math.round((getStarBaseTemp() + 273.15) / Math.sqrt(planet.distance) + getAtmosphereGreenhouse() - 273.15);

  // 3. Calculate surface gravity (G = M / R^2, assuming constant density R = M^(1/3) -> G = M / M^(2/3) = M^(1/3))
  const surfaceGravity = Math.round(Math.pow(planet.mass, 0.33) * 100) / 100;

  // 4. Calculate habitability index (based on temp, gravity, and atmosphere)
  const calculateHabitability = () => {
    let score = 100;
    
    // Ideal temp is 15C. Deduct points for deviations.
    const tempDiff = Math.abs(rawTemp - 15);
    score -= tempDiff * 0.45;

    // Ideal gravity is 1.0G.
    const gravityDiff = Math.abs(surfaceGravity - 1.0);
    score -= gravityDiff * 35;

    // Atmosphere scoring
    if (planet.atmosphere === 'nitrogen_oxygen') score += 10;
    else if (planet.atmosphere === 'none') score -= 70;
    else if (planet.atmosphere === 'carbon_dioxide') score -= 50;
    else score -= 30;

    return Math.max(0, Math.min(100, Math.round(score)));
  };

  const habitability = calculateHabitability();

  // Get CSS Gradient corresponding to planetary atmosphere
  const getPlanetGradient = () => {
    switch (planet.atmosphere) {
      case 'none':
        return 'radial-gradient(circle at 35% 35%, #7a6e67 0%, #3a322c 70%, #15110e 100%)';
      case 'nitrogen_oxygen':
        return 'radial-gradient(circle at 35% 35%, #4fa3e3 0%, #1d4d80 50%, #0d1e3d 90%, #030814 100%)';
      case 'methane':
        return 'radial-gradient(circle at 35% 35%, #7bf5b9 0%, #2f9471 60%, #0e4531 95%, #02120b 100%)';
      case 'carbon_dioxide':
        return 'radial-gradient(circle at 35% 35%, #fca662 0%, #ba5818 60%, #6e2503 95%, #1f0800 100%)';
      case 'noble_gases':
        return 'radial-gradient(circle at 35% 35%, #d19bf2 0%, #76419e 60%, #3e1b5c 95%, #10031c 100%)';
    }
  };

  const getPlanetAtmosphereGlow = () => {
    switch (planet.atmosphere) {
      case 'none':
        return 'none';
      case 'nitrogen_oxygen':
        return '0 0 25px rgba(79, 163, 227, 0.45), inset 0 0 15px rgba(79, 163, 227, 0.3)';
      case 'methane':
        return '0 0 25px rgba(123, 245, 185, 0.45), inset 0 0 15px rgba(123, 245, 185, 0.3)';
      case 'carbon_dioxide':
        return '0 0 25px rgba(252, 166, 98, 0.45), inset 0 0 15px rgba(252, 166, 98, 0.3)';
      case 'noble_gases':
        return '0 0 25px rgba(209, 155, 242, 0.45), inset 0 0 15px rgba(209, 155, 242, 0.3)';
    }
  };

  const getStarColorGlow = () => {
    switch (planet.starType) {
      case 'blue_giant': return 'rgba(66, 170, 255, 0.35)';
      case 'yellow_sun': return 'rgba(255, 180, 0, 0.25)';
      case 'red_dwarf': return 'rgba(255, 60, 60, 0.25)';
    }
  };

  return (
    <div className="hud-panel flex flex-col h-full gap-4">
      <div className="hud-panel-title">
        <span>EXOPLANET TACTICAL SIMULATOR</span>
        <span className="text-xs text-amber-500 font-normal">SYS_REF: E-882</span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-4 flex-1">
        {/* Left Side: Parameters / Controls (5 Columns) */}
        <div className="md:col-span-5 flex flex-col gap-4 justify-between">
          <div className="flex flex-col gap-3">
            {/* Planet Identifier */}
            <div className="flex flex-col gap-1">
              <label className="text-xs text-amber-600 tracking-wider">PLANET IDENTIFIER</label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={planet.name}
                  onChange={(e) => updatePlanet('name', e.target.value.toUpperCase())}
                  className="bg-black border border-amber-800 text-amber-500 px-3 py-1 font-mono text-sm uppercase outline-none focus:border-amber-500 flex-1 rounded-sm"
                  maxLength={16}
                />
                <button onClick={randomizeName} className="retro-btn text-xs px-2 py-1">
                  GEN
                </button>
              </div>
            </div>

            {/* Mass Slider */}
            <div className="flex flex-col gap-1">
              <div className="flex justify-between text-xs">
                <label className="text-amber-600 tracking-wider">PLANETARY MASS</label>
                <span className="text-amber-400">{planet.mass} M⊕</span>
              </div>
              <input
                type="range"
                min="0.1"
                max="10.0"
                step="0.1"
                value={planet.mass}
                onChange={(e) => updatePlanet('mass', parseFloat(e.target.value))}
                className="retro-slider"
              />
              <div className="flex justify-between text-[10px] text-amber-800">
                <span>0.1 (Sub-Earth)</span>
                <span>10.0 (Super-Earth)</span>
              </div>
            </div>

            {/* Distance Slider */}
            <div className="flex flex-col gap-1">
              <div className="flex justify-between text-xs">
                <label className="text-amber-600 tracking-wider">ORBITAL DISTANCE</label>
                <span className="text-amber-400">{planet.distance} AU</span>
              </div>
              <input
                type="range"
                min="0.1"
                max="5.0"
                step="0.1"
                value={planet.distance}
                onChange={(e) => updatePlanet('distance', parseFloat(e.target.value))}
                className="retro-slider"
              />
              <div className="flex justify-between text-[10px] text-amber-800">
                <span>0.1 AU (Inner)</span>
                <span>5.0 AU (Outer)</span>
              </div>
            </div>

            {/* Star System Primary */}
            <div className="flex flex-col gap-1">
              <label className="text-xs text-amber-600 tracking-wider">SYSTEM STAR CLASSIFICATION</label>
              <select
                value={planet.starType}
                onChange={(e) => updatePlanet('starType', e.target.value as ExoplanetData['starType'])}
                className="bg-black border border-amber-800 text-amber-500 px-3 py-1 font-mono text-sm outline-none focus:border-amber-500 rounded-sm"
              >
                <option value="red_dwarf">Class M (Red Dwarf) ~3000K</option>
                <option value="yellow_sun">Class G (Yellow Dwarf) ~5800K</option>
                <option value="blue_giant">Class O (Blue Giant) ~12000K</option>
              </select>
            </div>

            {/* Atmosphere Type */}
            <div className="flex flex-col gap-1">
              <label className="text-xs text-amber-600 tracking-wider">ATMOSPHERE COMPOSITION</label>
              <select
                value={planet.atmosphere}
                onChange={(e) => updatePlanet('atmosphere', e.target.value as ExoplanetData['atmosphere'])}
                className="bg-black border border-amber-800 text-amber-500 px-3 py-1 font-mono text-sm outline-none focus:border-amber-500 rounded-sm"
              >
                <option value="none">No Atmosphere (Albedo 0.12)</option>
                <option value="nitrogen_oxygen">Nitrogen-Oxygen (Biological)</option>
                <option value="methane">High Methane (Greenhouse Archean)</option>
                <option value="carbon_dioxide">Dense CO2 (Super-Greenhouse)</option>
                <option value="noble_gases">Noble Gas Shell (Refractory)</option>
              </select>
            </div>
          </div>

          {/* Diagnostic Outputs */}
          <div className="border border-amber-900 bg-black p-2 text-xs flex flex-col gap-1 rounded-sm">
            <div className="text-[10px] text-amber-700 tracking-wider font-bold">PHYSICAL CORRELATIONS</div>
            <div className="flex justify-between">
              <span className="text-amber-800">YEAR PERIOD:</span>
              <span className="text-amber-400 font-semibold">{orbitalPeriod} Earth Days</span>
            </div>
            <div className="flex justify-between">
              <span className="text-amber-800">SURFACE GRAVITY:</span>
              <span className="text-amber-400 font-semibold">{surfaceGravity} Gs</span>
            </div>
            <div className="flex justify-between">
              <span className="text-amber-800">EST. SURFACE TEMP:</span>
              <span className={`font-semibold ${rawTemp > 100 || rawTemp < -50 ? 'text-red-500' : 'text-amber-400'}`}>
                {rawTemp} °C ({rawTemp + 273} K)
              </span>
            </div>
          </div>
        </div>

        {/* Right Side: Animated 3D Preview (7 Columns) */}
        <div className="md:col-span-7 border border-amber-900/60 bg-black/60 relative flex items-center justify-center min-h-[220px] rounded-sm overflow-hidden">
          {/* Diagnostic Vector Grid inside preview */}
          <div className="absolute inset-0 bg-grid-preview pointer-events-none opacity-20"
               style={{
                 backgroundImage: 'radial-gradient(rgba(255, 170, 0, 0.15) 1px, transparent 0)',
                 backgroundSize: '15px 15px'
               }}
          />

          {/* Compass dial texture layer */}
          <div className="absolute w-[200px] h-[200px] border border-amber-900/30 rounded-full flex items-center justify-center animate-spin" style={{ animationDuration: '40s', borderStyle: 'dashed' }}>
            <div className="text-[8px] text-amber-800 absolute -top-3">000°</div>
            <div className="text-[8px] text-amber-800 absolute -bottom-3">180°</div>
          </div>
          
          <div className="absolute w-[150px] h-[150px] border border-amber-900/10 rounded-full flex items-center justify-center animate-spin" style={{ animationDuration: '15s' }} />

          {/* Core Planet Render */}
          <div 
            className="relative rounded-full transition-all duration-700 ease-out"
            style={{
              width: `${Math.max(60, Math.min(180, 75 + planet.mass * 8))}px`,
              height: `${Math.max(60, Math.min(180, 75 + planet.mass * 8))}px`,
              background: getPlanetGradient(),
              boxShadow: getPlanetAtmosphereGlow(),
            }}
          >
            {/* Spinning cloud overlay layer (using 3D skew) */}
            <div 
              className="absolute inset-0 rounded-full opacity-35 bg-clouds pointer-events-none"
              style={{
                backgroundImage: 'repeating-linear-gradient(45deg, transparent, transparent 10px, rgba(255,255,255,0.08) 10px, rgba(255,255,255,0.08) 12px)',
                animation: 'spin 12s linear infinite',
                animationDuration: `${Math.max(5, 30 - planet.distance * 10)}s`
              }}
            />
            {/* Planetary shadow overlay layer representing star angle illumination */}
            <div 
              className="absolute inset-0 rounded-full pointer-events-none"
              style={{
                background: 'linear-gradient(110deg, transparent 20%, rgba(0, 0, 0, 0.85) 65%, rgba(0, 0, 0, 0.98) 100%)'
              }}
            />
          </div>

          {/* Star System Primary (glowing light source on left) */}
          <div 
            className="absolute -left-12 w-24 h-48 rounded-full blur-xl pointer-events-none transition-colors duration-700"
            style={{
              background: getStarColorGlow(),
            }}
          />

          {/* Telemetry labels floating on render */}
          <div className="absolute top-2 left-2 text-[9px] text-amber-700 font-mono flex flex-col">
            <span>R_RAD: {(Math.pow(planet.mass, 0.33) * 6371).toFixed(0)} KM</span>
            <span>R_ROT: {(orbitalPeriod / 365).toFixed(2)} YR</span>
          </div>

          <div className="absolute bottom-2 right-2 text-[9px] text-amber-700 font-mono text-right flex flex-col">
            <span>SYS_LOC: CORONA_CORVUS_XI</span>
            <span>DIST_STAR: {(planet.distance * 149.6).toFixed(1)}M KM</span>
          </div>

          {/* Habitability Index HUD bar */}
          <div className="absolute bottom-3 left-3 right-3 bg-black/80 border border-amber-900/60 p-2 flex flex-col gap-1">
            <div className="flex justify-between text-[10px] font-bold">
              <span className="text-amber-800 tracking-wider">HABITABILITY COMPATIBILITY INDEX</span>
              <span className={`${habitability > 65 ? 'text-green-400 text-shadow-green' : habitability > 35 ? 'text-amber-400' : 'text-red-500'}`}>{habitability}%</span>
            </div>
            <div className="w-full bg-amber-950/60 h-2 rounded-sm overflow-hidden relative">
              <div 
                className={`h-full transition-all duration-700 ${habitability > 65 ? 'bg-green-500' : habitability > 35 ? 'bg-amber-500' : 'bg-red-500'}`}
                style={{ width: `${habitability}%` }}
              />
              {/* Target lines */}
              <div className="absolute left-[70%] top-0 bottom-0 w-[1px] bg-white/40" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
