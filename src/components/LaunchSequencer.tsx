'use client';

import React, { useState, useEffect, useRef } from 'react';
import { playClick, playToggle, playBeep, playRumble } from '@/utils/sound';

interface SequencerTelemetry {
  altitude: number;  // in km
  velocity: number;  // in km/s
  fuel: number;      // in %
}

export default function LaunchSequencer() {
  const [isArmed, setIsArmed] = useState(false);
  const [sequenceState, setSequenceState] = useState<'idle' | 'countdown' | 'flight' | 'aborted'>('idle');
  const [countdown, setCountdown] = useState(10);
  const [flightData, setFlightData] = useState<SequencerTelemetry>({ altitude: 0, velocity: 0, fuel: 100 });
  const [seqLogs, setSeqLogs] = useState<string[]>([
    'LAUNCH CONSOLE ONLINE: WAITING FOR SECURE LINK',
    'PAD_39C FUEL LEVEL: 100% OK'
  ]);

  const countdownTimerRef = useRef<NodeJS.Timeout | null>(null);
  const flightTimerRef = useRef<NodeJS.Timeout | null>(null);

  // Toggle arming switch
  const handleArmToggle = () => {
    const newState = !isArmed;
    playToggle(newState);
    setIsArmed(newState);
    if (!newState) {
      if (sequenceState === 'countdown') {
        abortLaunch();
      }
    }
    addLog(newState ? 'LAUNCH SYSTEM ARMED - SAFETY CODES LOCKED' : 'LAUNCH SYSTEM DISARMED - SAFE STATUS MODE');
  };

  const addLog = (msg: string) => {
    const now = new Date();
    const timeStr = `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}:${now.getSeconds().toString().padStart(2, '0')}`;
    setSeqLogs(prev => [`[${timeStr}] ${msg}`, ...prev.slice(0, 10)]);
  };

  // Start sequence
  const startLaunchSequence = () => {
    if (!isArmed || sequenceState !== 'idle') return;
    playClick();
    setSequenceState('countdown');
    setCountdown(10);
    addLog('T-10 SECONDS: SEQUENCE COMMENCEMENT APPROVED.');
    
    // Play initial warning alert
    playBeep(523.25, 0.4); // C5
  };

  // Countdown timer effect
  useEffect(() => {
    if (sequenceState === 'countdown') {
      countdownTimerRef.current = setInterval(() => {
        setCountdown(prev => {
          const nextVal = prev - 1;
          
          if (nextVal > 0) {
            // Standard terminal countdown beeps
            playBeep(987.77, 0.1);
            
            // Action log updates
            if (nextVal === 8) addLog('T-8 SECONDS: LIQUID OXYGEN VALVES ENGAGED.');
            if (nextVal === 6) addLog('T-6 SECONDS: COOLING WATER DELUGE ARMED.');
            if (nextVal === 4) addLog('T-4 SECONDS: BOOSTER PRE-IGNITION DETECTED.');
            if (nextVal === 2) addLog('T-2 SECONDS: THRUST VECTOR CONTROL ALIGNED.');
          } else if (nextVal === 0) {
            // Deep ignition rumble sound!
            playRumble(8.0);
            playBeep(1200.0, 0.5); // Final high beep
            clearInterval(countdownTimerRef.current!);
            setSequenceState('flight');
            addLog('T-0 SECONDS: SOLID BOOSTER IGNITION! LIFTOFF!');
            startFlight();
          }

          return nextVal;
        });
      }, 1000);
    }

    return () => {
      if (countdownTimerRef.current) clearInterval(countdownTimerRef.current);
    };
  }, [sequenceState]);

  // Flight simulation loops
  const startFlight = () => {
    let tick = 0;
    flightTimerRef.current = setInterval(() => {
      tick++;
      setFlightData(prev => {
        if (prev.fuel <= 0.5) {
          clearInterval(flightTimerRef.current!);
          addLog('ORBITAL INSERTION COMPLETED successfully. MISSION STABLE.');
          return { altitude: 185.0, velocity: 7.8, fuel: 0 };
        }

        const newAlt = parseFloat((prev.altitude + prev.velocity * 0.5 + 0.1).toFixed(2));
        const newVel = parseFloat((prev.velocity + 0.18).toFixed(3));
        const newFuel = Math.max(0, prev.fuel - 2);

        if (tick % 4 === 0) {
          addLog(`TELEMETRY RE-FEED: ALTITUDE ${newAlt} KM | VELOCITY ${newVel} KM/S`);
        }

        return { altitude: newAlt, velocity: newVel, fuel: newFuel };
      });
    }, 200);
  };

  // Abort systems
  const abortLaunch = () => {
    playBeep(220.0, 0.6); // Low pitch fail tone
    if (countdownTimerRef.current) clearInterval(countdownTimerRef.current);
    if (flightTimerRef.current) clearInterval(flightTimerRef.current);
    
    setSequenceState('aborted');
    setIsArmed(false);
    addLog('CRITICAL: ABORT SYSTEM ACTIVATED BY MANUAL COMMAND! FLIGHT POWER TERMINATED!');
  };

  const resetSequencer = () => {
    playClick();
    setSequenceState('idle');
    setCountdown(10);
    setFlightData({ altitude: 0, velocity: 0, fuel: 100 });
    addLog('LAUNCH SEQUENCER MANUALLY RESET. SYSTEMS CLEAR.');
  };

  return (
    <div className="hud-panel flex flex-col h-full gap-4">
      <div className="hud-panel-title">
        <span>MISSION LAUNCH DIRECTIVE</span>
        <span className="text-xs text-amber-500 font-normal">BOOSTER: ORION-V</span>
      </div>

      {/* Main launch hud */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-4 flex-1">
        {/* Left Side Controls (5 columns) */}
        <div className="md:col-span-5 flex flex-col gap-4 justify-between">
          <div className="flex flex-col gap-3">
            {/* Mission status summary card */}
            <div className="bg-black/60 border border-amber-950 p-2.5 rounded-sm flex flex-col gap-1">
              <div className="text-[10px] text-amber-700 tracking-wider font-bold">FLIGHT PROTOCOL SPEC</div>
              <div className="text-sm font-semibold tracking-wide">MISSION: AETHER-X1</div>
              <div className="text-[10px] text-amber-500">BOOST STAGE: ORION-V MULTI-GRID CORE</div>
              <div className="text-[10px] text-amber-500">TRAJECTORY: APOGEE 185KM PARABOLA</div>
            </div>

            {/* Arm Switch */}
            <div className="flex items-center justify-between border border-amber-900/30 p-2 bg-black/40 rounded-sm">
              <div className="flex flex-col">
                <span className="text-xs font-bold tracking-wider">SAFETY POWER CORE</span>
                <span className="text-[9px] text-amber-700">ARM KEY SEQUENCER TO INITIATE</span>
              </div>
              <button 
                onClick={handleArmToggle}
                className={`retro-btn text-xs font-bold px-3 py-1.5 flex items-center gap-2 ${isArmed ? 'border-green-500 text-green-500 bg-green-950/10' : 'border-amber-900 text-amber-700'}`}
              >
                <span className={`led-indicator ${isArmed ? 'led-green' : 'led-amber'}`} style={{ animationDuration: '0.8s' }} />
                {isArmed ? 'ARMED' : 'DISARMED'}
              </button>
            </div>

            {/* Tactical trigger actions */}
            <div className="flex flex-col gap-2">
              {sequenceState === 'idle' && (
                <button
                  disabled={!isArmed}
                  onClick={startLaunchSequence}
                  className={`w-full py-3 font-bold text-sm border uppercase transition-all rounded-sm ${isArmed ? 'border-red-500 text-red-500 bg-red-950/10 hover:bg-red-500 hover:text-black cursor-pointer shadow-red' : 'border-amber-950 text-amber-950 bg-transparent cursor-not-allowed'}`}
                >
                  {isArmed ? '☠ INITIATE LAUNCH DECREE' : '✕ LAUNCH DISARMED'}
                </button>
              )}

              {(sequenceState === 'countdown' || sequenceState === 'flight') && (
                <button
                  onClick={abortLaunch}
                  className="w-full py-3 font-bold text-sm border border-red-500 text-red-500 bg-red-950/30 hover:bg-red-600 hover:text-black cursor-pointer rounded-sm animate-pulse"
                >
                  ⚠ MANUAL EMERGENCY ABORT
                </button>
              )}

              {sequenceState === 'aborted' && (
                <button
                  onClick={resetSequencer}
                  className="w-full py-3 font-bold text-sm border border-amber-500 text-amber-500 hover:bg-amber-500 hover:text-black cursor-pointer rounded-sm"
                >
                  ↻ RE-ESTABLISH SEQUENCE LINK
                </button>
              )}
            </div>
          </div>

          {/* Scrolling sequencer logs */}
          <div className="flex-1 min-h-[100px] border border-amber-950 bg-black/95 p-2 font-mono text-[9px] text-amber-600/80 rounded-sm overflow-hidden flex flex-col gap-1">
            <div className="text-[8px] text-amber-700 tracking-widest font-bold border-b border-amber-950 pb-1 mb-1 flex justify-between">
              <span>TELEMETRY TIMELINE PLOT</span>
              <span>PORT: 39-C</span>
            </div>
            <div className="flex-1 flex flex-col gap-0.5 overflow-y-auto">
              {seqLogs.map((log, idx) => (
                <div key={idx} className={log.includes('CRITICAL') || log.includes('ABORT') ? 'text-red-500' : log.includes('LIFTOFF') ? 'text-green-400 font-bold' : ''}>
                  {log}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Side Visualizer & Vector Graph (7 columns) */}
        <div className="md:col-span-7 border border-amber-900/60 bg-black/60 relative p-3 rounded-sm flex flex-col items-center justify-center min-h-[220px] overflow-hidden">
          {/* Diagnostic Vector Grid inside preview */}
          <div className="absolute inset-0 bg-grid-preview pointer-events-none opacity-20"
               style={{
                 backgroundImage: 'radial-gradient(rgba(255, 170, 0, 0.15) 1px, transparent 0)',
                 backgroundSize: '15px 15px'
               }}
          />

          {/* Idle HUD design */}
          {sequenceState === 'idle' && (
            <div className="text-center font-mono flex flex-col gap-2 relative z-10">
              <div className="text-amber-800 text-[10px] tracking-widest">SYSTEM MONITOR GRID</div>
              <div className="w-[120px] h-[120px] border-2 border-amber-900/20 border-dashed rounded-full flex items-center justify-center mx-auto my-2">
                <svg className="w-16 h-16 text-amber-900/40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1">
                  <path d="M12 2L2 22h20L12 2zM12 6l7.5 13h-15L12 6z" />
                </svg>
              </div>
              <div className="text-[11px] text-amber-700 font-semibold uppercase tracking-wider">Booster Core at Rest</div>
              <div className="text-[9px] text-amber-900">SECURE DISARMED STATE STABLE</div>
            </div>
          )}

          {/* Countdown HUD design */}
          {sequenceState === 'countdown' && (
            <div className="text-center font-mono flex flex-col gap-1 relative z-10 bg-black/80 border border-red-900/40 p-5 rounded-sm shadow-red w-[260px] animate-pulse">
              <div className="text-red-500 text-[10px] tracking-widest font-bold">WARNING: SEQUENCER ENGAGED</div>
              <div className="text-[52px] font-bold text-red-500 font-display text-shadow-red leading-tight my-2">
                {countdown.toString().padStart(2, '0')}
              </div>
              <div className="text-[10px] text-red-700 uppercase tracking-widest font-semibold border-t border-red-900/30 pt-1">
                SECONDS TO IGNITION
              </div>
            </div>
          )}

          {/* Flight visualization HUD design */}
          {sequenceState === 'flight' && (
            <div className="w-full h-full flex flex-col justify-between relative z-10">
              {/* Top flight statistics */}
              <div className="grid grid-cols-3 gap-2 border-b border-amber-950 pb-2 mb-2">
                <div className="text-left">
                  <div className="text-[8px] text-amber-800">ALTITUDE</div>
                  <div className="text-sm font-bold font-display text-amber-400">{flightData.altitude} KM</div>
                </div>
                <div className="text-center">
                  <div className="text-[8px] text-amber-800">VELOCITY</div>
                  <div className="text-sm font-bold font-display text-amber-400">{(flightData.velocity * 3600).toFixed(0)} KM/H</div>
                </div>
                <div className="text-right">
                  <div className="text-[8px] text-amber-800">FUEL GRID</div>
                  <div className="text-sm font-bold font-display text-amber-400">{flightData.fuel}%</div>
                </div>
              </div>

              {/* Graphic animation of rocket rising */}
              <div className="flex-1 relative min-h-[140px] flex items-end justify-center">
                {/* Visual rocket drawing */}
                <div 
                  className="absolute transition-all duration-300"
                  style={{
                    bottom: `${Math.min(85, Math.max(10, flightData.altitude * 0.5))}%`,
                  }}
                >
                  <div className="flex flex-col items-center">
                    {/* Rocket Nose */}
                    <div className="w-0 h-0 border-l-[6px] border-l-transparent border-r-[6px] border-r-transparent border-b-[12px] border-b-amber-500" />
                    {/* Rocket Body */}
                    <div className="w-[12px] h-[24px] bg-amber-600 border-x border-amber-500 relative">
                      <div className="absolute top-1 left-0.5 right-0.5 h-1 bg-black/40" />
                    </div>
                    {/* Thrust Fire Particles (CSS animation) */}
                    {flightData.fuel > 0 && (
                      <div className="w-2 h-8 bg-gradient-to-b from-amber-400 via-red-500 to-transparent blur-[1px] animate-bounce" />
                    )}
                  </div>
                </div>

                {/* Ground gridline */}
                <div className="w-full h-[1px] bg-amber-950" />
              </div>
            </div>
          )}

          {/* Aborted HUD design */}
          {sequenceState === 'aborted' && (
            <div className="text-center font-mono flex flex-col gap-2 relative z-10 bg-red-950/20 border border-red-500 p-5 rounded-sm shadow-red w-[260px]">
              <div className="text-red-500 text-[10px] tracking-widest font-bold animate-pulse">● SYS_LOCKED: FLIGHT POWER CRASH</div>
              <svg className="w-12 h-12 text-red-500 mx-auto my-2 animate-bounce" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
              </svg>
              <div className="text-[12px] text-red-500 font-bold uppercase tracking-wider">LAUNCH INJECTION FAILED</div>
              <div className="text-[9px] text-red-700">EMERGENCY DETONATION VALVES TRIGGERED</div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
