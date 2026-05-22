# 🛰️ Aetheria: Retro Space Command Console

Aetheria is an immersive, premium, and interactive tactical space operations dashboard. Designed with an authentic **Retro-Solar Phosphor Amber & Obsidian** aesthetic, it features real-time dynamic graphics, interactive sliders, custom physics calculations, and a built-in **procedural Web Audio API sound synthesizer**.

This application is built in **Next.js 16 (App Router)** using pure, responsive **Vanilla CSS** and custom typography, completely avoiding generic modern "AI-slop" layout templates.

---

## 📺 Conceptual Aesthetic & Design Choices

Aetheria is crafted to mimic a real 1980s military-grade command center terminal, complete with:
- **CRT Glass Screen Simulation**: Subtle phosphor screen flicker, repeating linear horizontal scanlines, and rounded outer vignette glass shadow profiles that stay locked to the screen viewport while content scrolls behind.
- **Unique Monospaced Typography**: Powered by **Oxanium** (blocky, geometric technical headers) and **Share Tech Mono** (military-type terminal readouts).
- **Physical Feedback LEDs**: Blinking amber, green, and red visual status lights representing active nodes, telemetry logs, and critical warning alerts.
- **Physical mechanical buttons**: Technical outlines, retro command sliders, and glassmorphic translucent panels with custom amber and crimson glows.

---

## 🛠️ Integrated Tactical Modules

### 1. 🪐 Exoplanet Customization Lab
An interactive stellar engineering bay allowing operators to generate and test custom celestial coordinates.
- **Keplerian Orbital Mechanics**: Automatically calculates real-time Year Durations in Earth Days using **Kepler's Third Law** ($T^2 = a^3$) based on your planetary distance.
- **Thermal Radiative Math**: Simulates average surface temperatures based on stellar luminosity classes (Red Dwarfs, Yellow Dwarfs, or Blue Giants) combined with atmospheric greenhouse multiplier indices.
- **Physical CSS Shader**: Renders an animated planetary body using radial gradient overlays, moving shadow projections (simulating solar light angle), atmospheric gaseous rings, and custom atmospheric glows.

### 2. ☀️ Space Weather Telemetry Monitor
A real-time radiation flux and solar solar-wind analyzer protecting active orbital grids.
- **Interactive Live Chart**: Plots electromagnetic B-field flux fluctuations onto an animated HTML5 Canvas graph.
- **Coronal Mass Ejection (CME) Simulator**: An interactive slider allows operators to spike solar wind velocities and compress the magnetosphere.
- **Red Alert Integration**: Dragging CME severity to 100% triggers a page-wide emergency mode (sweeping procedural siren, emergency screen flash, red telemetry warnings, and custom warning logs).

### 3. 🚀 Mission Launch Command Sequencer
A manual booster injection terminal managing orbital lift-off procedures.
- **Armed safety core keys**: Toggles physical mechanical triggers with audible sound glides.
- **Tactical 10-Second Countdown HUD**: Renders a dramatic, fullscreen overlay with synchronized, synthesized countdown beeps.
- **Lift-off Telemetry Stream**: Simulates rocket apogee elevations, orbital velocities, and burn grids using an abstract vector arrow escaping the screen grids.
- **Emergency Abort Switch**: Operator overrides immediately cut booster power and fire custom pressure release warning sirens.

---

## 🔊 Procedural Sound Synthesizer (Web Audio API)

To maintain a zero-overhead footprint and avoid loading heavy, laggy audio assets, Aetheria uses the browser's native **Web Audio API** to synthesize nostalgic, custom 8-bit interface sound effects dynamically in code:
- **Button click (`playClick`)**: Synthesizes a rapid frequency decay (800Hz to 150Hz) using a triangle wave oscillator.
- **Toggles (`playToggle`)**: Creates ascending (for arming) or descending (for disarming) two-tone glide beeps.
- **Countdown indicators (`playBeep`)**: Synthesizes standard warning tones at 987Hz.
- **Red Alert Siren (`startAlarm`)**: Sweeps a sawtooth oscillator between 600Hz and 1200Hz modulated by a 2.5Hz Low-Frequency Oscillator (LFO).
- **Engine Liftoff Rumble (`playRumble`)**: Generates white noise buffers and applies low-pass filter sweeps (60Hz to 150Hz) with exponential gain curves to replicate massive thruster exhausts.

---

## 💻 Local Installation & Operations

Ensure you have **Node.js** (v18+) installed.

1. **Clone the repository** and navigate to the directory:
   ```bash
   cd d:\Documentos\react\aplicacao
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Launch the tactical dev server**:
   ```bash
   npm run dev
   ```

4. **Access the terminal**:
   Open [http://localhost:3000](http://localhost:3000) on your web browser.

5. **Perform optimized production building**:
   To verify and build a statically optimized production copy:
   ```bash
   npm run build
   ```

---

## 📁 Technical Codebase Index

- [src/app/globals.css](file:///d:/Documentos/react/aplicacao/src/app/globals.css) - Contains complete CRT shaders, visual grid networks, and emergency flash keyframes.
- [src/app/layout.tsx](file:///d:/Documentos/react/aplicacao/src/app/layout.tsx) - Next.js root layout initializing responsive viewports and the CRT monitor shell.
- [src/app/page.tsx](file:///d:/Documentos/react/aplicacao/src/app/page.tsx) - Main page controller providing digital clock, coordinate shifts, and global alert hooks.
- [src/utils/sound.ts](file:///d:/Documentos/react/aplicacao/src/utils/sound.ts) - Procedural synthesizer module containing oscillators, LFOs, and filter sweeps.
- [src/components/ExoplanetLab.tsx](file:///d:/Documentos/react/aplicacao/src/components/ExoplanetLab.tsx) - Exoplanet customizer rendering Keplerian physics equations.
- [src/components/SpaceWeather.tsx](file:///d:/Documentos/react/aplicacao/src/components/SpaceWeather.tsx) - Solar analyzer hosting the HTML5 Canvas graphing engine.
- [src/components/LaunchSequencer.tsx](file:///d:/Documentos/react/aplicacao/src/components/LaunchSequencer.tsx) - Launch controller housing liftoff timers and safety aborts.
