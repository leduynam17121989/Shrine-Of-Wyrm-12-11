// Procedural Web Audio SFX & Multi-Track Relaxing East Asian Dark Fantasy Ambient Synthesizer
import type { AmbientTrackId, AppLanguage } from "./shrineTypes";

interface AmbientChordBar {
  padFreqs: [number, number, number];
  bassFreq: number;
  arpNotes: number[];
  fluteNotes: number[];
}

export interface AmbientTrackSpec {
  id: AmbientTrackId;
  name: Record<AppLanguage, string>;
  stepMs: number;
  filterCutoff: number;
  bars: AmbientChordBar[];
}

export const AMBIENT_TRACKS: AmbientTrackSpec[] = [
  {
    id: "rainy_temple",
    name: {
      vi: "1. Thiền Miếu Đêm Mưa",
      en: "1. Rainy Temple Zen",
      ja: "1. 雨夜の古寺",
    },
    stepMs: 460,
    filterCutoff: 1450,
    // Peaceful E-minor Japanese Yo/Pentatonic Progression (8 expressive bars)
    bars: [
      {
        padFreqs: [164.81, 246.94, 369.99],
        bassFreq: 82.41,
        arpNotes: [329.63, 392.0, 493.88, 587.33, 659.25, 493.88, 392.0, 369.99],
        fluteNotes: [659.25, 0, 587.33, 493.88],
      },
      {
        padFreqs: [130.81, 246.94, 329.63],
        bassFreq: 65.41,
        arpNotes: [261.63, 329.63, 392.0, 493.88, 587.33, 493.88, 392.0, 329.63],
        fluteNotes: [0, 587.33, 659.25, 0],
      },
      {
        padFreqs: [196.0, 293.66, 329.63],
        bassFreq: 98.0,
        arpNotes: [293.66, 392.0, 493.88, 659.25, 587.33, 493.88, 392.0, 293.66],
        fluteNotes: [783.99, 0, 659.25, 587.33],
      },
      {
        padFreqs: [146.83, 220.0, 329.63],
        bassFreq: 73.42,
        arpNotes: [293.66, 369.99, 440.0, 587.33, 440.0, 369.99, 329.63, 293.66],
        fluteNotes: [493.88, 0, 440.0, 0],
      },
      {
        padFreqs: [110.0, 220.0, 329.63],
        bassFreq: 110.0,
        arpNotes: [220.0, 329.63, 392.0, 493.88, 659.25, 493.88, 392.0, 329.63],
        fluteNotes: [659.25, 783.99, 880.0, 0],
      },
      {
        padFreqs: [130.81, 196.0, 293.66],
        bassFreq: 65.41,
        arpNotes: [261.63, 392.0, 493.88, 587.33, 523.25, 493.88, 392.0, 293.66],
        fluteNotes: [783.99, 659.25, 587.33, 493.88],
      },
      {
        padFreqs: [123.47, 185.0, 293.66],
        bassFreq: 61.74,
        arpNotes: [246.94, 369.99, 440.0, 587.33, 493.88, 440.0, 369.99, 293.66],
        fluteNotes: [587.33, 0, 493.88, 440.0],
      },
      {
        padFreqs: [164.81, 246.94, 392.0],
        bassFreq: 82.41,
        arpNotes: [329.63, 392.0, 493.88, 659.25, 783.99, 659.25, 493.88, 392.0],
        fluteNotes: [493.88, 587.33, 659.25, 0],
      },
    ],
  },
  {
    id: "bamboo_mist",
    name: {
      vi: "2. Trúc Lâm Sương Mù",
      en: "2. Misty Bamboo Grove",
      ja: "2. 霧深い竹林",
    },
    stepMs: 520,
    filterCutoff: 1220,
    // D Hirajoshi ancient meditation scale (D - E - F - A - Bb)
    bars: [
      {
        padFreqs: [146.83, 220.0, 293.66],
        bassFreq: 73.42,
        arpNotes: [293.66, 329.63, 349.23, 440.0, 466.16, 440.0, 349.23, 329.63],
        fluteNotes: [587.33, 0, 659.25, 698.46],
      },
      {
        padFreqs: [116.54, 174.61, 293.66],
        bassFreq: 58.27,
        arpNotes: [233.08, 293.66, 349.23, 440.0, 587.33, 440.0, 349.23, 293.66],
        fluteNotes: [880.0, 0, 698.46, 587.33],
      },
      {
        padFreqs: [164.81, 220.0, 349.23],
        bassFreq: 82.41,
        arpNotes: [329.63, 349.23, 440.0, 587.33, 659.25, 587.33, 440.0, 349.23],
        fluteNotes: [659.25, 587.33, 0, 440.0],
      },
      {
        padFreqs: [146.83, 220.0, 329.63],
        bassFreq: 73.42,
        arpNotes: [293.66, 440.0, 466.16, 587.33, 440.0, 349.23, 329.63, 293.66],
        fluteNotes: [440.0, 0, 587.33, 0],
      },
    ],
  },
  {
    id: "bloodmoon_pagoda",
    name: {
      vi: "3. Huyết Nguyệt Cổ Tự",
      en: "3. Bloodmoon Pagoda",
      ja: "3. 紅月の古塔",
    },
    stepMs: 490,
    filterCutoff: 1320,
    // Atmospheric A Miyako-Bushi nocturnal dark fantasy scale (A - Bb - D - E - F)
    bars: [
      {
        padFreqs: [110.0, 164.81, 233.08],
        bassFreq: 55.0,
        arpNotes: [220.0, 233.08, 293.66, 329.63, 440.0, 349.23, 329.63, 233.08],
        fluteNotes: [440.0, 466.16, 0, 659.25],
      },
      {
        padFreqs: [146.83, 220.0, 293.66],
        bassFreq: 73.42,
        arpNotes: [293.66, 329.63, 349.23, 440.0, 587.33, 466.16, 440.0, 329.63],
        fluteNotes: [698.46, 0, 659.25, 587.33],
      },
      {
        padFreqs: [116.54, 174.61, 261.63],
        bassFreq: 58.27,
        arpNotes: [233.08, 293.66, 349.23, 466.16, 440.0, 349.23, 293.66, 233.08],
        fluteNotes: [587.33, 466.16, 440.0, 0],
      },
      {
        padFreqs: [164.81, 220.0, 329.63],
        bassFreq: 82.41,
        arpNotes: [329.63, 349.23, 440.0, 466.16, 659.25, 440.0, 349.23, 329.63],
        fluteNotes: [440.0, 0, 329.63, 0],
      },
    ],
  },
  {
    id: "dragon_abyss",
    name: {
      vi: "4. Long Đàm Tĩnh Lặng",
      en: "4. Still Dragon Abyss",
      ja: "4. 静寂の龍淵",
    },
    stepMs: 560,
    filterCutoff: 1150,
    // Deep F#m Insen meditative bell-garden scale (F# - G - B - C# - E)
    bars: [
      {
        padFreqs: [185.0, 246.94, 277.18],
        bassFreq: 92.5,
        arpNotes: [369.99, 392.0, 493.88, 554.37, 659.25, 554.37, 493.88, 392.0],
        fluteNotes: [739.99, 0, 659.25, 554.37],
      },
      {
        padFreqs: [123.47, 196.0, 277.18],
        bassFreq: 61.74,
        arpNotes: [246.94, 329.63, 392.0, 493.88, 554.37, 493.88, 392.0, 329.63],
        fluteNotes: [0, 554.37, 493.88, 0],
      },
      {
        padFreqs: [164.81, 246.94, 329.63],
        bassFreq: 82.41,
        arpNotes: [329.63, 392.0, 493.88, 659.25, 554.37, 493.88, 392.0, 369.99],
        fluteNotes: [659.25, 0, 493.88, 392.0],
      },
      {
        padFreqs: [138.59, 185.0, 277.18],
        bassFreq: 69.3,
        arpNotes: [277.18, 369.99, 493.88, 554.37, 493.88, 392.0, 369.99, 329.63],
        fluteNotes: [554.37, 493.88, 369.99, 0],
      },
    ],
  },
];

export class ShrineAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private ambientGain: GainNode | null = null;
  private ambientDelayIn: GainNode | null = null;
  private ambientTimer: number | null = null;
  private ambientSubStep = 0;
  private ambientEnabled = true;
  private ambientVolume = 0.52;
  private ambientTrackId: AmbientTrackId = "rainy_temple";
  private volume = 0.75;
  private muted = false;
  private paused = false;

  public setVolume(vol: number, muted: boolean): void {
    this.volume = Math.max(0, Math.min(1, vol));
    this.muted = muted;
    this.syncGain();
  }

  public setAmbientMusic(
    enabled: boolean,
    volume = 0.52,
    trackId: AmbientTrackId = this.ambientTrackId
  ): void {
    const trackChanged = trackId !== this.ambientTrackId;
    this.ambientEnabled = enabled;
    this.ambientVolume = Math.max(0, Math.min(1, volume));
    this.ambientTrackId = trackId;
    this.syncGain();

    if (trackChanged && this.ambientTimer) {
      this.stopAmbientLoop();
      this.ambientSubStep = 0;
    }

    if (enabled && !this.muted && !this.ambientTimer && typeof window !== "undefined") {
      this.startAmbientLoop();
    } else if ((!enabled || this.muted) && this.ambientTimer) {
      this.stopAmbientLoop();
    }
  }

  public setPaused(paused: boolean): void {
    this.paused = paused;
    this.syncGain();
  }

  private ensureContext(): AudioContext | null {
    if (typeof window === "undefined") return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext })
          .webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.connect(this.ctx.destination);

      this.ambientGain = this.ctx.createGain();
      this.ambientGain.connect(this.ctx.destination);

      // Warm Stereo Temple Hall Echo Bus for Ambient Music
      this.ambientDelayIn = this.ctx.createGain();
      const delayL = this.ctx.createDelay(1.0);
      const delayR = this.ctx.createDelay(1.0);
      delayL.delayTime.value = 0.36;
      delayR.delayTime.value = 0.54;
      const fbL = this.ctx.createGain();
      const fbR = this.ctx.createGain();
      fbL.gain.value = 0.34;
      fbR.gain.value = 0.32;
      const wetFilter = this.ctx.createBiquadFilter();
      wetFilter.type = "lowpass";
      wetFilter.frequency.value = 1400;
      const wetOut = this.ctx.createGain();
      wetOut.gain.value = 0.42;

      this.ambientDelayIn.connect(delayL);
      this.ambientDelayIn.connect(delayR);
      delayL.connect(fbL);
      fbL.connect(delayR);
      delayR.connect(fbR);
      fbR.connect(delayL);

      delayL.connect(wetFilter);
      delayR.connect(wetFilter);
      wetFilter.connect(wetOut);
      wetOut.connect(this.ambientGain);

      this.syncGain();
    }
    if (this.ctx.state === "suspended") {
      this.ctx.resume().catch(() => {});
    }
    if (this.ambientEnabled && !this.muted && !this.ambientTimer) {
      this.startAmbientLoop();
    }
    return this.ctx;
  }

  private syncGain(): void {
    if (!this.ctx) return;
    if (this.masterGain) {
      const effective = this.muted || this.paused ? 0 : this.volume;
      this.masterGain.gain.setTargetAtTime(effective, this.ctx.currentTime, 0.04);
    }
    if (this.ambientGain) {
      const ambEffective =
        this.muted || !this.ambientEnabled
          ? 0
          : this.volume * this.ambientVolume * (this.paused ? 0.5 : 1.0);
      this.ambientGain.gain.setTargetAtTime(ambEffective, this.ctx.currentTime, 0.16);
    }
  }

  private playPadChord(ctx: AudioContext, bar: AmbientChordBar, now: number): void {
    if (!this.ambientGain) return;
    const bass = ctx.createOscillator();
    const bassGain = ctx.createGain();
    bass.type = "sine";
    bass.frequency.setValueAtTime(bar.bassFreq, now);
    bassGain.gain.setValueAtTime(0.001, now);
    bassGain.gain.linearRampToValueAtTime(0.075, now + 0.55);
    bassGain.gain.exponentialRampToValueAtTime(0.001, now + 3.9);
    bass.connect(bassGain);
    bassGain.connect(this.ambientGain);
    bass.start(now);
    bass.stop(now + 4.0);

    bar.padFreqs.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const padFilter = ctx.createBiquadFilter();
      const padGain = ctx.createGain();
      osc.type = idx === 0 ? "triangle" : "sine";
      osc.frequency.setValueAtTime(freq, now);
      osc.detune.setValueAtTime(idx === 1 ? -4 : idx === 2 ? 5 : 0, now);

      padFilter.type = "lowpass";
      padFilter.frequency.setValueAtTime(760, now);

      padGain.gain.setValueAtTime(0.001, now);
      padGain.gain.linearRampToValueAtTime(0.036, now + 0.9);
      padGain.gain.exponentialRampToValueAtTime(0.001, now + 4.2);

      osc.connect(padFilter);
      padFilter.connect(padGain);
      padGain.connect(this.ambientGain!);
      osc.start(now);
      osc.stop(now + 4.3);
    });
  }

  private playKotoPluck(
    ctx: AudioContext,
    freq: number,
    now: number,
    accent: number,
    cutoff: number
  ): void {
    if (!this.ambientGain) return;
    const filter = ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.setValueAtTime(cutoff + 300, now);
    filter.frequency.exponentialRampToValueAtTime(480, now + 1.15);

    const osc1 = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const gain = ctx.createGain();

    osc1.type = "triangle";
    osc1.frequency.setValueAtTime(freq, now);
    osc2.type = "sine";
    osc2.frequency.setValueAtTime(freq * 2, now);

    const mix2 = ctx.createGain();
    mix2.gain.value = 0.25;

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.075 * accent, now + 0.024);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 1.85);

    osc1.connect(filter);
    osc2.connect(mix2);
    mix2.connect(filter);
    filter.connect(gain);
    gain.connect(this.ambientGain);
    if (this.ambientDelayIn) {
      gain.connect(this.ambientDelayIn);
    }

    osc1.start(now);
    osc2.start(now);
    osc1.stop(now + 1.9);
    osc2.stop(now + 1.9);
  }

  private playShakuhachiFlute(ctx: AudioContext, freq: number, now: number): void {
    if (!this.ambientGain || freq <= 0) return;
    const osc = ctx.createOscillator();
    const vibrato = ctx.createOscillator();
    const vibGain = ctx.createGain();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();

    osc.type = "sine";
    osc.frequency.setValueAtTime(freq * 0.97, now);
    osc.frequency.exponentialRampToValueAtTime(freq, now + 0.14);

    vibrato.type = "sine";
    vibrato.frequency.value = 4.6;
    vibGain.gain.value = 3.2;
    vibrato.connect(vibGain);
    vibGain.connect(osc.frequency);

    filter.type = "lowpass";
    filter.frequency.setValueAtTime(1600, now);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.044, now + 0.22);
    gain.gain.setValueAtTime(0.042, now + 0.65);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 1.45);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.ambientGain);
    if (this.ambientDelayIn) {
      gain.connect(this.ambientDelayIn);
    }

    osc.start(now);
    vibrato.start(now);
    osc.stop(now + 1.5);
    vibrato.stop(now + 1.5);
  }

  private startAmbientLoop(): void {
    if (typeof window === "undefined" || this.ambientTimer !== null) return;
    const track =
      AMBIENT_TRACKS.find((tr) => tr.id === this.ambientTrackId) ??
      AMBIENT_TRACKS[0];
    const stepMs = track.stepMs;

    const playStep = () => {
      if (!this.ambientEnabled || this.muted) return;
      const ctx = this.ctx;
      if (!ctx || !this.ambientGain || ctx.state !== "running") return;

      const curTrack =
        AMBIENT_TRACKS.find((tr) => tr.id === this.ambientTrackId) ??
        AMBIENT_TRACKS[0];
      const totalStepsPerLoop = curTrack.bars.length * 8;
      const stepInLoop = this.ambientSubStep % totalStepsPerLoop;
      const barIdx = Math.floor(stepInLoop / 8);
      const beatInBar = stepInLoop % 8;
      const bar = curTrack.bars[barIdx];
      const now = ctx.currentTime;

      if (beatInBar === 0) {
        this.playPadChord(ctx, bar, now);
      }

      const arpFreq = bar.arpNotes[beatInBar];
      const shouldPluck =
        beatInBar === 0 ||
        beatInBar === 2 ||
        beatInBar === 3 ||
        beatInBar === 5 ||
        beatInBar === 6 ||
        (barIdx % 2 === 1 && beatInBar === 7);
      if (shouldPluck && arpFreq) {
        const accent = beatInBar === 0 ? 1.0 : beatInBar === 3 ? 0.85 : 0.7;
        this.playKotoPluck(ctx, arpFreq, now, accent, curTrack.filterCutoff);
      }

      if (beatInBar % 2 === 0) {
        const fluteNote = bar.fluteNotes[beatInBar / 2] ?? 0;
        if (fluteNote > 0) {
          this.playShakuhachiFlute(ctx, fluteNote, now + 0.04);
        }
      }

      if (beatInBar === 6 && barIdx % 2 === 1) {
        const chime = ctx.createOscillator();
        const chimeGain = ctx.createGain();
        chime.type = "sine";
        chime.frequency.setValueAtTime(bar.padFreqs[2] * 4, now + 0.12);
        chimeGain.gain.setValueAtTime(0.001, now + 0.12);
        chimeGain.gain.linearRampToValueAtTime(0.022, now + 0.16);
        chimeGain.gain.exponentialRampToValueAtTime(0.001, now + 1.9);
        chime.connect(chimeGain);
        chimeGain.connect(this.ambientGain);
        if (this.ambientDelayIn) chimeGain.connect(this.ambientDelayIn);
        chime.start(now + 0.12);
        chime.stop(now + 1.95);
      }

      this.ambientSubStep = (this.ambientSubStep + 1) % totalStepsPerLoop;
    };

    this.ambientTimer = window.setInterval(playStep, stepMs);
  }

  private stopAmbientLoop(): void {
    if (this.ambientTimer !== null && typeof window !== "undefined") {
      window.clearInterval(this.ambientTimer);
      this.ambientTimer = null;
    }
  }

  public unlock(): void {
    this.ensureContext();
  }

  public playFootstep(sprinting: boolean): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain || this.muted || this.paused) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const pitchJitter = 0.92 + Math.random() * 0.16;
    osc.type = "triangle";
    osc.frequency.setValueAtTime((sprinting ? 145 : 105) * pitchJitter, now);
    osc.frequency.exponentialRampToValueAtTime(42, now + 0.07);
    gain.gain.setValueAtTime(sprinting ? 0.14 : 0.075, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);
    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.09);
  }

  public playSealChime(crimsonReady: boolean): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain || this.muted) return;
    const now = ctx.currentTime;
    const notes = crimsonReady ? [523.25, 659.25, 783.99, 1046.5] : [587.33, 880];
    notes.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, now + i * 0.07);
      gain.gain.setValueAtTime(0.18, now + i * 0.07);
      gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.07 + 0.42);
      osc.connect(gain);
      gain.connect(this.masterGain!);
      osc.start(now + i * 0.07);
      osc.stop(now + i * 0.07 + 0.45);
    });
  }

  public playPickup(kind: "egg" | "oil" | "talisman"): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain || this.muted) return;
    const now = ctx.currentTime;
    const freqs =
      kind === "egg"
        ? [440, 554.37, 659.25, 880]
        : kind === "talisman"
          ? [392, 587.33]
          : [480, 620];
    freqs.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = kind === "egg" ? "triangle" : "sine";
      osc.frequency.setValueAtTime(freq, now + idx * 0.06);
      gain.gain.setValueAtTime(0.16, now + idx * 0.06);
      gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.06 + 0.28);
      osc.connect(gain);
      gain.connect(this.masterGain!);
      osc.start(now + idx * 0.06);
      osc.stop(now + idx * 0.06 + 0.3);
    });
  }

  public playStalkerAlert(): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain || this.muted) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sawtooth";
    osc.frequency.setValueAtTime(160, now);
    osc.frequency.exponentialRampToValueAtTime(72, now + 0.35);
    gain.gain.setValueAtTime(0.22, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.38);
    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.4);
  }

  public playDamageHit(blocked: boolean): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain || this.muted) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = blocked ? "triangle" : "square";
    osc.frequency.setValueAtTime(blocked ? 680 : 120, now);
    osc.frequency.exponentialRampToValueAtTime(blocked ? 240 : 38, now + 0.26);
    gain.gain.setValueAtTime(0.28, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.28);
    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.3);
  }

  public playDragonBurst(): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain || this.muted) return;
    const now = ctx.currentTime;
    const sub = ctx.createOscillator();
    const shimmer = ctx.createOscillator();
    const gain = ctx.createGain();
    sub.type = "sawtooth";
    sub.frequency.setValueAtTime(180, now);
    sub.frequency.exponentialRampToValueAtTime(52, now + 0.5);
    shimmer.type = "triangle";
    shimmer.frequency.setValueAtTime(520, now);
    shimmer.frequency.exponentialRampToValueAtTime(980, now + 0.25);
    gain.gain.setValueAtTime(0.32, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.52);
    sub.connect(gain);
    shimmer.connect(gain);
    gain.connect(this.masterGain);
    sub.start(now);
    shimmer.start(now);
    sub.stop(now + 0.54);
    shimmer.stop(now + 0.54);
  }

  public playBossSlash(isDragon: boolean): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain || this.muted) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = isDragon ? "triangle" : "sawtooth";
    osc.frequency.setValueAtTime(isDragon ? 340 : 190, now);
    osc.frequency.exponentialRampToValueAtTime(isDragon ? 150 : 65, now + 0.16);
    gain.gain.setValueAtTime(0.15, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.19);
  }

  public playDashWhoosh(): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain || this.muted) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(520, now);
    osc.frequency.exponentialRampToValueAtTime(140, now + 0.18);
    gain.gain.setValueAtTime(0.2, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.21);
  }

  public playTwinUltimateRoar(): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain || this.muted) return;
    const now = ctx.currentTime;
    const freqs = [110, 220, 440, 659.25, 880];
    freqs.forEach((f, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = idx < 2 ? "sawtooth" : "triangle";
      osc.frequency.setValueAtTime(f, now + idx * 0.03);
      osc.frequency.exponentialRampToValueAtTime(idx < 2 ? f * 0.65 : f * 1.18, now + 0.65);
      gain.gain.setValueAtTime(idx < 2 ? 0.18 : 0.14, now + idx * 0.03);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.68);
      osc.connect(gain);
      gain.connect(this.masterGain!);
      osc.start(now + idx * 0.03);
      osc.stop(now + 0.7);
    });
  }

  public playParryClang(): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain || this.muted) return;
    const now = ctx.currentTime;
    [920, 1380].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, now);
      osc.frequency.exponentialRampToValueAtTime(freq * 1.12, now + 0.22);
      gain.gain.setValueAtTime(i === 0 ? 0.24 : 0.16, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.26);
      osc.connect(gain);
      gain.connect(this.masterGain!);
      osc.start(now);
      osc.stop(now + 0.28);
    });
  }

  public playHeartbeatPulse(): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain || this.muted || this.paused) return;
    const now = ctx.currentTime;
    [0, 0.18].forEach((offset, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(i === 0 ? 58 : 48, now + offset);
      osc.frequency.exponentialRampToValueAtTime(28, now + offset + 0.12);
      gain.gain.setValueAtTime(0.16, now + offset);
      gain.gain.exponentialRampToValueAtTime(0.001, now + offset + 0.14);
      osc.connect(gain);
      gain.connect(this.masterGain!);
      osc.start(now + offset);
      osc.stop(now + offset + 0.15);
    });
  }

  public playFrostNova(): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain || this.muted) return;
    const now = ctx.currentTime;
    [880, 1174.66, 1567.98].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, now + i * 0.04);
      osc.frequency.exponentialRampToValueAtTime(freq * 0.55, now + 0.42);
      gain.gain.setValueAtTime(0.18, now + i * 0.04);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.44);
      osc.connect(gain);
      gain.connect(this.masterGain!);
      osc.start(now + i * 0.04);
      osc.stop(now + 0.46);
    });
  }

  public playSpiritFlare(): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain || this.muted) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const shimmer = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(260, now);
    osc.frequency.exponentialRampToValueAtTime(920, now + 0.28);
    shimmer.type = "sine";
    shimmer.frequency.setValueAtTime(660, now);
    shimmer.frequency.exponentialRampToValueAtTime(1320, now + 0.28);
    gain.gain.setValueAtTime(0.22, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.34);
    osc.connect(gain);
    shimmer.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    shimmer.start(now);
    osc.stop(now + 0.36);
    shimmer.stop(now + 0.36);
  }

  public playHealChime(): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain || this.muted) return;
    const now = ctx.currentTime;
    [523.25, 659.25, 783.99, 1046.5].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, now + i * 0.05);
      gain.gain.setValueAtTime(0.16, now + i * 0.05);
      gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.05 + 0.36);
      osc.connect(gain);
      gain.connect(this.masterGain!);
      osc.start(now + i * 0.05);
      osc.stop(now + i * 0.05 + 0.38);
    });
  }

  public playWallShatter(): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain || this.muted) return;
    const now = ctx.currentTime;
    [130, 82, 54].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = i === 0 ? "sawtooth" : "triangle";
      osc.frequency.setValueAtTime(freq, now + i * 0.03);
      osc.frequency.exponentialRampToValueAtTime(28, now + 0.32);
      gain.gain.setValueAtTime(0.24, now + i * 0.03);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.34);
      osc.connect(gain);
      gain.connect(this.masterGain!);
      osc.start(now + i * 0.03);
      osc.stop(now + 0.36);
    });
  }

  public playWarpChime(): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain || this.muted) return;
    const now = ctx.currentTime;
    [392, 587.33, 880, 1174.66].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, now + i * 0.04);
      osc.frequency.exponentialRampToValueAtTime(freq * 1.18, now + i * 0.04 + 0.22);
      gain.gain.setValueAtTime(0.16, now + i * 0.04);
      gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.04 + 0.25);
      osc.connect(gain);
      gain.connect(this.masterGain!);
      osc.start(now + i * 0.04);
      osc.stop(now + i * 0.04 + 0.27);
    });
  }

  public dispose(): void {
    this.stopAmbientLoop();
    if (this.ctx) {
      this.ctx.close().catch(() => {});
      this.ctx = null;
      this.masterGain = null;
      this.ambientGain = null;
      this.ambientDelayIn = null;
    }
  }
}

export class ShrineComicNarrator {
  public speak(_text: string, _lang: "vi" | "en" | "ja", _enabled: boolean): void {
    // Silent reading mode requested by user — keep narrator muted so players read comfortably with music
  }

  public stop(): void {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    try {
      window.speechSynthesis.cancel();
    } catch {
      // Ignore
    }
  }
}
