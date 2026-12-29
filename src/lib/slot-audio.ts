"use client";

class SlotAudioEngine {
  private ctx: AudioContext | null = null;
  private muted = false;

  public setMuted(muted: boolean): void {
    this.muted = muted;
  }

  public isMuted(): boolean {
    return this.muted;
  }

  private getContext(): AudioContext | null {
    if (this.muted || typeof window === "undefined") return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === "suspended") {
      void this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  public vibrate(pattern: number | number[]): void {
    if (typeof navigator !== "undefined" && typeof navigator.vibrate === "function") {
      try {
        navigator.vibrate(pattern);
      } catch {
        // Ignore unsupported platforms
      }
    }
  }

  private tone(
    freq: number,
    duration: number,
    type: OscillatorType = "triangle",
    volume = 0.12,
    delay = 0,
    endFreq?: number,
  ): void {
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq !== undefined) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + duration);
    }
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  public playClick(): void {
    this.tone(540, 0.055, "triangle", 0.08, 0, 720);
    this.vibrate(8);
  }

  public playSpinStart(): void {
    this.tone(240, 0.08, "sawtooth", 0.08, 0, 420);
    this.tone(360, 0.09, "triangle", 0.08, 0.05, 580);
    this.vibrate(14);
  }

  public playReelStop(reelIndex: number): void {
    // Classic mechanical thud + subtle ascending pitch per reel
    const base = 135 + reelIndex * 18;
    this.tone(base, 0.09, "sine", 0.16, 0, 72);
    this.tone(base * 2.2, 0.045, "square", 0.04, 0, base * 1.4);
    this.vibrate(10);
  }

  public playGoldBallLand(ballNumber: number): void {
    // Ascending +1.5 semitones per consecutive ball
    const semitones = Math.min(ballNumber - 1, 14) * 1.5;
    const freq = 523.25 * Math.pow(2, semitones / 12); // C5 base
    this.tone(freq, 0.18, "sine", 0.15, 0);
    this.tone(freq * 1.5, 0.22, "triangle", 0.1, 0.03);
    this.vibrate(18);
  }

  public playWildLand(wildNumber: number): void {
    const semitones = Math.min(wildNumber - 1, 6) * 2;
    const freq = 659.25 * Math.pow(2, semitones / 12); // E5 base
    this.tone(freq, 0.16, "triangle", 0.14, 0, freq * 1.25);
    this.tone(freq * 1.5, 0.2, "sine", 0.1, 0.04);
    this.vibrate(20);
  }

  public playAnticipation(): void {
    const notes = [330, 370, 415, 466, 523, 587];
    notes.forEach((n, idx) => {
      this.tone(n, 0.11, "sawtooth", 0.055, idx * 0.085, n * 1.04);
    });
  }

  public playBallLock(lockedCount: number): void {
    const semitones = Math.min(lockedCount, 15);
    const freq = 440 * Math.pow(2, semitones / 12);
    this.tone(freq, 0.14, "triangle", 0.15, 0);
    this.tone(freq * 2, 0.22, "sine", 0.1, 0.03);
    this.vibrate([14, 24, 18]);
  }

  public playWin(tier: "small" | "medium" | "big" | "jackpot"): void {
    if (tier === "small") {
      [523.25, 659.25, 783.99].forEach((f, i) => {
        this.tone(f, 0.14, "triangle", 0.11, i * 0.07);
      });
      this.vibrate(15);
      return;
    }

    if (tier === "medium") {
      [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
        this.tone(f, 0.18, "triangle", 0.13, i * 0.075);
        this.tone(f * 0.5, 0.18, "sine", 0.07, i * 0.075);
      });
      this.vibrate([18, 30, 22]);
      return;
    }

    if (tier === "big") {
      const notes = [523.25, 659.25, 783.99, 1046.5, 987.77, 1046.5, 1318.51];
      notes.forEach((f, i) => {
        this.tone(f, 0.22, "square", 0.07, i * 0.08);
        this.tone(f, 0.24, "triangle", 0.12, i * 0.08);
      });
      this.vibrate([25, 40, 25, 40, 35]);
      return;
    }

    // Jackpot fanfare
    const fanfare = [523.25, 659.25, 783.99, 1046.5, 783.99, 1046.5, 1318.51, 1567.98];
    fanfare.forEach((f, i) => {
      this.tone(f, 0.28, "sawtooth", 0.08, i * 0.09);
      this.tone(f * 0.5, 0.3, "triangle", 0.12, i * 0.09);
    });
    this.vibrate([35, 45, 35, 45, 60]);
  }

  public playBonusTrigger(kind: "hold-spin" | "free-games"): void {
    const notes =
      kind === "hold-spin"
        ? [440, 554.37, 659.25, 880, 1108.73]
        : [392, 493.88, 587.33, 783.99, 987.77, 1174.66];
    notes.forEach((f, i) => {
      this.tone(f, 0.24, "triangle", 0.14, i * 0.085);
      this.tone(f * 1.5, 0.18, "sine", 0.07, i * 0.085 + 0.02);
    });
    this.vibrate([30, 40, 40]);
  }
}

export const slotAudio = new SlotAudioEngine();
