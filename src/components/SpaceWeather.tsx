'use client';

import React, { useState, useEffect, useRef } from 'react';
import { playClick, startAlarm, stopAlarm } from '@/utils/sound';

interface SpaceWeatherProps {
  redAlert: boolean;
  setRedAlert: (active: boolean) => void;
}

export default function SpaceWeather({ redAlert, setRedAlert }: SpaceWeatherProps) {
  // Telemetry States
  const [solarWind, setSolarWind] = useState(385); // km/s
  const [protonDensity, setProtonDensity] = useState(4.2); // p/cm3
  const [magnetosphere, setMagnetosphere] = useState(10.5); // Re
  const [cmeSeverity, setCmeSeverity] = useState(0); // 0 to 100%
  const [alertLogs, setAlertLogs] = useState<string[]>([
    'SYSTEM ONLINE: SOL_MONITOR_CORE',
    'MAGNETOSHEATH RE-BALANCE COMPLETE',
    'STANDBY STATUS: NO GEOMAGNETIC STORMS EXPECTED'
  ]);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const dataPointsRef = useRef<number[]>(Array(30).fill(15)); // Keep chart history

  // CME Simulation effect
  useEffect(() => {
    // Dynamically adjust baseline telemetry based on CME slider
    const baseSolarWind = 350 + (cmeSeverity * 6.5);
    const baseProton = 3.5 + (cmeSeverity * 0.25);
    const baseMagneto = 11.2 - (cmeSeverity * 0.08);

    const interval = setInterval(() => {
      // Add subtle noise
      const windNoise = Math.floor(Math.random() * 20 - 10);
      const protonNoise = Math.round((Math.random() * 0.8 - 0.4) * 10) / 10;
      const magnetoNoise = Math.round((Math.random() * 0.4 - 0.2) * 10) / 10;

      setSolarWind(Math.max(200, Math.floor(baseSolarWind + windNoise)));
      setProtonDensity(Math.max(0.1, Math.round((baseProton + protonNoise) * 10) / 10));
      setMagnetosphere(Math.max(3.0, Math.round((baseMagneto + magnetoNoise) * 10) / 10));

      // Append new data point to canvas ref chart
      const currentVal = 10 + (cmeSeverity * 0.35) + Math.random() * 5;
      dataPointsRef.current.shift();
      dataPointsRef.current.push(currentVal);

      // Trigger Red Alert if CME reaches 100%
      if (cmeSeverity >= 95 && !redAlert) {
        setRedAlert(true);
        startAlarm();
        addLog('CRITICAL: CORONAL MASS EJECTION COMPRESSING MAGNETOSPHERE!');
        addLog('WARNING: RADIATION SHIELDING DEPLETION ON VECTOR GRID.');
      }
    }, 800);

    return () => clearInterval(interval);
  }, [cmeSeverity, redAlert, setRedAlert]);

  // Handle slide changes
  const handleSliderChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = parseInt(e.target.value);
    setCmeSeverity(val);
    if (val < 90 && redAlert) {
      setRedAlert(false);
      stopAlarm();
      addLog('GEOSTORM STATUS DE-ESCALATED. SYS NORMAL.');
    }
  };

  // Silence alert button
  const handleSilence = () => {
    playClick();
    setRedAlert(false);
    stopAlarm();
    setCmeSeverity(45); // Lower severity
    addLog('RED ALERT ACKNOWLEDGED & DISMISSED BY OPERATOR.');
  };

  const addLog = (msg: string) => {
    const now = new Date();
    const timeStr = `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}:${now.getSeconds().toString().padStart(2, '0')}`;
    setAlertLogs(prev => [`[${timeStr}] ${msg}`, ...prev.slice(0, 8)]);
  };

  // Draw chart onto canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animFrame: number;

    const draw = () => {
      const w = canvas.width;
      const h = canvas.height;

      // Transparent clearing to preserve vintage visual scanlines
      ctx.clearRect(0, 0, w, h);

      // Draw background tactical guide horizontal gridlines
      ctx.strokeStyle = redAlert ? 'rgba(255, 51, 51, 0.1)' : 'rgba(255, 170, 0, 0.08)';
      ctx.lineWidth = 1;
      for (let i = 1; i <= 3; i++) {
        const y = (h / 4) * i;
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(w, y);
        ctx.stroke();
      }

      // Plot data points
      const points = dataPointsRef.current;
      const step = w / (points.length - 1);

      ctx.beginPath();
      ctx.lineWidth = 2;
      ctx.strokeStyle = redAlert ? '#ff3333' : '#ffaa00';
      ctx.shadowBlur = 8;
      ctx.shadowColor = redAlert ? '#ff3333' : '#ffaa00';

      points.forEach((val, idx) => {
        // Map val to y coordinates
        const y = h - (val / 50) * h;
        const x = idx * step;
        if (idx === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      });
      ctx.stroke();
      ctx.shadowBlur = 0; // Reset shadow

      // Draw filled translucent area beneath line
      ctx.fillStyle = redAlert ? 'rgba(255, 51, 51, 0.04)' : 'rgba(255, 170, 0, 0.04)';
      ctx.beginPath();
      points.forEach((val, idx) => {
        const y = h - (val / 50) * h;
        const x = idx * step;
        if (idx === 0) {
          ctx.moveTo(0, h);
          ctx.lineTo(x, y);
        } else {
          ctx.lineTo(x, y);
        }
      });
      ctx.lineTo(w, h);
      ctx.closePath();
      ctx.fill();

      animFrame = requestAnimationFrame(draw);
    };

    draw();

    return () => cancelAnimationFrame(animFrame);
  }, [redAlert]);

  return (
    <div className="hud-panel flex flex-col h-full gap-4">
      <div className="hud-panel-title">
        <span>SOLAR TELEMETRY & MAGNETOPRES</span>
        <span className="flex items-center text-xs">
          <span className={`led-indicator ${redAlert ? 'led-red' : 'led-amber'}`} />
          {redAlert ? 'ALERT CRITICAL' : 'SOLAR STANDBY'}
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 flex-1">
        {/* Left Side: Telemetry Widgets & Warning Slider */}
        <div className="flex flex-col gap-3 justify-between">
          <div className="grid grid-cols-3 gap-2">
            {/* Widget 1: Solar Wind */}
            <div className={`p-2 border rounded-sm ${redAlert ? 'border-red-900/60 bg-red-950/15' : 'border-amber-900/60 bg-amber-950/5'}`}>
              <div className="text-[10px] text-amber-700 tracking-wider font-bold">SOLAR WIND</div>
              <div className="text-xl font-bold tracking-wider font-display">{solarWind}</div>
              <div className="text-[9px] text-amber-800">KM / SEC</div>
            </div>

            {/* Widget 2: Proton Density */}
            <div className={`p-2 border rounded-sm ${redAlert ? 'border-red-900/60 bg-red-950/15' : 'border-amber-900/60 bg-amber-950/5'}`}>
              <div className="text-[10px] text-amber-700 tracking-wider font-bold">SOL_PROTONS</div>
              <div className="text-xl font-bold tracking-wider font-display">{protonDensity}</div>
              <div className="text-[9px] text-amber-800">P / CM³</div>
            </div>

            {/* Widget 3: Magnetopause */}
            <div className={`p-2 border rounded-sm ${redAlert ? 'border-red-900/60 bg-red-950/15' : 'border-amber-900/60 bg-amber-950/5'}`}>
              <div className="text-[10px] text-amber-700 tracking-wider font-bold">MAGNETOPAUSE</div>
              <div className="text-xl font-bold tracking-wider font-display">{magnetosphere}</div>
              <div className="text-[9px] text-amber-800">RE (RAD_E)</div>
            </div>
          </div>

          {/* CME Simulator Slider */}
          <div className="flex flex-col gap-1 p-2 border border-amber-900/30 bg-black/40 rounded-sm">
            <div className="flex justify-between text-xs font-bold">
              <span className="text-amber-600 tracking-wider">CORONAL MASS EJECTION SIMULATION</span>
              <span className={`${redAlert ? 'text-red-500 glow-text-red' : 'text-amber-500'}`}>{cmeSeverity}% LOAD</span>
            </div>
            <input
              type="range"
              min="0"
              max="100"
              value={cmeSeverity}
              onChange={handleSliderChange}
              className="retro-slider mt-1"
            />
            <div className="flex justify-between text-[8px] text-amber-800 mt-1">
              <span>0% (BASELINE SOLAR MIN)</span>
              <span>50% (MODERATE FLARE)</span>
              <span className="text-red-800">100% (CRITICAL CME THRESHOLD)</span>
            </div>
          </div>

          {/* Acknowledge Warning Trigger */}
          {redAlert && (
            <button 
              onClick={handleSilence} 
              className="retro-btn border-red-500 text-red-500 hover:bg-red-950/20 w-full font-bold flex items-center justify-center gap-2 animate-pulse"
            >
              ⚠ SILENCE ALERT SIREN & STABILIZE GRID
            </button>
          )}

          {/* Alert / Sys Log scroll console */}
          <div className="flex-1 min-h-[90px] border border-amber-950 bg-black/90 p-2 font-mono text-[9px] text-amber-600/80 rounded-sm overflow-hidden flex flex-col gap-1">
            <div className="text-[8px] text-amber-700 tracking-widest font-bold border-b border-amber-950 pb-1 mb-1 flex justify-between">
              <span>ACTIVE SYS_LOG TELEMETRY</span>
              <span className="animate-pulse">● RECORDING</span>
            </div>
            <div className="flex-1 flex flex-col gap-0.5 overflow-y-auto">
              {alertLogs.map((log, idx) => (
                <div key={idx} className={log.includes('CRITICAL') || log.includes('WARNING') ? 'text-red-500' : ''}>
                  {log}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Side: Live Canvas Wave Chart */}
        <div className="border border-amber-900/60 bg-black/60 relative p-2 rounded-sm flex flex-col min-h-[180px]">
          <div className="text-[9px] text-amber-700 font-mono flex justify-between border-b border-amber-900/20 pb-1 mb-2">
            <span>ELECTROMAGNETIC WAVE ANALYSIS (B-FIELD)</span>
            <span>SCALE: 10 nT / DIV</span>
          </div>

          <div className="flex-1 relative">
            <canvas 
              ref={canvasRef} 
              width={350} 
              height={180} 
              className="absolute inset-0 w-full h-full"
            />
          </div>

          <div className="flex justify-between text-[8px] text-amber-800 mt-2 font-mono">
            <span>t-30 SEC</span>
            <span>t-15 SEC</span>
            <span>LIVE STREAM</span>
          </div>
        </div>
      </div>
    </div>
  );
}
