'use client';

import React, { useState, useEffect } from 'react';
import ExoplanetLab from '@/components/ExoplanetLab';
import SpaceWeather from '@/components/SpaceWeather';
import LaunchSequencer from '@/components/LaunchSequencer';
import { isSoundEnabled, setSoundEnabled, playClick } from '@/utils/sound';

export default function Home() {
  const [redAlert, setRedAlert] = useState(false);
  const [soundOn, setSoundOn] = useState(true);
  const [currentTime, setCurrentTime] = useState('');
  const [coordinates, setCoordinates] = useState('RA 14h 29m / DEC -62° 40\'');

  // Real-time clock update
  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      const yr = now.getFullYear();
      const mo = (now.getMonth() + 1).toString().padStart(2, '0');
      const dy = now.getDate().toString().padStart(2, '0');
      const hr = now.getHours().toString().padStart(2, '0');
      const mi = now.getMinutes().toString().padStart(2, '0');
      const sc = now.getSeconds().toString().padStart(2, '0');
      setCurrentTime(`${yr}-${mo}-${dy} // ${hr}:${mi}:${sc}`);
    };

    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  // Soft random coordinate shift to look alive
  useEffect(() => {
    const interval = setInterval(() => {
      const raMin = Math.floor(Math.random() * 60).toString().padStart(2, '0');
      const decSec = Math.floor(Math.random() * 60).toString().padStart(2, '0');
      setCoordinates(`RA 14h ${raMin}m / DEC -62° ${decSec}'`);
    }, 4500);

    return () => clearInterval(interval);
  }, []);

  // Handle sound toggle
  const handleSoundToggle = () => {
    const newState = !soundOn;
    setSoundEnabled(newState);
    setSoundOn(newState);
    if (newState) {
      setTimeout(() => playClick(), 50);
    }
  };

  return (
    <div className={`flex flex-col flex-1 w-full h-full p-4 relative z-20 ${redAlert ? 'red-alert-active' : ''}`}>
      {/* HUD Header */}
      <header className="flex flex-col md:flex-row justify-between items-center border border-amber-900/60 bg-black/85 p-3 mb-4 rounded-sm gap-3">
        <div className="flex items-center gap-3">
          <div className="w-4 h-4 border border-amber-500 rounded-sm flex items-center justify-center animate-pulse">
            <div className="w-1.5 h-1.5 bg-amber-500 rounded-full" />
          </div>
          <div>
            <h1 className="text-base font-extrabold tracking-widest font-display glow-text-amber">
              AETHERIA // TACTICAL COMMAND
            </h1>
            <p className="text-[9px] text-amber-600/80 tracking-wider">SOLAR VECTOR & EXPLORATION HUB v9.52</p>
          </div>
        </div>

        {/* Diagnostic Metadata Feed */}
        <div className="flex flex-wrap justify-center md:justify-end gap-x-6 gap-y-1 font-mono text-[10px] text-amber-700">
          <div>
            <span>SYSTEM_TIME: </span>
            <span className="text-amber-400 font-bold">{currentTime}</span>
          </div>
          <div>
            <span>COORD_REF: </span>
            <span className="text-amber-400 font-bold">{coordinates}</span>
          </div>
          <div>
            <span>COMM_GRID: </span>
            <span className={redAlert ? 'text-red-500 font-bold animate-pulse' : 'text-green-500 font-bold'}>
              {redAlert ? 'CRITICAL DISTORTION' : 'SECURE CONNECTED'}
            </span>
          </div>
          <div>
            <button 
              onClick={handleSoundToggle}
              className={`border border-amber-900 px-2 py-0.5 text-[9px] uppercase tracking-wider rounded-sm transition-all hover:bg-amber-950/20 active:translate-y-[1px] ${soundOn ? 'text-amber-400 border-amber-500' : 'text-amber-800'}`}
            >
              SOUND: {soundOn ? 'ON' : 'OFF'}
            </button>
          </div>
        </div>
      </header>

      {/* Primary Dashboard Grid */}
      <main className="flex-1 grid grid-cols-1 xl:grid-cols-12 gap-4 mb-4 overflow-y-auto pr-1">
        {/* Panel 1: Exoplanet Customization Lab (7/12 cols on large screen) */}
        <div className="xl:col-span-7 flex flex-col min-h-[460px]">
          <ExoplanetLab />
        </div>

        {/* Panel 2: Space Weather Telemetry (5/12 cols on large screen) */}
        <div className="xl:col-span-5 flex flex-col min-h-[460px]">
          <SpaceWeather redAlert={redAlert} setRedAlert={setRedAlert} />
        </div>

        {/* Panel 3: Rocket Launch Sequencer (Full 12 columns) */}
        <div className="xl:col-span-12 flex flex-col min-h-[380px]">
          <LaunchSequencer />
        </div>
      </main>

      {/* Technical Scrolling Diagnostic Footer */}
      <footer className="border border-amber-900/60 bg-black/85 p-2 rounded-sm text-[9px] text-amber-700/80 flex flex-col md:flex-row justify-between items-center gap-2">
        <div className="flex items-center gap-3 overflow-hidden w-full md:w-auto">
          <span className="font-bold tracking-widest text-amber-600 shrink-0">DIAGNOSTIC TICKER:</span>
          {/* Horizontal animated scrolling logs */}
          <div className="relative flex-1 overflow-hidden h-3 min-w-[200px]">
            <div className="absolute whitespace-nowrap animate-marquee flex gap-10">
              <span className="inline-block">SYS_STATUS: 100% OPERATIONAL</span>
              <span className="inline-block">EXOPLANET PROBE FEED: LINK ACTIVE</span>
              <span className="inline-block">SOLAR RADIATION: STABLE FLUX</span>
              <span className="inline-block">ORION CORE SECTOR: G-4 SECURE</span>
              <span className="inline-block">CRT TUBE DEGAUSS STATUS: OK</span>
            </div>
          </div>
        </div>
        <div className="shrink-0 text-right text-[8px] tracking-wider text-amber-800">
          DESIGNED FOR AETHERIA SPACE OPERATIONS CORP // ALL RIGHT SECURED 2026
        </div>

        <style jsx global>{`
          @keyframes marquee {
            0% { transform: translateX(100%); }
            100% { transform: translateX(-100%); }
          }
          .animate-marquee {
            animation: marquee 25s linear infinite;
          }
          .animate-pulse {
            animation: pulse-glow 1.5s infinite;
          }
          @keyframes pulse-glow {
            0%, 100% { opacity: 0.5; }
            50% { opacity: 1; }
          }
          .text-shadow-red {
            text-shadow: 0 0 8px rgba(255, 51, 51, 0.8), 0 0 15px rgba(255, 51, 51, 0.4);
          }
          .shadow-red {
            box-shadow: 0 0 10px rgba(255, 51, 51, 0.25), inset 0 0 8px rgba(255, 51, 51, 0.15) !important;
          }
          .text-shadow-green {
            text-shadow: 0 0 8px rgba(0, 230, 118, 0.8);
          }
        `}</style>
      </footer>
    </div>
  );
}
