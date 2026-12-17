// Web Audio API Synthesizer for Aetheria Tactical Dashboard
// Provides client-side procedurally generated sci-fi retro terminal sounds.

let audioCtx: AudioContext | null = null;
let masterGain: GainNode | null = null;
let currentAlarm: { osc: OscillatorNode; lfo: OscillatorNode; gain: GainNode } | null = null;
let soundEnabled = true;

// Safe lazy initialization of AudioContext on user interaction
function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!audioCtx) {
    const AudioContextClass = window.AudioContext || (window as Window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (AudioContextClass) {
      audioCtx = new AudioContextClass();
      masterGain = audioCtx.createGain();
      masterGain.gain.setValueAtTime(0.15, audioCtx.currentTime); // Keep master volume polite but clear
      masterGain.connect(audioCtx.destination);
    }
  }
  
  // Resume context if suspended (browser auto-play policies)
  if (audioCtx && audioCtx.state === 'suspended') {
    audioCtx.resume();
  }
  return audioCtx;
}

export function setSoundEnabled(enabled: boolean) {
  soundEnabled = enabled;
  if (!enabled) {
    stopAlarm();
  }
}

export function isSoundEnabled(): boolean {
  return soundEnabled;
}

// 1. Tactile Monospaced Key Click
export function playClick() {
  if (!soundEnabled) return;
  const ctx = getAudioContext();
  if (!ctx || !masterGain) return;

  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.type = 'triangle';
  osc.frequency.setValueAtTime(800, now);
  osc.frequency.exponentialRampToValueAtTime(150, now + 0.05);

  gain.gain.setValueAtTime(0.3, now);
  gain.gain.exponentialRampToValueAtTime(0.01, now + 0.05);

  osc.connect(gain);
  gain.connect(masterGain);

  osc.start(now);
  osc.stop(now + 0.06);
}

// 2. Tactical Toggle Sound (Arm/Disarm Switch)
export function playToggle(isArming: boolean) {
  if (!soundEnabled) return;
  const ctx = getAudioContext();
  if (!ctx || !masterGain) return;

  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.type = 'sine';
  gain.gain.setValueAtTime(0.2, now);
  gain.gain.exponentialRampToValueAtTime(0.01, now + 0.15);

  if (isArming) {
    // Pitch goes up (low to high)
    osc.frequency.setValueAtTime(330, now);
    osc.frequency.setValueAtTime(440, now + 0.06);
  } else {
    // Pitch goes down (high to low)
    osc.frequency.setValueAtTime(440, now);
    osc.frequency.setValueAtTime(330, now + 0.06);
  }

  osc.connect(gain);
  gain.connect(masterGain);

  osc.start(now);
  osc.stop(now + 0.16);
}

// 3. Digital Beep (Standard alert/countdown indicator)
export function playBeep(pitch = 987.77, duration = 0.1) {
  if (!soundEnabled) return;
  const ctx = getAudioContext();
  if (!ctx || !masterGain) return;

  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.type = 'square';
  osc.frequency.setValueAtTime(pitch, now);

  gain.gain.setValueAtTime(0.15, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

  osc.connect(gain);
  gain.connect(masterGain);

  osc.start(now);
  osc.stop(now + duration + 0.02);
}

// 4. Red Alert Space Siren (Continuous swept-frequency alarm)
export function startAlarm() {
  if (!soundEnabled || currentAlarm) return;
  const ctx = getAudioContext();
  if (!ctx || !masterGain) return;

  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const lfo = ctx.createOscillator();
  const lfoGain = ctx.createGain();
  const alarmGain = ctx.createGain();

  osc.type = 'sawtooth';
  osc.frequency.setValueAtTime(660, now);

  // LFO modulates oscillator frequency for sweeping siren effect
  lfo.frequency.setValueAtTime(2.5, now); // Sweep rate: 2.5Hz
  lfoGain.gain.setValueAtTime(150, now); // Sweep range: +/-150Hz

  alarmGain.gain.setValueAtTime(0.0, now);
  alarmGain.gain.linearRampToValueAtTime(0.18, now + 0.2); // Smoothly fade alarm in

  lfo.connect(lfoGain);
  lfoGain.connect(osc.frequency);
  osc.connect(alarmGain);
  alarmGain.connect(masterGain);

  lfo.start(now);
  osc.start(now);

  currentAlarm = { osc, lfo, gain: alarmGain };
}

export function stopAlarm() {
  if (!currentAlarm) return;
  const ctx = getAudioContext();
  if (ctx) {
    const now = ctx.currentTime;
    const { osc, lfo, gain } = currentAlarm;
    
    // Smoothly fade alarm out
    try {
      gain.gain.cancelScheduledValues(now);
      gain.gain.setValueAtTime(gain.gain.value, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.3);
      
      setTimeout(() => {
        try {
          osc.stop();
          lfo.stop();
        } catch (e) {}
      }, 350);
    } catch (e) {
      try {
        osc.stop();
        lfo.stop();
      } catch (err) {}
    }
  }
  currentAlarm = null;
}

// 5. Deep Rocket Ignition Engine Rumble (Noise-synthesis + lowpass filter sweep)
export function playRumble(duration = 6.0) {
  if (!soundEnabled) return;
  const ctx = getAudioContext();
  if (!ctx || !masterGain) return;

  const now = ctx.currentTime;
  const bufferSize = ctx.sampleRate * duration;
  const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
  const data = buffer.getChannelData(0);

  // Generate white noise
  for (let i = 0; i < bufferSize; i++) {
    data[i] = Math.random() * 2 - 1;
  }

  const noiseNode = ctx.createBufferSource();
  noiseNode.buffer = buffer;

  // Filter out high frequencies to synthesize deep rumble
  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.setValueAtTime(60, now);
  filter.frequency.exponentialRampToValueAtTime(150, now + 3.0); // Sweep up during liftoff
  filter.frequency.exponentialRampToValueAtTime(80, now + duration);

  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.01, now);
  gain.gain.exponentialRampToValueAtTime(0.35, now + 1.5); // Intense rumble at launch
  gain.gain.exponentialRampToValueAtTime(0.18, now + 4.0);
  gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

  noiseNode.connect(filter);
  filter.connect(gain);
  gain.connect(masterGain);

  noiseNode.start(now);
  noiseNode.stop(now + duration);
}
