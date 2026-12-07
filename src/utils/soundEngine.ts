import { getWorldOstTrack, type WorldOstTrack } from '../data/worldTracks';

export interface SoundProfile {
  baseFreq: number;
  chordRatio: [number, number, number];
  waveform: OscillatorType;
}

const PENTATONIC_RATIOS = [1, 1.125, 1.25, 1.5, 1.667, 2, 2.25];
const MUSIC_TARGET_VOLUME = 0.22; // Cozy background OST volume that never overpowers ASMR SFX

class ArchiveSoundEngine {
  private ctx: AudioContext | null = null;
  private noiseBuffer: AudioBuffer | null = null;
  private musicAudio: HTMLAudioElement | null = null;
  private musicFadeRaf = 0;
  private activeWorldSlug = 'wuthering-waves';
  private loadedTrackSlug = '';
  private trackRequestToken = 0;
  private userUnlocked = false;
  private tabHidden = false;
  private enabled = true;
  private lastClickAt = 0;
  private lastTickAt = 0;
  private lastScrollTickAt = 0;
  private popStep = 0;

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      void this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private ensureNoiseBuffer(ctx: AudioContext): AudioBuffer {
    if (this.noiseBuffer && this.noiseBuffer.sampleRate === ctx.sampleRate) {
      return this.noiseBuffer;
    }
    const len = Math.floor(ctx.sampleRate * 0.16);
    const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < len; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (ctx.sampleRate * 0.032));
    }
    this.noiseBuffer = buffer;
    return buffer;
  }

  private ensureMusicElement(): HTMLAudioElement | null {
    if (typeof window === 'undefined') return null;
    if (!this.musicAudio) {
      const audio = new Audio();
      audio.loop = true;
      audio.preload = 'none';
      audio.volume = 0;
      this.musicAudio = audio;
    }
    return this.musicAudio;
  }

  private fadeMusicVolume(targetVol: number, durationMs: number, onDone?: () => void): void {
    const audio = this.musicAudio;
    if (!audio) {
      onDone?.();
      return;
    }
    if (this.musicFadeRaf) {
      window.cancelAnimationFrame(this.musicFadeRaf);
      this.musicFadeRaf = 0;
    }
    const startVol = audio.volume;
    const clampedTarget = Math.max(0, Math.min(1, targetVol));
    if (durationMs <= 16 || Math.abs(startVol - clampedTarget) < 0.004) {
      audio.volume = clampedTarget;
      onDone?.();
      return;
    }
    const startTime = performance.now();
    const tick = (now: number) => {
      const t = Math.min(1, (now - startTime) / durationMs);
      audio.volume = Math.max(0, Math.min(1, startVol + (clampedTarget - startVol) * t));
      if (t < 1) {
        this.musicFadeRaf = window.requestAnimationFrame(tick);
      } else {
        this.musicFadeRaf = 0;
        onDone?.();
      }
    };
    this.musicFadeRaf = window.requestAnimationFrame(tick);
  }

  private syncMusicPlayback(): void {
    const audio = this.ensureMusicElement();
    if (!audio) return;

    const shouldPlay = this.enabled && this.userUnlocked && !this.tabHidden;
    if (!shouldPlay) {
      this.fadeMusicVolume(0, 260, () => {
        if (!this.enabled || this.tabHidden) {
          audio.pause();
        }
      });
      return;
    }

    const track = getWorldOstTrack(this.activeWorldSlug);
    const token = ++this.trackRequestToken;

    if (this.loadedTrackSlug === track.slug && audio.src) {
      if (audio.paused) {
        void audio
          .play()
          .then(() => {
            if (token === this.trackRequestToken && this.enabled && !this.tabHidden) {
              this.fadeMusicVolume(MUSIC_TARGET_VOLUME, 520);
            }
          })
          .catch(() => {});
      } else {
        this.fadeMusicVolume(MUSIC_TARGET_VOLUME, 380);
      }
      return;
    }

    const startNext = () => {
      if (token !== this.trackRequestToken) return;
      this.loadedTrackSlug = track.slug;
      audio.pause();
      audio.src = track.streamUrl;
      audio.currentTime = 0;
      audio.volume = 0;
      void audio
        .play()
        .then(() => {
          if (token === this.trackRequestToken && this.enabled && !this.tabHidden) {
            this.fadeMusicVolume(MUSIC_TARGET_VOLUME, 620);
          }
        })
        .catch(() => {});
    };

    if (!audio.paused && audio.volume > 0.02) {
      this.fadeMusicVolume(0, 220, startNext);
    } else {
      startNext();
    }
  }

  getActiveTrack(slug = this.activeWorldSlug): WorldOstTrack {
    return getWorldOstTrack(slug);
  }

  setAmbientWorld(slug: string): void {
    this.activeWorldSlug = slug;
    if (this.userUnlocked && this.enabled && !this.tabHidden) {
      this.syncMusicPlayback();
    }
  }

  setScrollMood(_progress: number): void {
    // Keep OST playback volume steady and comfortable across chapters
  }

  setTabHidden(hidden: boolean): void {
    this.tabHidden = hidden;
    this.syncMusicPlayback();
  }

  unlock(): void {
    this.userUnlocked = true;
    if (!this.enabled) return;
    this.ensureContext();
    this.syncMusicPlayback();
  }

  setEnabled(next: boolean): void {
    this.enabled = next;
    if (next) {
      this.ensureContext();
    }
    this.syncMusicPlayback();
  }

  isEnabled(): boolean {
    return this.enabled;
  }

  private playTone(
    freq: number,
    duration: number,
    type: OscillatorType,
    gainPeak: number,
    delay = 0
  ): void {
    if (!this.enabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(gainPeak, now + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  /**
   * Whisper-soft musical chapter chime when scrolling smoothly into a new page section
   */
  playScrollChapterCue(chapterIdx: number): void {
    if (!this.enabled || !this.userUnlocked) return;
    const nowMs = performance.now();
    if (nowMs - this.lastScrollTickAt < 900) return;
    this.lastScrollTickAt = nowMs;

    const ratio = PENTATONIC_RATIOS[chapterIdx % PENTATONIC_RATIOS.length];
    const freq = 329.63 * ratio;
    this.playTone(freq, 0.2, 'sine', 0.012, 0);
    this.playTone(freq * 1.5, 0.22, 'sine', 0.007, 0.04);
  }

  /**
   * Creamy tactile ASMR mechanical thock + delicate ceramic tap on click
   */
  playAsmrClick(accentPitch = 1): void {
    if (!this.enabled) return;
    const nowMs = performance.now();
    if (nowMs - this.lastClickAt < 35) return;
    this.lastClickAt = nowMs;

    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    const bodyOsc = ctx.createOscillator();
    const bodyGain = ctx.createGain();
    bodyOsc.type = 'triangle';
    bodyOsc.frequency.setValueAtTime(195 * accentPitch, now);
    bodyOsc.frequency.exponentialRampToValueAtTime(78 * accentPitch, now + 0.048);
    bodyGain.gain.setValueAtTime(0.0001, now);
    bodyGain.gain.exponentialRampToValueAtTime(0.085, now + 0.005);
    bodyGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.068);
    bodyOsc.connect(bodyGain);
    bodyGain.connect(ctx.destination);
    bodyOsc.start(now);
    bodyOsc.stop(now + 0.08);

    const noise = ctx.createBufferSource();
    noise.buffer = this.ensureNoiseBuffer(ctx);
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(2450 * accentPitch, now);
    filter.Q.setValueAtTime(2.6, now);
    const nGain = ctx.createGain();
    nGain.gain.setValueAtTime(0.0001, now);
    nGain.gain.exponentialRampToValueAtTime(0.05, now + 0.003);
    nGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.036);
    noise.connect(filter);
    filter.connect(nGain);
    nGain.connect(ctx.destination);
    noise.start(now);
    noise.stop(now + 0.045);

    this.playTone(1380 * accentPitch, 0.045, 'sine', 0.014, 0.004);
  }

  playAsmrPaintPop(boost = false): void {
    if (!this.enabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    const ratio = PENTATONIC_RATIOS[this.popStep % PENTATONIC_RATIOS.length];
    this.popStep += 1;
    const base = (boost ? 440 : 340) * ratio;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(base * 0.72, now);
    osc.frequency.exponentialRampToValueAtTime(base * 1.38, now + 0.065);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.072, now + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.13);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.14);

    this.playAsmrClick(0.95 + (this.popStep % 4) * 0.06);
  }

  playAsmrRollerTick(progress: number, turbo = false): void {
    if (!this.enabled) return;
    const nowMs = performance.now();
    if (nowMs - this.lastTickAt < (turbo ? 42 : 75)) return;
    this.lastTickAt = nowMs;

    const freq = 420 + progress * 3.8 + (turbo ? 160 : 0);
    this.playTone(freq, 0.035, 'triangle', turbo ? 0.024 : 0.015, 0);
  }

  playAsmrRaindrop(): void {
    if (!this.enabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const freq = 920 + Math.random() * 580;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);
    osc.frequency.exponentialRampToValueAtTime(freq * 1.42, now + 0.055);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.03, now + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.09);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.1);
  }

  playShutterTransition(profile: SoundProfile): void {
    if (!this.enabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    const noise = ctx.createBufferSource();
    noise.buffer = this.ensureNoiseBuffer(ctx);
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(600, now);
    filter.frequency.exponentialRampToValueAtTime(2100, now + 0.14);
    filter.Q.setValueAtTime(1.4, now);
    const nGain = ctx.createGain();
    nGain.gain.setValueAtTime(0.0001, now);
    nGain.gain.exponentialRampToValueAtTime(0.04, now + 0.045);
    nGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.16);
    noise.connect(filter);
    filter.connect(nGain);
    nGain.connect(ctx.destination);
    noise.start(now);
    noise.stop(now + 0.17);

    const [r1, r2, r3] = profile.chordRatio;
    this.playTone(profile.baseFreq * r1, 0.18, 'triangle', 0.04, 0.01);
    this.playTone(profile.baseFreq * r2, 0.22, 'sine', 0.032, 0.06);
    this.playTone(profile.baseFreq * r3, 0.26, 'sine', 0.026, 0.115);
  }

  playSwitch(profile: SoundProfile): void {
    this.playShutterTransition(profile);
  }

  playHover(baseFreq = 440): void {
    this.playTone(baseFreq * 1.45, 0.048, 'sine', 0.014, 0);
  }

  playFlip(baseFreq = 320): void {
    this.playAsmrClick(1.12);
    this.playTone(baseFreq, 0.09, 'triangle', 0.03, 0.015);
    this.playTone(baseFreq * 1.33, 0.13, 'sine', 0.024, 0.055);
  }

  playHop(baseFreq = 380): void {
    if (!this.enabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(baseFreq * 0.85, now);
    osc.frequency.exponentialRampToValueAtTime(baseFreq * 1.72, now + 0.11);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.05, now + 0.014);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.17);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.19);
  }
}

export const soundEngine = new ArchiveSoundEngine();
