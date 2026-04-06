import { Animated } from 'react-native';

export type DistanceState = 'far' | 'medium' | 'near';
export type AnimationType = 'idle' | 'approach' | 'knock' | 'jump';

interface MarioAnimationConfig {
  distance: number;
  isKnocking: boolean;
}

/**
 * MarioAnimationService manages the Mario sprite animations
 * based on distance from ESP32 device
 */
class MarioAnimationService {
  private distanceState: DistanceState = 'far';
  private currentAnimation: AnimationType = 'idle';
  private knockTriggerTime: number | null = null;

  // Distance thresholds (meters)
  private readonly THRESHOLD_NEAR = 1.0; // <= 1m
  private readonly THRESHOLD_MEDIUM = 5.0; // 1-5m
  private readonly KNOCK_ANIMATION_DURATION = 600; // milliseconds
  private readonly KNOCK_SOUND_PLAY_TIME = 300; // ms into animation

  constructor() {
    this.reset();
  }

  /**
   * Update animation state based on new distance
   * Returns the new animation type and distance state
   */
  updateDistance(distance: number): {
    animationType: AnimationType;
    distanceState: DistanceState;
    shouldPlayKnockSound: boolean;
  } {
    const previousState = this.distanceState;
    const newDistanceState = this.calculateDistanceState(distance);
    this.distanceState = newDistanceState;

    let shouldPlayKnockSound = false;
    let newAnimation: AnimationType = 'idle';

    // Determine animation based on distance state
    switch (newDistanceState) {
      case 'far':
        newAnimation = 'idle';
        break;

      case 'medium':
        newAnimation = 'approach';
        break;

      case 'near':
        // Only trigger knock if transitioning from far/medium to near
        if (previousState !== 'near') {
          newAnimation = 'knock';
          this.knockTriggerTime = Date.now();
          shouldPlayKnockSound = true;
        } else {
          // Already near, stay in near state
          newAnimation = 'knock';
        }
        break;
    }

    this.currentAnimation = newAnimation;
    return {
      animationType: newAnimation,
      distanceState: newDistanceState,
      shouldPlayKnockSound,
    };
  }

  /**
   * Calculate distance state category
   */
  private calculateDistanceState(distance: number): DistanceState {
    if (distance <= this.THRESHOLD_NEAR) {
      return 'near';
    } else if (distance <= this.THRESHOLD_MEDIUM) {
      return 'medium';
    } else {
      return 'far';
    }
  }

  /**
   * Get animation frame index for sprite sheet
   * Assuming sprite sheet format with multiple rows for different animations
   */
  getAnimationFrame(animationType: AnimationType, elapsedTime: number): number {
    const frameIndex = Math.floor((elapsedTime % this.KNOCK_ANIMATION_DURATION) / 150);

    switch (animationType) {
      case 'idle':
        // Idle animation: frames 0-1 (breathing effect)
        return frameIndex % 2;

      case 'approach':
        // Approach animation: frames 2-5 (walking)
        return 2 + (frameIndex % 4);

      case 'knock':
        // Knock animation: frames 6-10 (jump and hit)
        return Math.min(6 + frameIndex, 10);

      case 'jump':
        // Jump animation: frames 11-14
        return 11 + Math.min(frameIndex, 3);

      default:
        return 0;
    }
  }

  /**
   * Get Mario's Y position offset for animation
   * Used to create jumping/bouncing effect
   */
  getMarioYOffset(animationType: AnimationType, elapsedTime: number): number {
    if (animationType !== 'knock') {
      return 0;
    }

    // Knock animation: Mario jumps up then back down
    const animationProgress = (elapsedTime % this.KNOCK_ANIMATION_DURATION) / this.KNOCK_ANIMATION_DURATION;
    const jumpHeight = 30; // pixels

    // Parabolic jump curve
    const yOffset = Math.sin(animationProgress * Math.PI) * jumpHeight;
    return -yOffset; // Negative because screen coordinates go down
  }

  /**
   * Get question block shake offset for animation
   */
  getBlockShakeOffset(distanceState: DistanceState, elapsedTime: number): number {
    if (distanceState === 'far') {
      return 0;
    }

    if (distanceState === 'medium') {
      // Subtle shake when approaching
      const shake = Math.sin((elapsedTime / 100) * Math.PI) * 2;
      return shake;
    }

    if (distanceState === 'near') {
      // More intense shake when near (just before knock)
      const shake = Math.sin((elapsedTime / 50) * Math.PI) * 4;
      return shake;
    }

    return 0;
  }

  /**
   * Check if sound should play at this point in the animation
   */
  shouldPlaySound(animationType: AnimationType, elapsedTime: number): boolean {
    if (animationType !== 'knock') {
      return false;
    }

    const timeInKnock = elapsedTime % this.KNOCK_ANIMATION_DURATION;
    return (
      timeInKnock >= this.KNOCK_SOUND_PLAY_TIME &&
      timeInKnock < this.KNOCK_SOUND_PLAY_TIME + 50 // 50ms window
    );
  }

  /**
   * Check if animation is complete
   */
  isAnimationComplete(animationType: AnimationType, elapsedTime: number): boolean {
    if (animationType === 'knock' && this.knockTriggerTime) {
      return Date.now() - this.knockTriggerTime > this.KNOCK_ANIMATION_DURATION;
    }
    return false;
  }

  /**
   * Get current animation state
   */
  getAnimationState() {
    return {
      animation: this.currentAnimation,
      distanceState: this.distanceState,
    };
  }

  /**
   * Reset animation to idle state
   */
  reset(): void {
    this.distanceState = 'far';
    this.currentAnimation = 'idle';
    this.knockTriggerTime = null;
  }

  /**
   * Create animated value for smooth transitions
   */
  createAnimatedValue(initialValue: number = 0): Animated.Value {
    return new Animated.Value(initialValue);
  }

  /**
   * Create animation for Mario Y offset (jumping)
   */
  createJumpAnimation(): Animated.CompositeAnimation {
    const jumpValue = this.createAnimatedValue(0);

    return Animated.sequence([
      Animated.timing(jumpValue, {
        toValue: -30,
        duration: 200,
        useNativeDriver: true,
      }),
      Animated.timing(jumpValue, {
        toValue: 0,
        duration: 200,
        useNativeDriver: true,
      }),
    ]);
  }

  /**
   * Create shake animation for question block
   */
  createShakeAnimation(): Animated.CompositeAnimation {
    const shakeValue = this.createAnimatedValue(0);

    return Animated.sequence([
      Animated.timing(shakeValue, {
        toValue: -4,
        duration: 50,
        useNativeDriver: true,
      }),
      Animated.timing(shakeValue, {
        toValue: 4,
        duration: 50,
        useNativeDriver: true,
      }),
      Animated.timing(shakeValue, {
        toValue: -4,
        duration: 50,
        useNativeDriver: true,
      }),
      Animated.timing(shakeValue, {
        toValue: 0,
        duration: 50,
        useNativeDriver: true,
      }),
    ]);
  }
}

export default MarioAnimationService;
export const marioAnimationService = new MarioAnimationService();
