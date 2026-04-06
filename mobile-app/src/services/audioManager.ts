import Sound from 'react-native-sound';

// Enable playback in silence mode
Sound.setCategory('Playback');

interface AudioFile {
  id: string;
  filename: string;
  instance: Sound | null;
}

/**
 * AudioManager - Singleton service for managing app audio/sound effects
 * Handles lifecycle of sound files and provides convenience methods for playing audio
 */
class AudioManager {
  private static instance: AudioManager;
  private sounds: Map<string, AudioFile> = new Map();
  private isInitialized: boolean = false;

  private constructor() {}

  /**
   * Get singleton instance of AudioManager
   */
  static getInstance(): AudioManager {
    if (!AudioManager.instance) {
      AudioManager.instance = new AudioManager();
    }
    return AudioManager.instance;
  }

  /**
   * Initialize and preload all sound files
   * Should be called once during app startup
   */
  async initialize(): Promise<void> {
    if (this.isInitialized) return;

    try {
      await this.loadSound('knock', 'knock.mp3');
      await this.loadSound('coinEarn', 'coin_earn.mp3');
      await this.loadSound('coinRedeem', 'coin_redeem.mp3');
      this.isInitialized = true;
      console.log('[AudioManager] Sound files preloaded successfully');
    } catch (error) {
      console.warn('[AudioManager] Failed to preload sounds:', error);
      // Continue anyway - sounds will fail gracefully if not available
      this.isInitialized = true;
    }
  }

  /**
   * Load a single sound file
   * @param id - Unique identifier for the sound
   * @param filename - Name of the audio file (e.g., 'knock.mp3')
   */
  private loadSound(id: string, filename: string): Promise<void> {
    return new Promise((resolve, reject) => {
      const sound = new Sound(filename, Sound.MAIN_BUNDLE, (error) => {
        if (error) {
          console.warn(`[AudioManager] Failed to load ${filename}:`, error);
          this.sounds.set(id, { id, filename, instance: null });
          reject(error);
        } else {
          this.sounds.set(id, { id, filename, instance: sound });
          console.log(`[AudioManager] Loaded ${filename}`);
          resolve();
        }
      });
    });
  }

  /**
   * Play knock sound (Mario block interaction)
   */
  async playKnock(): Promise<void> {
    await this.playSound('knock');
  }

  /**
   * Play coin earn sound (attendance/reward)
   */
  async playCoinEarn(): Promise<void> {
    await this.playSound('coinEarn');
  }

  /**
   * Play coin redeem sound (coin shop purchase)
   */
  async playCoinRedeem(): Promise<void> {
    await this.playSound('coinRedeem');
  }

  /**
   * Play a sound by ID
   * @param id - Sound identifier previously loaded
   */
  async playSound(id: string): Promise<void> {
    const audioFile = this.sounds.get(id);

    if (!audioFile) {
      console.warn(`[AudioManager] Sound "${id}" not found`);
      return;
    }

    if (!audioFile.instance) {
      console.debug(`[AudioManager] Sound "${id}" not loaded, skipping`);
      return;
    }

    try {
      // Stop and reset if already playing
      audioFile.instance.stop(() => {
        audioFile.instance?.play((success) => {
          if (!success) {
            console.warn(`[AudioManager] Failed to play sound "${id}"`);
          }
        });
      });
    } catch (error) {
      console.warn(`[AudioManager] Error playing sound "${id}":`, error);
    }
  }

  /**
   * Stop a specific sound
   * @param id - Sound identifier
   */
  stopSound(id: string): void {
    const audioFile = this.sounds.get(id);
    if (audioFile?.instance) {
      audioFile.instance.stop();
    }
  }

  /**
   * Stop all sounds
   */
  stopAll(): void {
    this.sounds.forEach((audioFile) => {
      if (audioFile.instance) {
        audioFile.instance.stop();
      }
    });
  }

  /**
   * Release all sound resources (call on app cleanup)
   */
  destroy(): void {
    this.stopAll();
    this.sounds.forEach((audioFile) => {
      if (audioFile.instance) {
        audioFile.instance.release();
      }
    });
    this.sounds.clear();
    this.isInitialized = false;
  }
}

// Export singleton instance
export const audioManager = AudioManager.getInstance();
export default audioManager;
