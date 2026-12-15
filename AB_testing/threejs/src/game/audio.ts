/**
 * AudioEngine backed by real ElevenLabs .ogg files in ./assets/audio/bgm/ and ./assets/audio/sfx/.
 * Handles browser autoplay unlock cleanly and exposes independent BGM / SFX mute toggles.
 */
export class AudioEngine {
  public bgmMuted = false;
  public sfxMuted = false;

  private unlocked = false;
  private bgmEl: HTMLAudioElement | null = null;
  private ambEl: HTMLAudioElement | null = null;
  private currentBgmUrl = '';
  private sfxCache = new Map<string, HTMLAudioElement[]>();

  public unlock(): void {
    if (this.unlocked) return;
    this.unlocked = true;
    if (this.currentBgmUrl && !this.bgmMuted) {
      this.playBgm(this.currentBgmUrl);
    }
    this.startAmbience();
  }

  public startAmbience(): void {
    if (!this.unlocked) return;
    if (!this.ambEl) {
      this.ambEl = new Audio('./assets/audio/bgm/amb_indian_street.ogg');
      this.ambEl.loop = true;
      this.ambEl.volume = 0.16;
    }
    if (!this.bgmMuted && this.ambEl.paused) {
      this.ambEl.play().catch(() => {});
    }
  }

  public playBgm(url: string): void {
    this.currentBgmUrl = url;
    if (!this.unlocked) return;
    if (this.bgmEl && this.bgmEl.dataset.src === url) {
      if (!this.bgmMuted && this.bgmEl.paused) {
        this.bgmEl.play().catch(() => {});
      }
      return;
    }
    if (this.bgmEl) {
      this.bgmEl.pause();
    }
    const audio = new Audio(url);
    audio.dataset.src = url;
    audio.loop = true;
    audio.volume = this.bgmMuted ? 0 : 0.34;
    this.bgmEl = audio;
    if (!this.bgmMuted) {
      audio.play().catch(() => {});
    }
  }

  public pauseAll(): void {
    this.bgmEl?.pause();
    this.ambEl?.pause();
  }

  public resumeAll(): void {
    if (!this.unlocked || this.bgmMuted) return;
    this.bgmEl?.play().catch(() => {});
    this.ambEl?.play().catch(() => {});
  }

  public toggleBgmMute(): boolean {
    this.bgmMuted = !this.bgmMuted;
    if (this.bgmEl) {
      this.bgmEl.volume = this.bgmMuted ? 0 : 0.34;
      if (this.bgmMuted) this.bgmEl.pause();
      else if (this.unlocked) this.bgmEl.play().catch(() => {});
    }
    if (this.ambEl) {
      this.ambEl.volume = this.bgmMuted ? 0 : 0.16;
      if (this.bgmMuted) this.ambEl.pause();
      else if (this.unlocked) this.ambEl.play().catch(() => {});
    }
    return this.bgmMuted;
  }

  public toggleSfxMute(): boolean {
    this.sfxMuted = !this.sfxMuted;
    return this.sfxMuted;
  }

  public playSfx(name: string, volume = 0.65): void {
    if (this.sfxMuted || !this.unlocked) return;
    const url = `./assets/audio/sfx/${name}.ogg`;
    let pool = this.sfxCache.get(url);
    if (!pool) {
      pool = [];
      this.sfxCache.set(url, pool);
    }
    let player = pool.find((a) => a.paused || a.ended);
    if (!player) {
      if (pool.length < 4) {
        player = new Audio(url);
        pool.push(player);
      } else {
        player = pool[0];
        player.currentTime = 0;
      }
    }
    player.volume = Math.min(1, Math.max(0, volume));
    player.playbackRate = 0.94 + Math.random() * 0.12;
    player.play().catch(() => {});
  }
}
