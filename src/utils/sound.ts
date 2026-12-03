class SoundEngine {
  private ctx: AudioContext | null = null;
  private noiseBuffer: AudioBuffer | null = null;
  public muted = false;

  private getContext(): AudioContext | null {
    if (this.muted || typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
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

  private playTone(
    freqStart: number,
    freqEnd: number,
    duration: number,
    type: OscillatorType = 'sine',
    gainPeak = 0.08,
    delay = 0
  ) {
    const ctx = this.getContext();
    if (!ctx) return;

    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freqStart, now);
    if (freqEnd !== freqStart) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(30, freqEnd), now + duration);
    }

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(gainPeak, now + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + duration + 0.025);
  }

  private playNoiseBurst(
    duration: number,
    filterFreqStart: number,
    filterFreqEnd: number,
    filterType: BiquadFilterType = 'bandpass',
    gainPeak = 0.08,
    delay = 0
  ) {
    const ctx = this.getContext();
    if (!ctx) return;

    const now = ctx.currentTime + delay;
    const src = ctx.createBufferSource();
    src.buffer = this.getNoiseBuffer(ctx);

    const filter = ctx.createBiquadFilter();
    filter.type = filterType;
    filter.frequency.setValueAtTime(filterFreqStart, now);
    if (filterFreqEnd !== filterFreqStart) {
      filter.frequency.exponentialRampToValueAtTime(Math.max(60, filterFreqEnd), now + duration);
    }
    filter.Q.setValueAtTime(1.4, now);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(gainPeak, now + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);

    src.start(now);
    src.stop(now + duration + 0.02);
  }

  playSelect() {
    this.playTone(520, 740, 0.065, 'triangle', 0.055);
    this.playTone(1040, 920, 0.04, 'sine', 0.025, 0.015);
  }

  playMove() {
    // Tactile footstep crunch + pneumatic servo settle
    this.playNoiseBurst(0.06, 900, 320, 'lowpass', 0.055, 0);
    this.playTone(175, 110, 0.09, 'triangle', 0.07, 0);
    this.playNoiseBurst(0.055, 760, 280, 'lowpass', 0.045, 0.065);
    this.playTone(230, 150, 0.08, 'sine', 0.045, 0.065);
  }

  playAttack() {
    // Sharp kinetic impact + steel transient
    this.playNoiseBurst(0.11, 2200, 420, 'bandpass', 0.09, 0);
    this.playTone(390, 95, 0.14, 'sawtooth', 0.075, 0);
    this.playTone(165, 68, 0.17, 'triangle', 0.075, 0.015);
  }

  playBolt() {
    // Crystalline resonance lance / prism beam
    this.playTone(980, 320, 0.16, 'sine', 0.07, 0);
    this.playTone(1470, 560, 0.14, 'triangle', 0.045, 0.01);
    this.playNoiseBurst(0.09, 3200, 1100, 'highpass', 0.04, 0.02);
  }

  playCollision() {
    // Heavy stone crunch + metallic slam
    this.playNoiseBurst(0.19, 1200, 180, 'lowpass', 0.12, 0);
    this.playTone(125, 44, 0.24, 'square', 0.095, 0);
    this.playTone(245, 78, 0.18, 'sawtooth', 0.065, 0.025);
  }

  playExplosion() {
    // Deep Volatile Pod / Ember Mine detonation
    this.playNoiseBurst(0.32, 1600, 110, 'lowpass', 0.14, 0);
    this.playTone(110, 34, 0.34, 'sawtooth', 0.11, 0);
    this.playTone(190, 55, 0.24, 'triangle', 0.08, 0.03);
  }

  playTrapPlace() {
    // Mechanical spring latch click
    this.playTone(460, 620, 0.055, 'square', 0.045, 0);
    this.playTone(720, 540, 0.07, 'triangle', 0.055, 0.045);
  }

  playShield() {
    // Glassy Sanctuary Plinth / Armor ward chime
    this.playTone(523.25, 659.25, 0.16, 'sine', 0.065, 0);
    this.playTone(783.99, 1046.5, 0.22, 'triangle', 0.045, 0.05);
  }

  playHeal() {
    // Warm Sunpetal harmonic triad
    this.playTone(440, 440, 0.14, 'sine', 0.06, 0);
    this.playTone(554.37, 554.37, 0.15, 'sine', 0.06, 0.06);
    this.playTone(659.25, 659.25, 0.22, 'triangle', 0.055, 0.12);
  }

  playTame() {
    this.playTone(392, 523.25, 0.15, 'sine', 0.065, 0);
    this.playTone(523.25, 783.99, 0.24, 'triangle', 0.06, 0.09);
  }

  playZoneCapture() {
    this.playTone(440, 587.33, 0.12, 'triangle', 0.065, 0);
    this.playTone(587.33, 880, 0.18, 'sine', 0.065, 0.08);
  }

  playFlagPickup() {
    this.playTone(493.88, 493.88, 0.1, 'triangle', 0.07, 0);
    this.playTone(659.25, 659.25, 0.12, 'triangle', 0.07, 0.08);
    this.playTone(783.99, 987.77, 0.22, 'sine', 0.075, 0.16);
  }

  playStormBurn() {
    this.playNoiseBurst(0.24, 900, 220, 'bandpass', 0.095, 0);
    this.playTone(140, 65, 0.25, 'sawtooth', 0.07, 0.02);
  }

  playEndTurn() {
    this.playTone(329.63, 440, 0.11, 'triangle', 0.055, 0);
    this.playTone(440, 493.88, 0.12, 'sine', 0.05, 0.06);
  }

  playVictory() {
    this.playTone(392, 392, 0.14, 'triangle', 0.075, 0);
    this.playTone(493.88, 493.88, 0.14, 'triangle', 0.075, 0.1);
    this.playTone(587.33, 587.33, 0.18, 'triangle', 0.075, 0.2);
    this.playTone(783.99, 783.99, 0.42, 'sine', 0.09, 0.31);
  }

  playDefeat() {
    this.playTone(293.66, 246.94, 0.22, 'sawtooth', 0.065, 0);
    this.playTone(246.94, 196.0, 0.36, 'triangle', 0.075, 0.18);
    this.playNoiseBurst(0.26, 600, 140, 'lowpass', 0.05, 0.12);
  }
}

export const soundEngine = new SoundEngine();
