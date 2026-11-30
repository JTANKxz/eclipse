import { state } from './GameState';

class SoundSystem {
  private ctx: AudioContext | null = null;
  private musicGain: GainNode | null = null;
  private sfxGain: GainNode | null = null;
  private isMusicPlaying = false;
  private musicInterval: number | null = null;
  private currentMode: 'living' | 'remembered' = 'living';

  private initCtx(): AudioContext | null {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
        this.musicGain = this.ctx.createGain();
        this.sfxGain = this.ctx.createGain();
        this.musicGain.connect(this.ctx.destination);
        this.sfxGain.connect(this.ctx.destination);
        this.updateVolumes();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  public updateVolumes(): void {
    if (!this.musicGain || !this.sfxGain) return;
    const now = this.ctx ? this.ctx.currentTime : 0;
    this.musicGain.gain.setValueAtTime(state.settings.music * 0.28, now);
    this.sfxGain.gain.setValueAtTime(state.settings.sfx * 0.45, now);
  }

  // --- Sound Effects ---

  public playFootstep(): void {
    const ctx = this.initCtx();
    if (!ctx || !this.sfxGain || state.settings.sfx <= 0) return;

    const t = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const filter = ctx.createBiquadFilter();

    osc.type = 'sine';
    const pitch = 85 + Math.random() * 30;
    osc.frequency.setValueAtTime(pitch, t);
    osc.frequency.exponentialRampToValueAtTime(35, t + 0.08);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(320, t);

    gain.gain.setValueAtTime(0.2, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.08);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.sfxGain);

    osc.start(t);
    osc.stop(t + 0.09);
  }

  public playInteract(): void {
    const ctx = this.initCtx();
    if (!ctx || !this.sfxGain || state.settings.sfx <= 0) return;

    const t = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(520, t);
    osc.frequency.exponentialRampToValueAtTime(780, t + 0.09);

    gain.gain.setValueAtTime(0.25, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.12);

    osc.connect(gain);
    gain.connect(this.sfxGain);

    osc.start(t);
    osc.stop(t + 0.13);
  }

  public playDialogueBlip(): void {
    const ctx = this.initCtx();
    if (!ctx || !this.sfxGain || state.settings.sfx <= 0) return;

    const t = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(340 + Math.random() * 40, t);

    gain.gain.setValueAtTime(0.08, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.04);

    osc.connect(gain);
    gain.connect(this.sfxGain);

    osc.start(t);
    osc.stop(t + 0.045);
  }

  public playRealityShift(toRemembered: boolean): void {
    const ctx = this.initCtx();
    if (!ctx || !this.sfxGain || state.settings.sfx <= 0) return;

    const t = ctx.currentTime;
    const osc1 = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const gain = ctx.createGain();
    const filter = ctx.createBiquadFilter();

    filter.type = toRemembered ? 'bandpass' : 'lowpass';
    filter.frequency.setValueAtTime(toRemembered ? 600 : 1200, t);
    filter.frequency.exponentialRampToValueAtTime(toRemembered ? 2400 : 400, t + 0.6);

    osc1.type = 'sawtooth';
    osc2.type = 'sine';

    if (toRemembered) {
      osc1.frequency.setValueAtTime(220, t);
      osc1.frequency.exponentialRampToValueAtTime(440, t + 0.6);
      osc2.frequency.setValueAtTime(440, t);
      osc2.frequency.exponentialRampToValueAtTime(880, t + 0.6);
    } else {
      osc1.frequency.setValueAtTime(550, t);
      osc1.frequency.exponentialRampToValueAtTime(180, t + 0.6);
      osc2.frequency.setValueAtTime(880, t);
      osc2.frequency.exponentialRampToValueAtTime(220, t + 0.6);
    }

    gain.gain.setValueAtTime(0.01, t);
    gain.gain.linearRampToValueAtTime(0.35, t + 0.15);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.7);

    osc1.connect(filter);
    osc2.connect(filter);
    filter.connect(gain);
    gain.connect(this.sfxGain);

    osc1.start(t);
    osc2.start(t);
    osc1.stop(t + 0.75);
    osc2.stop(t + 0.75);
  }

  public playMemoryCollect(): void {
    const ctx = this.initCtx();
    if (!ctx || !this.sfxGain || state.settings.sfx <= 0) return;

    const t = ctx.currentTime;
    // Celestial arpeggio: C5, E5, G5, B5, D6, E6
    const freqs = [523.25, 659.25, 783.99, 987.77, 1174.66, 1318.51];
    freqs.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const noteTime = t + i * 0.08;

      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, noteTime);

      gain.gain.setValueAtTime(0.001, noteTime);
      gain.gain.linearRampToValueAtTime(0.22, noteTime + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.001, noteTime + 0.8);

      osc.connect(gain);
      gain.connect(this.sfxGain!);

      osc.start(noteTime);
      osc.stop(noteTime + 0.85);
    });
  }

  public playQuestComplete(): void {
    const ctx = this.initCtx();
    if (!ctx || !this.sfxGain || state.settings.sfx <= 0) return;

    const t = ctx.currentTime;
    // Fanfare chords
    const chords = [
      { notes: [392, 493.88, 587.33], start: 0, dur: 0.25 },
      { notes: [440, 554.37, 659.25], start: 0.22, dur: 0.25 },
      { notes: [523.25, 659.25, 783.99, 1046.5], start: 0.44, dur: 0.9 },
    ];

    chords.forEach(({ notes, start, dur }) => {
      notes.forEach((freq) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        const noteStart = t + start;

        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, noteStart);

        gain.gain.setValueAtTime(0.001, noteStart);
        gain.gain.linearRampToValueAtTime(0.18, noteStart + 0.04);
        gain.gain.exponentialRampToValueAtTime(0.001, noteStart + dur);

        osc.connect(gain);
        gain.connect(this.sfxGain!);

        osc.start(noteStart);
        osc.stop(noteStart + dur + 0.05);
      });
    });
  }

  // --- Procedural Ambient Music ---

  public setRealm(realm: 'living' | 'remembered'): void {
    this.currentMode = realm;
  }

  public startAmbientMusic(): void {
    if (this.isMusicPlaying) return;
    const ctx = this.initCtx();
    if (!ctx || !this.musicGain) return;

    this.isMusicPlaying = true;
    let step = 0;

    // Harmonic pentatonic & dorian progressions
    const livingScale = [261.63, 293.66, 329.63, 392.0, 440.0, 523.25, 587.33]; // C Major pentatonic
    const rememberedScale = [220.0, 246.94, 261.63, 329.63, 349.23, 440.0, 523.25]; // A Dorian / Aeolian

    const playAmbientNote = () => {
      if (!this.isMusicPlaying || !this.ctx || !this.musicGain || state.settings.music <= 0) return;

      const t = this.ctx.currentTime;
      const isLiving = this.currentMode === 'living';
      const scale = isLiving ? livingScale : rememberedScale;

      // Select notes for harmony
      const root = scale[step % scale.length];
      const harmony = scale[(step + 2) % scale.length];

      // Soft pad / tone
      [root, harmony].forEach((freq, idx) => {
        const osc = this.ctx!.createOscillator();
        const gain = this.ctx!.createGain();
        const filter = this.ctx!.createBiquadFilter();

        osc.type = isLiving ? 'sine' : 'triangle';
        osc.frequency.setValueAtTime(freq * (idx === 0 ? 0.5 : 1), t);

        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(isLiving ? 600 : 900, t);
        filter.frequency.linearRampToValueAtTime(isLiving ? 400 : 750, t + 2.8);

        gain.gain.setValueAtTime(0.001, t);
        gain.gain.linearRampToValueAtTime(0.12, t + 0.6);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 3.2);

        osc.connect(filter);
        filter.connect(gain);
        gain.connect(this.musicGain!);

        osc.start(t);
        osc.stop(t + 3.3);
      });

      // Occasional gentle bell ping
      if (step % 2 === 0) {
        const bellOsc = this.ctx.createOscillator();
        const bellGain = this.ctx.createGain();
        const bellFreq = scale[Math.floor(Math.random() * scale.length)] * 2;

        bellOsc.type = 'sine';
        bellOsc.frequency.setValueAtTime(bellFreq, t + 0.4);

        bellGain.gain.setValueAtTime(0.001, t + 0.4);
        bellGain.gain.linearRampToValueAtTime(0.08, t + 0.45);
        bellGain.gain.exponentialRampToValueAtTime(0.0001, t + 2.2);

        bellOsc.connect(bellGain);
        bellGain.connect(this.musicGain);

        bellOsc.start(t + 0.4);
        bellOsc.stop(t + 2.3);
      }

      step++;
    };

    // Initial note
    playAmbientNote();
    // Repeating interval every 2.6 seconds
    this.musicInterval = window.setInterval(playAmbientNote, 2600);
  }

  public stopAmbientMusic(): void {
    this.isMusicPlaying = false;
    if (this.musicInterval !== null) {
      clearInterval(this.musicInterval);
      this.musicInterval = null;
    }
  }
}

export const sound = new SoundSystem();
