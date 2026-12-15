class SoundEngine {
  private ctx: AudioContext | null = null;
  private muted = false;

  private ensureContext(): AudioContext | null {
    if (this.muted) return null;
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  setMuted(muted: boolean): void {
    this.muted = muted;
  }

  isMuted(): boolean {
    return this.muted;
  }

  private playTone(
    freq: number,
    duration: number,
    type: OscillatorType = 'triangle',
    gainPeak = 0.14,
    slideTo?: number,
    delaySec = 0
  ): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime + delaySec;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (slideTo) {
      osc.frequency.exponentialRampToValueAtTime(slideTo, now + duration);
    }
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(gainPeak, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  playServeChai(isVip = false): void {
    const jitter = 0.94 + Math.random() * 0.12;
    this.playTone(580 * jitter, 0.09, 'triangle', 0.11, 820 * jitter);
    if (isVip) {
      this.playTone(880, 0.14, 'sine', 0.15, 1175, 0.07);
      this.playTone(1318, 0.22, 'triangle', 0.16, undefined, 0.16);
    }
  }

  playCashPickup(): void {
    const jitter = 0.93 + Math.random() * 0.14;
    this.playTone(760 * jitter, 0.07, 'sine', 0.1, 1080 * jitter);
    this.playTone(1140 * jitter, 0.09, 'triangle', 0.08, undefined, 0.045);
  }

  playPadTick(): void {
    const jitter = 0.96 + Math.random() * 0.08;
    this.playTone(420 * jitter, 0.045, 'sine', 0.06, 480 * jitter);
  }

  playPadUnlock(): void {
    this.playTone(523.25, 0.14, 'triangle', 0.14, undefined, 0);
    this.playTone(659.25, 0.14, 'triangle', 0.14, undefined, 0.08);
    this.playTone(783.99, 0.16, 'triangle', 0.15, undefined, 0.16);
    this.playTone(1046.5, 0.32, 'sine', 0.16, undefined, 0.24);
  }

  playDealResult(won: boolean): void {
    if (won) {
      this.playTone(587.3, 0.12, 'triangle', 0.15, undefined, 0);
      this.playTone(880, 0.18, 'triangle', 0.16, undefined, 0.09);
      this.playTone(1174.6, 0.35, 'sine', 0.17, undefined, 0.18);
    } else {
      this.playTone(320, 0.18, 'sawtooth', 0.09, 210, 0);
    }
  }

  playIpoBell(): void {
    // Rich Dalal Street metallic brass bell harmonics
    this.playTone(440, 1.1, 'sine', 0.2, 436, 0);
    this.playTone(880, 0.9, 'triangle', 0.12, 875, 0);
    this.playTone(1320, 0.65, 'sine', 0.08, undefined, 0.02);
    this.playTone(587.33, 0.95, 'sine', 0.16, undefined, 0.32);
    this.playTone(1174.66, 0.75, 'triangle', 0.11, undefined, 0.34);
  }
}

export const soundEngine = new SoundEngine();
