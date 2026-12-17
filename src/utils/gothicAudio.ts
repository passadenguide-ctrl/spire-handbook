const SOUND_STORAGE_KEY = 'spire_spoiler_sound_enabled_v1';

class GothicAudioEngine {
  private ctx: AudioContext | null = null;
  private noiseBuffer: AudioBuffer | null = null;
  private enabled: boolean;
  private lastTickTime = 0;

  constructor() {
    this.enabled = this.loadPreference();
  }

  private loadPreference(): boolean {
    if (typeof window === 'undefined') return true;
    try {
      const saved = window.localStorage.getItem(SOUND_STORAGE_KEY);
      if (saved === null) return true;
      return saved === '1' || saved === 'true';
    } catch {
      return true;
    }
  }

  private savePreference(value: boolean): void {
    if (typeof window === 'undefined') return;
    try {
      window.localStorage.setItem(SOUND_STORAGE_KEY, value ? '1' : '0');
    } catch {
      // Ignore storage errors
    }
  }

  public isEnabled(): boolean {
    return this.enabled;
  }

  public setEnabled(next: boolean): void {
    this.enabled = next;
    this.savePreference(next);
    if (next) {
      this.playKeyClick();
    }
  }

  public toggle(): boolean {
    const next = !this.enabled;
    this.setEnabled(next);
    return next;
  }

  private ensureContext(): AudioContext | null {
    if (!this.enabled || typeof window === 'undefined') return null;
    try {
      if (!this.ctx) {
        const AudioCtx =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
        if (!AudioCtx) return null;
        this.ctx = new AudioCtx();
      }
      if (this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
      return this.ctx;
    } catch {
      return null;
    }
  }

  private getNoiseBuffer(ctx: AudioContext): AudioBuffer {
    if (this.noiseBuffer && this.noiseBuffer.sampleRate === ctx.sampleRate) {
      return this.noiseBuffer;
    }
    const length = Math.floor(ctx.sampleRate * 0.4);
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    this.noiseBuffer = buffer;
    return buffer;
  }

  /**
   * Щелчок железной литеры / защёлки при вводе символа
   */
  public playKeyClick(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    try {
      const now = ctx.currentTime;

      // Damped mechanical iron body thud
      const bodyOsc = ctx.createOscillator();
      const bodyGain = ctx.createGain();
      bodyOsc.type = 'triangle';
      bodyOsc.frequency.setValueAtTime(340, now);
      bodyOsc.frequency.exponentialRampToValueAtTime(92, now + 0.028);
      bodyGain.gain.setValueAtTime(0.065, now);
      bodyGain.gain.exponentialRampToValueAtTime(0.001, now + 0.032);
      bodyOsc.connect(bodyGain);
      bodyGain.connect(ctx.destination);
      bodyOsc.start(now);
      bodyOsc.stop(now + 0.035);

      // Crisp metallic clink transient
      const clinkOsc = ctx.createOscillator();
      const clinkGain = ctx.createGain();
      clinkOsc.type = 'sine';
      clinkOsc.frequency.setValueAtTime(1620 + Math.random() * 180, now);
      clinkOsc.frequency.exponentialRampToValueAtTime(540, now + 0.02);
      clinkGain.gain.setValueAtTime(0.03, now);
      clinkGain.gain.exponentialRampToValueAtTime(0.001, now + 0.022);
      clinkOsc.connect(clinkGain);
      clinkGain.connect(ctx.destination);
      clinkOsc.start(now);
      clinkOsc.stop(now + 0.024);
    } catch {
      // Ignore Web Audio errors
    }
  }

  /**
   * Тяжёлый диссонансный лязг запертого замка при ошибке ввода
   */
  public playError(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    try {
      const now = ctx.currentTime;

      // Dissonant iron lock partials (minor second + tritone cluster)
      const freqs = [110, 155.56, 224, 311.13];
      freqs.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const filter = ctx.createBiquadFilter();
        const gain = ctx.createGain();

        osc.type = idx % 2 === 0 ? 'sawtooth' : 'square';
        osc.frequency.setValueAtTime(freq, now);
        osc.frequency.exponentialRampToValueAtTime(freq * 0.84, now + 0.24);

        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(980, now);
        filter.frequency.exponentialRampToValueAtTime(220, now + 0.25);

        gain.gain.setValueAtTime(0.045, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.27);

        osc.connect(filter);
        filter.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.28);
      });

      // Heavy iron bolt noise burst
      const noise = ctx.createBufferSource();
      noise.buffer = this.getNoiseBuffer(ctx);
      const band = ctx.createBiquadFilter();
      band.type = 'bandpass';
      band.frequency.setValueAtTime(750, now);
      band.Q.setValueAtTime(2.5, now);
      const nGain = ctx.createGain();
      nGain.gain.setValueAtTime(0.11, now);
      nGain.gain.exponentialRampToValueAtTime(0.001, now + 0.065);
      noise.connect(band);
      band.connect(nGain);
      nGain.connect(ctx.destination);
      noise.start(now);
      noise.stop(now + 0.07);
    } catch {
      // Ignore Web Audio errors
    }
  }

  /**
   * Глубокий удар крипты + треск сургучной печати при старте рассекречивания
   */
  public playUnlockImpact(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    try {
      const now = ctx.currentTime;

      // Deep crypt sub-bass reverberation
      const sub = ctx.createOscillator();
      const subGain = ctx.createGain();
      sub.type = 'sine';
      sub.frequency.setValueAtTime(96, now);
      sub.frequency.exponentialRampToValueAtTime(27, now + 0.52);
      subGain.gain.setValueAtTime(0.3, now);
      subGain.gain.exponentialRampToValueAtTime(0.001, now + 0.55);
      sub.connect(subGain);
      subGain.connect(ctx.destination);
      sub.start(now);
      sub.stop(now + 0.56);

      // Dark stone resonant body
      const stone = ctx.createOscillator();
      const stoneFilter = ctx.createBiquadFilter();
      const stoneGain = ctx.createGain();
      stone.type = 'triangle';
      stone.frequency.setValueAtTime(68, now);
      stone.frequency.exponentialRampToValueAtTime(34, now + 0.36);
      stoneFilter.type = 'lowpass';
      stoneFilter.frequency.setValueAtTime(260, now);
      stoneGain.gain.setValueAtTime(0.16, now);
      stoneGain.gain.exponentialRampToValueAtTime(0.001, now + 0.38);
      stone.connect(stoneFilter);
      stoneFilter.connect(stoneGain);
      stoneGain.connect(ctx.destination);
      stone.start(now);
      stone.stop(now + 0.4);

      // Staggered wax seal crackle
      [0, 0.032, 0.074].forEach((offset, idx) => {
        const crack = ctx.createBufferSource();
        crack.buffer = this.getNoiseBuffer(ctx);
        const bp = ctx.createBiquadFilter();
        bp.type = 'bandpass';
        bp.frequency.setValueAtTime(1100 + idx * 380, now + offset);
        bp.Q.setValueAtTime(3.2, now + offset);
        const cGain = ctx.createGain();
        cGain.gain.setValueAtTime(0.085 - idx * 0.015, now + offset);
        cGain.gain.exponentialRampToValueAtTime(0.001, now + offset + 0.045);
        crack.connect(bp);
        bp.connect(cGain);
        cGain.connect(ctx.destination);
        crack.start(now + offset);
        crack.stop(now + offset + 0.05);
      });
    } catch {
      // Ignore Web Audio errors
    }
  }

  /**
   * Приглушённый пергаментно-часовой тикинг во время дешифровки / скана
   */
  public playDecryptTick(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    try {
      const now = ctx.currentTime;
      if (now - this.lastTickTime < 0.042) return;
      this.lastTickTime = now;

      // Clockwork escapement wooden/bone tick
      const tickOsc = ctx.createOscillator();
      const tickGain = ctx.createGain();
      tickOsc.type = 'triangle';
      tickOsc.frequency.setValueAtTime(540 + Math.random() * 220, now);
      tickOsc.frequency.exponentialRampToValueAtTime(210, now + 0.016);
      tickGain.gain.setValueAtTime(0.024, now);
      tickGain.gain.exponentialRampToValueAtTime(0.001, now + 0.018);
      tickOsc.connect(tickGain);
      tickGain.connect(ctx.destination);
      tickOsc.start(now);
      tickOsc.stop(now + 0.02);

      // Subtle parchment whisper transient
      const rustle = ctx.createBufferSource();
      rustle.buffer = this.getNoiseBuffer(ctx);
      const hp = ctx.createBiquadFilter();
      hp.type = 'bandpass';
      hp.frequency.setValueAtTime(2200 + Math.random() * 800, now);
      hp.Q.setValueAtTime(2.0, now);
      const rGain = ctx.createGain();
      rGain.gain.setValueAtTime(0.015, now);
      rGain.gain.exponentialRampToValueAtTime(0.001, now + 0.014);
      rustle.connect(hp);
      hp.connect(rGain);
      rGain.connect(ctx.destination);
      rustle.start(now);
      rustle.stop(now + 0.016);
    } catch {
      // Ignore Web Audio errors
    }
  }

  /**
   * Тёмный минорный органно-колокольный аккорд (D-minor) при успешном открытии
   */
  public playAccessGranted(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    try {
      const now = ctx.currentTime;

      // Organ pipes: D3, F3, A3, D4, F4
      const organNotes = [146.83, 174.61, 220.0, 293.66, 349.23];
      organNotes.forEach((freq, idx) => {
        const start = now + idx * 0.032;
        const osc = ctx.createOscillator();
        const lp = ctx.createBiquadFilter();
        const gain = ctx.createGain();

        osc.type = idx < 2 ? 'sawtooth' : 'triangle';
        osc.frequency.setValueAtTime(freq, start);

        lp.type = 'lowpass';
        lp.frequency.setValueAtTime(920, start);
        lp.frequency.exponentialRampToValueAtTime(340, start + 1.05);

        gain.gain.setValueAtTime(0.001, start);
        gain.gain.linearRampToValueAtTime(idx === 0 ? 0.052 : 0.036, start + 0.065);
        gain.gain.exponentialRampToValueAtTime(0.001, start + 1.15);

        osc.connect(lp);
        lp.connect(gain);
        gain.connect(ctx.destination);
        osc.start(start);
        osc.stop(start + 1.2);
      });

      // Distant bronze cathedral bell overtones (D4 + A4)
      [293.66, 440.0].forEach((bellFreq, idx) => {
        const start = now + 0.04 + idx * 0.05;
        const bell = ctx.createOscillator();
        const overtone = ctx.createOscillator();
        const bellGain = ctx.createGain();
        const overGain = ctx.createGain();

        bell.type = 'sine';
        bell.frequency.setValueAtTime(bellFreq, start);
        overtone.type = 'sine';
        overtone.frequency.setValueAtTime(bellFreq * 2.41, start);

        bellGain.gain.setValueAtTime(0.001, start);
        bellGain.gain.linearRampToValueAtTime(0.042, start + 0.012);
        bellGain.gain.exponentialRampToValueAtTime(0.001, start + 1.25);

        overGain.gain.setValueAtTime(0.001, start);
        overGain.gain.linearRampToValueAtTime(0.016, start + 0.008);
        overGain.gain.exponentialRampToValueAtTime(0.001, start + 0.55);

        bell.connect(bellGain);
        overtone.connect(overGain);
        bellGain.connect(ctx.destination);
        overGain.connect(ctx.destination);

        bell.start(start);
        bell.stop(start + 1.28);
        overtone.start(start);
        overtone.stop(start + 0.58);
      });
    } catch {
      // Ignore Web Audio errors
    }
  }
}

export const gothicAudio = new GothicAudioEngine();
