"use client";

let audioCtx: AudioContext | null = null;
let masterOut: GainNode | null = null;

/**
 * Shared AudioContext + master safety limiter chain.
 * Target SFX loudness sits around -14 to -10 dBFS with a soft DynamicsCompressor
 * at -6 dB so rapid or overlapping sounds never clip or startle the listener.
 */
function getAudio(): { ctx: AudioContext; out: AudioNode } | null {
   if (typeof window === "undefined") return null;
   if (!audioCtx) {
      const Ctx =
         window.AudioContext ||
         (window as unknown as { webkitAudioContext?: typeof AudioContext })
            .webkitAudioContext;
      if (!Ctx) return null;
      audioCtx = new Ctx();

      const master = audioCtx.createGain();
      master.gain.value = 1.0;

      const limiter = audioCtx.createDynamicsCompressor();
      limiter.threshold.value = -6;
      limiter.knee.value = 6;
      limiter.ratio.value = 12;
      limiter.attack.value = 0.002;
      limiter.release.value = 0.08;

      master.connect(limiter);
      limiter.connect(audioCtx.destination);
      masterOut = master;
   }
   if (audioCtx.state === "suspended") {
      audioCtx.resume().catch(() => {});
   }
   return masterOut ? { ctx: audioCtx, out: masterOut } : null;
}

/**
 * Tactile mechanical light-switch click for Paper <-> Carbon theme toggle.
 * Two-stage detent: sharp filtered noise transient + resonant housing thock.
 */
export function playSwitchClick(toDark: boolean) {
   const audio = getAudio();
   if (!audio) return;
   const { ctx, out } = audio;

   const now = ctx.currentTime;

   // 1. Short mechanical snap transient (bandpass-filtered noise)
   const bufSize = Math.floor(ctx.sampleRate * 0.014);
   const buffer = ctx.createBuffer(1, bufSize, ctx.sampleRate);
   const data = buffer.getChannelData(0);
   for (let i = 0; i < bufSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufSize * 0.22));
   }
   const noise = ctx.createBufferSource();
   noise.buffer = buffer;

   const filter = ctx.createBiquadFilter();
   filter.type = "bandpass";
   filter.frequency.setValueAtTime(toDark ? 1850 : 2400, now);
   filter.Q.setValueAtTime(1.8, now);

   const noiseGain = ctx.createGain();
   noiseGain.gain.setValueAtTime(0.42, now);
   noiseGain.gain.exponentialRampToValueAtTime(0.001, now + 0.014);

   noise.connect(filter);
   filter.connect(noiseGain);
   noiseGain.connect(out);
   noise.start(now);

   // 2. Resonant plastic/metal switch housing thock (6ms after initial snap)
   const osc = ctx.createOscillator();
   const oscGain = ctx.createGain();
   osc.type = "triangle";
   const startFreq = toDark ? 240 : 320;
   const endFreq = toDark ? 95 : 135;
   osc.frequency.setValueAtTime(startFreq, now + 0.006);
   osc.frequency.exponentialRampToValueAtTime(endFreq, now + 0.036);

   oscGain.gain.setValueAtTime(0.28, now + 0.006);
   oscGain.gain.exponentialRampToValueAtTime(0.001, now + 0.04);

   osc.connect(oscGain);
   oscGain.connect(out);
   osc.start(now + 0.006);
   osc.stop(now + 0.042);
}

export type ArcadeSoundType = "jump" | "score" | "move" | "drop" | "gameover";

/**
 * Clean retro-tactile synthesized SFX for the offline arcade games.
 */
export function playArcadeSound(type: ArcadeSoundType) {
   const audio = getAudio();
   if (!audio) return;
   const { ctx, out } = audio;

   const now = ctx.currentTime;

   if (type === "jump") {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "square";
      osc.frequency.setValueAtTime(220, now);
      osc.frequency.exponentialRampToValueAtTime(520, now + 0.085);
      gain.gain.setValueAtTime(0.16, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.095);
      osc.connect(gain);
      gain.connect(out);
      osc.start(now);
      osc.stop(now + 0.1);
      return;
   }

   if (type === "score") {
      const notes = [587.33, 880]; // D5 -> A5
      notes.forEach((freq, i) => {
         const osc = ctx.createOscillator();
         const gain = ctx.createGain();
         osc.type = "square";
         const t = now + i * 0.055;
         osc.frequency.setValueAtTime(freq, t);
         gain.gain.setValueAtTime(0.15, t);
         gain.gain.exponentialRampToValueAtTime(0.001, t + 0.08);
         osc.connect(gain);
         gain.connect(out);
         osc.start(t);
         osc.stop(t + 0.085);
      });
      return;
   }

   if (type === "move") {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(420, now);
      osc.frequency.exponentialRampToValueAtTime(280, now + 0.025);
      gain.gain.setValueAtTime(0.16, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.028);
      osc.connect(gain);
      gain.connect(out);
      osc.start(now);
      osc.stop(now + 0.03);
      return;
   }

   if (type === "drop") {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(160, now);
      osc.frequency.exponentialRampToValueAtTime(65, now + 0.06);
      gain.gain.setValueAtTime(0.24, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.065);
      osc.connect(gain);
      gain.connect(out);
      osc.start(now);
      osc.stop(now + 0.07);
      return;
   }

   if (type === "gameover") {
      const notes = [330, 261.63, 196]; // E4 -> C4 -> G3
      notes.forEach((freq, i) => {
         const osc = ctx.createOscillator();
         const gain = ctx.createGain();
         osc.type = "sawtooth";
         const t = now + i * 0.095;
         osc.frequency.setValueAtTime(freq, t);
         gain.gain.setValueAtTime(0.14, t);
         gain.gain.exponentialRampToValueAtTime(0.001, t + 0.11);
         osc.connect(gain);
         gain.connect(out);
         osc.start(t);
         osc.stop(t + 0.12);
      });
   }
}

/**
 * Realistic 3-layer acoustic mechanical keyboard PBT "thock" (no tonal beep).
 * Layers: (1) keycap transient click, (2) woody switch-stem bottom-out, (3) plate thump.
 */
export function playKeyClick(kind: "key" | "space" | "error" = "key") {
   const audio = getAudio();
   if (!audio) return;
   const { ctx, out } = audio;

   const now = ctx.currentTime;
   const variance = 0.9 + Math.random() * 0.2;
   const isSpace = kind === "space";
   const isError = kind === "error";

   // Helper to create a short decaying noise burst
   const makeBurst = (
      durSec: number,
      decay: number,
      filterType: BiquadFilterType,
      freq: number,
      q: number,
      gainVal: number,
      delay = 0,
   ) => {
      const len = Math.max(1, Math.floor(ctx.sampleRate * durSec));
      const buf = ctx.createBuffer(1, len, ctx.sampleRate);
      const ch = buf.getChannelData(0);
      for (let i = 0; i < len; i++) {
         ch[i] = (Math.random() * 2 - 1) * Math.exp(-i / (len * decay));
      }
      const src = ctx.createBufferSource();
      src.buffer = buf;

      const flt = ctx.createBiquadFilter();
      flt.type = filterType;
      flt.frequency.setValueAtTime(freq, now + delay);
      flt.Q.setValueAtTime(q, now + delay);

      const g = ctx.createGain();
      g.gain.setValueAtTime(gainVal, now + delay);
      g.gain.exponentialRampToValueAtTime(0.0008, now + delay + durSec);

      src.connect(flt);
      flt.connect(g);
      g.connect(out);
      src.start(now + delay);
   };

   // Layer 1: Crisp keycap surface snap (0-6ms)
   makeBurst(
      0.008,
      0.22,
      "bandpass",
      (isSpace ? 2600 : isError ? 1200 : 3800) * variance,
      1.6,
      isError ? 0.28 : 0.38,
      0,
   );

   // Layer 2: Woody PBT switch-stem bottom-out thock (2-22ms)
   makeBurst(
      isSpace ? 0.032 : 0.022,
      0.32,
      "bandpass",
      (isSpace ? 420 : isError ? 320 : 680) * variance,
      2.4,
      isSpace ? 0.58 : 0.48,
      0.002,
   );

   // Layer 3: Desk / aluminum plate low-end thump (3-30ms)
   makeBurst(
      isSpace ? 0.04 : 0.026,
      0.38,
      "lowpass",
      (isSpace ? 150 : 210) * variance,
      0.8,
      isSpace ? 0.5 : 0.36,
      0.003,
   );
}

/**
 * Subtle airy camera-glide swoosh for 2D spatial stop transitions.
 */
export function playCameraSwoosh() {
   const audio = getAudio();
   if (!audio) return;
   const { ctx, out } = audio;

   const now = ctx.currentTime;
   const dur = 0.16;
   const bufSize = Math.floor(ctx.sampleRate * dur);
   const buffer = ctx.createBuffer(1, bufSize, ctx.sampleRate);
   const data = buffer.getChannelData(0);
   for (let i = 0; i < bufSize; i++) {
      const env = Math.sin((i / bufSize) * Math.PI);
      data[i] = (Math.random() * 2 - 1) * env;
   }
   const noise = ctx.createBufferSource();
   noise.buffer = buffer;

   const filter = ctx.createBiquadFilter();
   filter.type = "bandpass";
   filter.frequency.setValueAtTime(420, now);
   filter.frequency.exponentialRampToValueAtTime(1350, now + dur * 0.5);
   filter.frequency.exponentialRampToValueAtTime(520, now + dur);
   filter.Q.setValueAtTime(1.1, now);

   const gain = ctx.createGain();
   gain.gain.setValueAtTime(0.001, now);
   gain.gain.linearRampToValueAtTime(0.16, now + dur * 0.35);
   gain.gain.exponentialRampToValueAtTime(0.001, now + dur);

   noise.connect(filter);
   filter.connect(gain);
   gain.connect(out);
   noise.start(now);
}

/**
 * Crisp UI tick for accordions, copies, and modal triggers.
 */
export function playUiTick() {
   const audio = getAudio();
   if (!audio) return;
   const { ctx, out } = audio;
   const now = ctx.currentTime;
   const osc = ctx.createOscillator();
   const gain = ctx.createGain();
   osc.type = "sine";
   osc.frequency.setValueAtTime(680, now);
   osc.frequency.exponentialRampToValueAtTime(340, now + 0.018);
   gain.gain.setValueAtTime(0.15, now);
   gain.gain.exponentialRampToValueAtTime(0.001, now + 0.02);
   osc.connect(gain);
   gain.connect(out);
   osc.start(now);
   osc.stop(now + 0.022);
}

/**
 * Directional curtain roll-down / zip-up sound for the mobile hamburger menu.
 */
export function playMenuCurtain(opening: boolean) {
   const audio = getAudio();
   if (!audio) return;
   const { ctx, out } = audio;

   const now = ctx.currentTime;
   const dur = opening ? 0.19 : 0.14;
   const len = Math.floor(ctx.sampleRate * dur);
   const buf = ctx.createBuffer(1, len, ctx.sampleRate);
   const ch = buf.getChannelData(0);
   for (let i = 0; i < len; i++) {
      const env = Math.sin((i / len) * Math.PI);
      ch[i] = (Math.random() * 2 - 1) * env;
   }

   const src = ctx.createBufferSource();
   src.buffer = buf;

   const flt = ctx.createBiquadFilter();
   flt.type = "bandpass";
   if (opening) {
      flt.frequency.setValueAtTime(340, now);
      flt.frequency.exponentialRampToValueAtTime(1400, now + dur);
   } else {
      flt.frequency.setValueAtTime(1300, now);
      flt.frequency.exponentialRampToValueAtTime(320, now + dur);
   }
   flt.Q.setValueAtTime(1.2, now);

   const gain = ctx.createGain();
   gain.gain.setValueAtTime(0.001, now);
   gain.gain.linearRampToValueAtTime(0.18, now + dur * 0.35);
   gain.gain.exponentialRampToValueAtTime(0.001, now + dur);

   src.connect(flt);
   flt.connect(gain);
   gain.connect(out);
   src.start(now);
}
