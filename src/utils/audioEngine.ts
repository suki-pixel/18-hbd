import type { SongConfig } from '../types';

export interface YouTubePlayerInstance {
  loadVideoById: (videoId: string) => void;
  cueVideoById: (videoId: string) => void;
  playVideo: () => void;
  pauseVideo: () => void;
  stopVideo: () => void;
  setVolume: (volume: number) => void;
  mute: () => void;
  unMute: () => void;
  getPlayerState: () => number;
  destroy: () => void;
}

export function extractYouTubeId(input: string): string | null {
  const trimmed = input.trim();
  if (!trimmed) return null;
  if (/^[a-zA-Z0-9_-]{11}$/.test(trimmed)) return trimmed;
  try {
    const url = new URL(trimmed);
    if (url.hostname.includes('youtu.be')) {
      const id = url.pathname.replace(/^\//, '').split('/')[0];
      return id || null;
    }
    const v = url.searchParams.get('v');
    if (v) return v;
    const parts = url.pathname.split('/');
    const embedIdx = parts.findIndex((p) => p === 'embed' || p === 'shorts');
    if (embedIdx !== -1 && parts[embedIdx + 1]) return parts[embedIdx + 1];
  } catch {
    // Fallback regex
    const match = trimmed.match(/(?:v=|youtu\.be\/|embed\/)([a-zA-Z0-9_-]{11})/);
    if (match?.[1]) return match[1];
  }
  return null;
}

const NOTE_FREQ: Record<string, number> = {
  C4: 261.63,
  D4: 293.66,
  E4: 329.63,
  F4: 349.23,
  G4: 392.0,
  A4: 440.0,
  B4: 493.88,
  C5: 523.25,
  D5: 587.33,
  E5: 659.25,
  F5: 698.46,
  G5: 783.99,
  A5: 880.0,
  B5: 987.77,
  C6: 1046.5,
};

const SONG_MELODIES: Record<SongConfig['id'], Array<{ note: string; bass?: string; beats: number }>> = {
  'song-1': [
    { note: 'E5', bass: 'C4', beats: 1 },
    { note: 'G5', beats: 1 },
    { note: 'C6', beats: 1.5 },
    { note: 'B5', beats: 0.5 },
    { note: 'A5', bass: 'F4', beats: 1 },
    { note: 'G5', beats: 1 },
    { note: 'E5', bass: 'G4', beats: 2 },
    { note: 'F5', bass: 'D4', beats: 1 },
    { note: 'A5', beats: 1 },
    { note: 'G5', bass: 'G4', beats: 1.5 },
    { note: 'E5', beats: 0.5 },
    { note: 'D5', bass: 'G4', beats: 2 },
    { note: 'C5', bass: 'C4', beats: 2 },
  ],
  'song-2': [
    { note: 'G4', bass: 'C4', beats: 1 },
    { note: 'C5', beats: 1 },
    { note: 'E5', beats: 1.5 },
    { note: 'D5', beats: 0.5 },
    { note: 'C5', bass: 'A4', beats: 1.5 },
    { note: 'B4', beats: 0.5 },
    { note: 'A4', bass: 'F4', beats: 2 },
    { note: 'G4', bass: 'E4', beats: 1 },
    { note: 'F4', beats: 1 },
    { note: 'E4', bass: 'C4', beats: 1 },
    { note: 'G4', beats: 1 },
    { note: 'C5', bass: 'G4', beats: 2 },
    { note: 'D5', bass: 'G4', beats: 2 },
  ],
  'song-3': [
    { note: 'E5', bass: 'C4', beats: 1 },
    { note: 'D5', beats: 1 },
    { note: 'C5', beats: 1 },
    { note: 'G4', beats: 1 },
    { note: 'A4', bass: 'F4', beats: 1 },
    { note: 'C5', beats: 1 },
    { note: 'D5', bass: 'G4', beats: 2 },
    { note: 'E5', bass: 'E4', beats: 1 },
    { note: 'G5', beats: 1 },
    { note: 'F5', bass: 'F4', beats: 1 },
    { note: 'E5', beats: 1 },
    { note: 'D5', bass: 'G4', beats: 1.5 },
    { note: 'C5', bass: 'C4', beats: 2.5 },
  ],
};

export type PlaybackSource = 'none' | 'youtube' | 'custom' | 'synth';

class FairytaleAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private htmlAudio: HTMLAudioElement | null = null;
  private ytPlayer: YouTubePlayerInstance | null = null;
  private ytReady = false;
  private pendingYtVideoId: string | null = null;
  private ytFallbackTimer: number | null = null;
  private synthTimer: number | null = null;
  private currentSong: SongConfig | null = null;
  private sourceMode: PlaybackSource = 'none';
  private stepIndex = 0;
  private volume = 0.72;
  private isMuted = false;
  private isPlaying = false;
  private showYtHelper = false;
  private listeners = new Set<() => void>();

  private notify() {
    this.listeners.forEach((fn) => fn());
  }

  public subscribe(fn: () => void): () => void {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  public attachYouTubePlayer(player: YouTubePlayerInstance) {
    this.ytPlayer = player;
    this.ytReady = true;
    player.setVolume(Math.round(this.volume * 100));
    if (this.isMuted) player.mute();
    else player.unMute();

    if (this.pendingYtVideoId && this.isPlaying) {
      const vid = this.pendingYtVideoId;
      this.pendingYtVideoId = null;
      player.loadVideoById(vid);
      player.playVideo();
    }
    this.notify();
  }

  public handleYouTubeStateChange(state: number) {
    // 1 = PLAYING, 2 = PAUSED, 0 = ENDED, 3 = BUFFERING
    if (this.sourceMode !== 'youtube') return;

    if (state === 1) {
      if (this.ytFallbackTimer !== null) {
        window.clearTimeout(this.ytFallbackTimer);
        this.ytFallbackTimer = null;
      }
      this.isPlaying = true;
      this.showYtHelper = false;
      this.notify();
    } else if (state === 0 && this.currentSong?.youtubeId) {
      // Loop track smoothly when ended
      this.ytPlayer?.loadVideoById(this.currentSong.youtubeId);
      this.ytPlayer?.playVideo();
    } else if (state === 2) {
      this.isPlaying = false;
      this.notify();
    }
  }

  public handleYouTubeError() {
    if (this.sourceMode !== 'youtube' || !this.currentSong) return;
    // If YouTube embed fails or is blocked, gracefully fall back to built-in music box
    if (this.ytFallbackTimer !== null) {
      window.clearTimeout(this.ytFallbackTimer);
      this.ytFallbackTimer = null;
    }
    this.showYtHelper = true;
    this.sourceMode = 'synth';
    if (this.isPlaying) {
      this.startSynthLoop(this.currentSong);
    }
    this.notify();
  }

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.isMuted ? 0 : this.volume * 0.7;
      this.masterGain.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  private playTone(freq: number, durationSec: number, gainPeak = 0.18, type: OscillatorType = 'sine') {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain || this.isMuted) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const overtone = ctx.createOscillator();
    const env = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);

    overtone.type = 'triangle';
    overtone.frequency.setValueAtTime(freq * 2, now);

    const overtoneGain = ctx.createGain();
    overtoneGain.gain.setValueAtTime(0.18, now);

    env.gain.setValueAtTime(0.0001, now);
    env.gain.exponentialRampToValueAtTime(gainPeak, now + 0.025);
    env.gain.exponentialRampToValueAtTime(0.0001, now + durationSec);

    osc.connect(env);
    overtone.connect(overtoneGain);
    overtoneGain.connect(env);
    env.connect(this.masterGain);

    osc.start(now);
    overtone.start(now);
    osc.stop(now + durationSec + 0.05);
    overtone.stop(now + durationSec + 0.05);
  }

  public startSong(song: SongConfig) {
    this.stopMusic(false);
    this.currentSong = song;
    this.isPlaying = true;
    this.showYtHelper = false;
    this.ensureContext();

    if (song.customAudioDataUrl) {
      this.sourceMode = 'custom';
      const audio = new Audio(song.customAudioDataUrl);
      audio.loop = true;
      audio.volume = this.isMuted ? 0 : this.volume;
      this.htmlAudio = audio;
      void audio.play().catch(() => {
        this.sourceMode = 'synth';
        this.startSynthLoop(song);
      });
      this.notify();
      return;
    }

    if (song.youtubeId) {
      this.sourceMode = 'youtube';
      if (this.ytPlayer && this.ytReady) {
        this.ytPlayer.setVolume(Math.round(this.volume * 100));
        if (this.isMuted) this.ytPlayer.mute();
        else this.ytPlayer.unMute();
        this.ytPlayer.loadVideoById(song.youtubeId);
        this.ytPlayer.playVideo();
      } else {
        this.pendingYtVideoId = song.youtubeId;
      }

      // If mobile Safari holds autoplay inside iframe, surface the compact YouTube tap helper after 2.2s
      this.ytFallbackTimer = window.setTimeout(() => {
        if (this.sourceMode === 'youtube' && this.ytPlayer) {
          const state = this.ytPlayer.getPlayerState?.();
          if (state !== 1 && state !== 3) {
            this.showYtHelper = true;
            this.notify();
          }
        }
      }, 2200);

      this.notify();
      return;
    }

    this.sourceMode = 'synth';
    this.startSynthLoop(song);
    this.notify();
  }

  private startSynthLoop(song: SongConfig) {
    const melody = SONG_MELODIES[song.id];
    const beatMs = (60 / song.tempoBpm) * 1000;
    this.stepIndex = 0;

    const scheduleNext = () => {
      if (!this.isPlaying || this.sourceMode !== 'synth' || this.currentSong?.id !== song.id) return;
      const item = melody[this.stepIndex % melody.length];
      const noteFreq = NOTE_FREQ[item.note] ?? 523.25;
      const dur = (item.beats * beatMs) / 1000;

      this.playTone(noteFreq, Math.max(0.5, dur * 1.15), 0.14, 'sine');
      if (item.bass && NOTE_FREQ[item.bass]) {
        this.playTone(NOTE_FREQ[item.bass], Math.max(0.8, dur * 1.4), 0.08, 'triangle');
      }

      this.stepIndex += 1;
      this.synthTimer = window.setTimeout(scheduleNext, item.beats * beatMs);
    };

    scheduleNext();
  }

  public pauseMusic() {
    if (!this.isPlaying) return;
    this.isPlaying = false;
    if (this.synthTimer !== null) {
      window.clearTimeout(this.synthTimer);
      this.synthTimer = null;
    }
    if (this.htmlAudio) {
      this.htmlAudio.pause();
    }
    if (this.sourceMode === 'youtube' && this.ytPlayer) {
      this.ytPlayer.pauseVideo();
    }
    this.notify();
  }

  public resumeMusic() {
    if (this.isPlaying || !this.currentSong) return;
    this.isPlaying = true;
    this.ensureContext();
    if (this.sourceMode === 'custom' && this.htmlAudio) {
      void this.htmlAudio.play().catch(() => {});
    } else if (this.sourceMode === 'youtube' && this.ytPlayer) {
      this.ytPlayer.playVideo();
    } else {
      this.sourceMode = 'synth';
      this.startSynthLoop(this.currentSong);
    }
    this.notify();
  }

  public togglePlayPause(): boolean {
    if (this.isPlaying) {
      this.pauseMusic();
    } else {
      this.resumeMusic();
    }
    return this.isPlaying;
  }

  public stopMusic(notifyListeners = true) {
    this.isPlaying = false;
    if (this.ytFallbackTimer !== null) {
      window.clearTimeout(this.ytFallbackTimer);
      this.ytFallbackTimer = null;
    }
    if (this.synthTimer !== null) {
      window.clearTimeout(this.synthTimer);
      this.synthTimer = null;
    }
    if (this.htmlAudio) {
      this.htmlAudio.pause();
      this.htmlAudio.src = '';
      this.htmlAudio = null;
    }
    if (this.ytPlayer && this.sourceMode === 'youtube') {
      try {
        this.ytPlayer.pauseVideo();
      } catch {
        // Ignore if not ready
      }
    }
    if (notifyListeners) this.notify();
  }

  public setVolume(val: number) {
    this.volume = Math.max(0, Math.min(1, val));
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(
        this.isMuted ? 0 : this.volume * 0.7,
        this.ctx.currentTime,
        0.05
      );
    }
    if (this.htmlAudio) {
      this.htmlAudio.volume = this.isMuted ? 0 : this.volume;
    }
    if (this.ytPlayer) {
      try {
        this.ytPlayer.setVolume(Math.round(this.volume * 100));
      } catch {
        // Ignore
      }
    }
    this.notify();
  }

  public getVolume(): number {
    return this.volume;
  }

  public toggleMute(): boolean {
    this.isMuted = !this.isMuted;
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(
        this.isMuted ? 0 : this.volume * 0.7,
        this.ctx.currentTime,
        0.05
      );
    }
    if (this.htmlAudio) {
      this.htmlAudio.volume = this.isMuted ? 0 : this.volume;
    }
    if (this.ytPlayer) {
      try {
        if (this.isMuted) this.ytPlayer.mute();
        else this.ytPlayer.unMute();
      } catch {
        // Ignore
      }
    }
    this.notify();
    return this.isMuted;
  }

  public getMuted(): boolean {
    return this.isMuted;
  }

  public getPlaying(): boolean {
    return this.isPlaying;
  }

  public getSourceMode(): PlaybackSource {
    return this.sourceMode;
  }

  public getCurrentSong(): SongConfig | null {
    return this.currentSong;
  }

  public getShowYtHelper(): boolean {
    return this.showYtHelper;
  }

  public setShowYtHelper(val: boolean) {
    this.showYtHelper = val;
    this.notify();
  }

  public playStarChime(pitchStep = 0) {
    const scale = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5];
    const freq = scale[pitchStep % scale.length];
    this.playTone(freq, 0.65, 0.14, 'sine');
    window.setTimeout(() => this.playTone(freq * 1.5, 0.55, 0.07, 'sine'), 70);
  }

  public playPlaneChime(pitchStep = 0) {
    const scale = [587.33, 659.25, 783.99, 880.0, 1046.5, 1174.66, 1318.5];
    const freq = scale[pitchStep % scale.length];
    this.playTone(freq, 0.45, 0.11, 'sine');
  }

  public playCrankClick() {
    this.playTone(340, 0.08, 0.09, 'triangle');
  }

  public playCapsulePop() {
    this.playTone(587.33, 0.2, 0.14, 'sine');
    window.setTimeout(() => this.playTone(880, 0.35, 0.15, 'sine'), 80);
    window.setTimeout(() => this.playTone(1046.5, 0.5, 0.12, 'sine'), 160);
  }

  public playCardFlip() {
    this.playTone(440, 0.25, 0.1, 'triangle');
    window.setTimeout(() => this.playTone(659.25, 0.45, 0.12, 'sine'), 100);
  }

  public playFireworkSparkle() {
    const notes = [523.25, 659.25, 783.99, 1046.5, 1318.5];
    notes.forEach((f, idx) => {
      window.setTimeout(() => this.playTone(f, 0.6, 0.11, 'sine'), idx * 85);
    });
  }

  public playSealBreak() {
    this.playTone(392, 0.22, 0.11, 'triangle');
    window.setTimeout(() => this.playTone(587.33, 0.45, 0.12, 'sine'), 90);
  }

  public playCameraShutter() {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain || this.isMuted) return;

    const now = ctx.currentTime;
    // Short crisp white-noise burst for mechanical shutter "ka-cha!"
    const sampleLen = Math.floor(ctx.sampleRate * 0.09);
    const buffer = ctx.createBuffer(1, sampleLen, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < sampleLen; i++) {
      const env = i < sampleLen * 0.35 ? 1 - i / (sampleLen * 0.35) : Math.max(0, 1 - (i - sampleLen * 0.35) / (sampleLen * 0.65));
      data[i] = (Math.random() * 2 - 1) * env;
    }

    const noise = ctx.createBufferSource();
    noise.buffer = buffer;
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(2200, now);
    filter.Q.setValueAtTime(1.1, now);

    const shutterGain = ctx.createGain();
    shutterGain.gain.setValueAtTime(0.45, now);
    shutterGain.gain.exponentialRampToValueAtTime(0.01, now + 0.085);

    noise.connect(filter);
    filter.connect(shutterGain);
    shutterGain.connect(this.masterGain);
    noise.start(now);

    // Subtle Polaroid motor whirring ejection sound right after shutter snap
    window.setTimeout(() => {
      if (this.isMuted || !this.ctx || !this.masterGain) return;
      const t = this.ctx.currentTime;
      const motor = this.ctx.createOscillator();
      const motorGain = this.ctx.createGain();
      motor.type = 'sawtooth';
      motor.frequency.setValueAtTime(135, t);
      motor.frequency.linearRampToValueAtTime(185, t + 0.22);
      motor.frequency.linearRampToValueAtTime(145, t + 0.55);

      const lp = this.ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(480, t);

      motorGain.gain.setValueAtTime(0.001, t);
      motorGain.gain.linearRampToValueAtTime(0.08, t + 0.06);
      motorGain.gain.exponentialRampToValueAtTime(0.001, t + 0.58);

      motor.connect(lp);
      lp.connect(motorGain);
      motorGain.connect(this.masterGain);
      motor.start(t);
      motor.stop(t + 0.6);
    }, 140);
  }

  public playFilmRatchet() {
    this.playTone(460, 0.055, 0.075, 'triangle');
    window.setTimeout(() => this.playTone(620, 0.045, 0.05, 'sine'), 28);
  }
}

export const audioEngine = new FairytaleAudioEngine();
