// Web Audio procedural sound effects and background synthwave music

class SoundManager {
  private ctx: AudioContext | null = null;
  private isMuted: boolean = false;
  private isBgmActive: boolean = false;

  // Soft Thruster nodes
  private boostNoiseNode: AudioBufferSourceNode | null = null;
  private boostNoiseGain: GainNode | null = null;
  private boostSubOsc: OscillatorNode | null = null;
  private boostSubGain: GainNode | null = null;
  private isBoosting: boolean = false;

  // Synthwave BGM nodes
  private bgmIntervalId: number | null = null;
  private bgmStep: number = 0;
  private bgmMasterGain: GainNode | null = null;

  private getContext(): AudioContext | null {
    if (!this.ctx && typeof window !== 'undefined') {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  public unlock(): void {
    const ctx = this.getContext();
    if (ctx && ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
  }

  public setMuted(muted: boolean): void {
    this.isMuted = muted;
    if (muted) {
      if (this.boostNoiseGain && this.ctx) {
        this.boostNoiseGain.gain.setValueAtTime(0, this.ctx.currentTime);
      }
      if (this.boostSubGain && this.ctx) {
        this.boostSubGain.gain.setValueAtTime(0, this.ctx.currentTime);
      }
      if (this.bgmMasterGain && this.ctx) {
        this.bgmMasterGain.gain.setValueAtTime(0, this.ctx.currentTime);
      }
    } else {
      if (this.bgmMasterGain && this.ctx && this.isBgmActive) {
        this.bgmMasterGain.gain.setValueAtTime(0.08, this.ctx.currentTime);
      }
    }
  }

  public getMuted(): boolean {
    return this.isMuted;
  }

  public isBgmPlaying(): boolean {
    return this.isBgmActive;
  }

  // --- BUTTON & UI SOUNDS ---

  public playButtonClick(): void {
    if (this.isMuted) return;
    const ctx = this.getContext();
    if (!ctx) return;

    try {
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(800, now);
      osc.frequency.exponentialRampToValueAtTime(1400, now + 0.04);

      gain.gain.setValueAtTime(0.045, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.05);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(now);
      osc.stop(now + 0.06);
    } catch {}
  }

  public playButtonHover(): void {
    if (this.isMuted) return;
    const ctx = this.getContext();
    if (!ctx) return;

    try {
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(1200, now);

      gain.gain.setValueAtTime(0.015, now);
      gain.gain.exponentialRampToValueAtTime(0.0005, now + 0.025);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(now);
      osc.stop(now + 0.03);
    } catch {}
  }

  public playEquipSound(): void {
    if (this.isMuted) return;
    const ctx = this.getContext();
    if (!ctx) return;

    try {
      const now = ctx.currentTime;
      [440, 660, 880].forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();

        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, now + i * 0.04);

        gain.gain.setValueAtTime(0.05, now + i * 0.04);
        gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.04 + 0.08);

        osc.connect(gain);
        gain.connect(ctx.destination);

        osc.start(now + i * 0.04);
        osc.stop(now + i * 0.04 + 0.09);
      });
    } catch {}
  }

  // --- GAMEPLAY SOUNDS ---

  public playEatFood(): void {
    if (this.isMuted) return;
    const ctx = this.getContext();
    if (!ctx) return;

    try {
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(480 + Math.random() * 120, now);
      osc.frequency.exponentialRampToValueAtTime(880, now + 0.045);

      gain.gain.setValueAtTime(0.045, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.05);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(now);
      osc.stop(now + 0.055);
    } catch {}
  }

  public playPowerUpPickup(): void {
    if (this.isMuted) return;
    const ctx = this.getContext();
    if (!ctx) return;

    try {
      const now = ctx.currentTime;
      const notes = [523.25, 659.25, 783.99, 1046.5]; // C5, E5, G5, C6
      notes.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();

        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, now + idx * 0.04);

        gain.gain.setValueAtTime(0.06, now + idx * 0.04);
        gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.04 + 0.1);

        osc.connect(gain);
        gain.connect(ctx.destination);

        osc.start(now + idx * 0.04);
        osc.stop(now + idx * 0.04 + 0.11);
      });
    } catch {}
  }

  public playKill(): void {
    if (this.isMuted) return;
    const ctx = this.getContext();
    if (!ctx) return;

    try {
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(320, now);
      osc.frequency.exponentialRampToValueAtTime(110, now + 0.22);

      gain.gain.setValueAtTime(0.12, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.25);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(now);
      osc.stop(now + 0.26);
    } catch {}
  }

  public playExplosion(): void {
    if (this.isMuted) return;
    const ctx = this.getContext();
    if (!ctx) return;

    try {
      const now = ctx.currentTime;
      const bufferSize = Math.floor(ctx.sampleRate * 0.35);
      const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = (Math.random() * 2 - 1) * 0.7;
      }

      const noise = ctx.createBufferSource();
      noise.buffer = buffer;

      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(320, now);
      filter.frequency.exponentialRampToValueAtTime(45, now + 0.32);

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.18, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.35);

      noise.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);

      noise.start(now);
      noise.stop(now + 0.36);
    } catch {}
  }

  // --- SOFT GENTLE THRUSTER SOUND ---
  // Replaced the harsh loud triangle with a soft, warm lowpass plasma hiss + gentle sub hum
  public setBoosting(boosting: boolean): void {
    if (this.isBoosting === boosting) return;
    this.isBoosting = boosting;

    const ctx = this.getContext();
    if (!ctx) return;

    try {
      const now = ctx.currentTime;

      if (boosting) {
        if (!this.boostNoiseGain) {
          // 1. Soft pinkish filtered noise for gentle engine whoosh
          const bufferSize = ctx.sampleRate * 2;
          const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
          const data = buffer.getChannelData(0);
          let b0 = 0, b1 = 0, b2 = 0;
          for (let i = 0; i < bufferSize; i++) {
            const white = Math.random() * 2 - 1;
            b0 = 0.99765 * b0 + white * 0.0555179;
            b1 = 0.96300 * b1 + white * 0.0750759;
            b2 = 0.57000 * b2 + white * 0.1538520;
            data[i] = (b0 + b1 + b2 + white * 0.1) * 0.12;
          }

          const noise = ctx.createBufferSource();
          noise.buffer = buffer;
          noise.loop = true;

          const filter = ctx.createBiquadFilter();
          filter.type = 'lowpass';
          filter.frequency.setValueAtTime(180, now);
          filter.frequency.linearRampToValueAtTime(260, now + 0.2);

          const noiseGain = ctx.createGain();
          const targetNoiseGain = this.isMuted ? 0 : 0.028; // Very soft, pleasing level
          noiseGain.gain.setValueAtTime(0.0001, now);
          noiseGain.gain.linearRampToValueAtTime(targetNoiseGain, now + 0.15);

          noise.connect(filter);
          filter.connect(noiseGain);
          noiseGain.connect(ctx.destination);
          noise.start(now);

          this.boostNoiseNode = noise;
          this.boostNoiseGain = noiseGain;

          // 2. Warm soft sub sine (55Hz hum, non-grating)
          const subOsc = ctx.createOscillator();
          subOsc.type = 'sine';
          subOsc.frequency.setValueAtTime(55, now);
          subOsc.frequency.linearRampToValueAtTime(70, now + 0.25);

          const subGain = ctx.createGain();
          const targetSubGain = this.isMuted ? 0 : 0.022; // Low & warm
          subGain.gain.setValueAtTime(0.0001, now);
          subGain.gain.linearRampToValueAtTime(targetSubGain, now + 0.12);

          subOsc.connect(subGain);
          subGain.connect(ctx.destination);
          subOsc.start(now);

          this.boostSubOsc = subOsc;
          this.boostSubGain = subGain;
        }
      } else {
        // Fade out gently
        if (this.boostNoiseGain && this.boostSubGain) {
          this.boostNoiseGain.gain.linearRampToValueAtTime(0.0001, now + 0.12);
          this.boostSubGain.gain.linearRampToValueAtTime(0.0001, now + 0.12);

          const noiseRef = this.boostNoiseNode;
          const subRef = this.boostSubOsc;

          setTimeout(() => {
            if (!this.isBoosting) {
              try {
                noiseRef?.stop();
                noiseRef?.disconnect();
                subRef?.stop();
                subRef?.disconnect();
              } catch {}
              this.boostNoiseNode = null;
              this.boostNoiseGain = null;
              this.boostSubOsc = null;
              this.boostSubGain = null;
            }
          }, 140);
        }
      }
    } catch {}
  }

  // --- BACKGROUND SYNTHWAVE MUSIC GENERATOR ---
  // Pure Web Audio ambient space synth chords + gentle arp pulse
  public startBGM(): void {
    if (this.isBgmActive) return;
    const ctx = this.getContext();
    if (!ctx) return;

    this.isBgmActive = true;

    if (!this.bgmMasterGain) {
      this.bgmMasterGain = ctx.createGain();
      this.bgmMasterGain.gain.setValueAtTime(this.isMuted ? 0 : 0.08, ctx.currentTime);
      this.bgmMasterGain.connect(ctx.destination);
    }

    // Synthwave chord progression in D minor: Dm -> Bb -> F -> C
    const chords = [
      // Dm: D3, F3, A3, D4
      { bass: 73.42, notes: [146.83, 174.61, 220.0, 293.66] },
      // Bb: Bb2, D3, F3, Bb3
      { bass: 58.27, notes: [116.54, 146.83, 174.61, 233.08] },
      // F: F2, A2, C3, F3
      { bass: 87.31, notes: [174.61, 220.0, 261.63, 349.23] },
      // C: C3, E3, G3, C4
      { bass: 65.41, notes: [130.81, 164.81, 196.0, 261.63] },
    ];

    const beatDuration = 0.28; // ~107 BPM 16th feel

    this.bgmStep = 0;
    const scheduleNext = () => {
      if (!this.isBgmActive || !this.ctx || !this.bgmMasterGain) return;

      const now = this.ctx.currentTime;
      const currentChordIndex = Math.floor(this.bgmStep / 16) % chords.length;
      const chord = chords[currentChordIndex];
      const stepInMeasure = this.bgmStep % 16;

      // 1. Warm lush pad on start of each 16-step bar
      if (stepInMeasure === 0) {
        chord.notes.forEach((freq) => {
          if (!this.ctx || !this.bgmMasterGain) return;
          const osc = this.ctx.createOscillator();
          const filter = this.ctx.createBiquadFilter();
          const gain = this.ctx.createGain();

          osc.type = 'sine';
          osc.frequency.setValueAtTime(freq, now);

          filter.type = 'lowpass';
          filter.frequency.setValueAtTime(450, now);
          filter.frequency.exponentialRampToValueAtTime(700, now + 2);
          filter.frequency.exponentialRampToValueAtTime(350, now + beatDuration * 16);

          gain.gain.setValueAtTime(0.001, now);
          gain.gain.linearRampToValueAtTime(0.035, now + 0.8);
          gain.gain.linearRampToValueAtTime(0.001, now + beatDuration * 16 - 0.1);

          osc.connect(filter);
          filter.connect(gain);
          gain.connect(this.bgmMasterGain);

          osc.start(now);
          osc.stop(now + beatDuration * 16);
        });

        // Deep warm bass
        const bassOsc = this.ctx.createOscillator();
        const bassGain = this.ctx.createGain();
        bassOsc.type = 'triangle';
        bassOsc.frequency.setValueAtTime(chord.bass, now);

        bassGain.gain.setValueAtTime(0.001, now);
        bassGain.gain.linearRampToValueAtTime(0.05, now + 0.3);
        bassGain.gain.linearRampToValueAtTime(0.001, now + beatDuration * 16 - 0.2);

        bassOsc.connect(bassGain);
        bassGain.connect(this.bgmMasterGain);
        bassOsc.start(now);
        bassOsc.stop(now + beatDuration * 16);
      }

      // 2. Cosmic arpeggio note every other step
      if (stepInMeasure % 2 === 0) {
        const noteIndex = (stepInMeasure / 2) % chord.notes.length;
        const noteFreq = chord.notes[noteIndex] * 2; // 1 octave up

        const arpOsc = this.ctx.createOscillator();
        const arpGain = this.ctx.createGain();

        arpOsc.type = 'sine';
        arpOsc.frequency.setValueAtTime(noteFreq, now);

        arpGain.gain.setValueAtTime(0.025, now);
        arpGain.gain.exponentialRampToValueAtTime(0.0005, now + beatDuration * 1.5);

        arpOsc.connect(arpGain);
        arpGain.connect(this.bgmMasterGain);

        arpOsc.start(now);
        arpOsc.stop(now + beatDuration * 1.6);
      }

      // 3. Soft space hi-hat tick every 2 steps
      if (stepInMeasure % 2 === 1) {
        const tickGain = this.ctx.createGain();
        tickGain.gain.setValueAtTime(0.008, now);
        tickGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.04);

        const tickOsc = this.ctx.createOscillator();
        tickOsc.type = 'sine';
        tickOsc.frequency.setValueAtTime(4500, now);

        tickOsc.connect(tickGain);
        tickGain.connect(this.bgmMasterGain);

        tickOsc.start(now);
        tickOsc.stop(now + 0.045);
      }

      this.bgmStep++;
    };

    if (this.bgmIntervalId) {
      clearInterval(this.bgmIntervalId);
    }
    this.bgmIntervalId = window.setInterval(scheduleNext, beatDuration * 1000);
  }

  public stopBGM(): void {
    this.isBgmActive = false;
    if (this.bgmIntervalId) {
      clearInterval(this.bgmIntervalId);
      this.bgmIntervalId = null;
    }
  }

  public toggleBGM(): boolean {
    if (this.isBgmActive) {
      this.stopBGM();
      return false;
    } else {
      this.unlock();
      this.startBGM();
      return true;
    }
  }
}

export const soundManager = new SoundManager();
