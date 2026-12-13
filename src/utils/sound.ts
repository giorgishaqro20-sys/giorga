class SoundEngine {
  private ctx: AudioContext | null = null;
  public muted = false;

  private ensureContext(): AudioContext | null {
    if (this.muted || typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private playTone(freq: number, duration: number, type: OscillatorType = 'square', gainValue = 0.04, slideTo?: number) {
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (slideTo) {
      osc.frequency.exponentialRampToValueAtTime(slideTo, now + duration);
    }

    gain.gain.setValueAtTime(gainValue, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + duration);
  }

  playPickup(isBriefcase = false) {
    if (isBriefcase) {
      this.playTone(587.33, 0.08, 'square', 0.05);
      setTimeout(() => this.playTone(880, 0.14, 'square', 0.05), 65);
    } else {
      this.playTone(660, 0.09, 'square', 0.04, 880);
    }
  }

  playBust() {
    this.playTone(190, 0.18, 'sawtooth', 0.06, 95);
  }

  playNitro() {
    this.playTone(220, 0.22, 'triangle', 0.05, 540);
  }

  playTrade() {
    this.playTone(520, 0.07, 'triangle', 0.04, 720);
  }

  playUpgrade() {
    this.playTone(440, 0.08, 'square', 0.045);
    setTimeout(() => this.playTone(554.37, 0.08, 'square', 0.045), 75);
    setTimeout(() => this.playTone(659.25, 0.16, 'square', 0.05), 150);
  }
}

export const soundFX = new SoundEngine();
