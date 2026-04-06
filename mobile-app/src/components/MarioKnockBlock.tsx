import React, { useEffect, useRef, useState } from 'react';
import {
  View,
  Image,
  StyleSheet,
  Animated,
  useWindowDimensions,
  Platform,
} from 'react-native';
import { Text } from 'react-native-paper';
import {
  marioAnimationService,
  DistanceState,
  AnimationType,
} from '../services/marioAnimation';

interface MarioKnockBlockProps {
  distance: number; // meters
  onKnock?: () => void; // Callback when Mario successfully knocks
  distanceDisplay?: string;
}

const MarioKnockBlock: React.FC<MarioKnockBlockProps> = ({
  distance,
  onKnock,
  distanceDisplay,
}) => {
  const windowDimensions = useWindowDimensions();
  const [animationType, setAnimationType] = useState<AnimationType>('idle');
  const [distanceState, setDistanceState] = useState<DistanceState>('far');
  const marioYOffset = useRef(new Animated.Value(0)).current;
  const blockShakeOffset = useRef(new Animated.Value(0)).current;
  const knockPlayed = useRef(false);

  // Update animation based on distance
  useEffect(() => {
    const { animationType: newAnim, distanceState: newDist, shouldPlayKnockSound } =
      marioAnimationService.updateDistance(distance);

    setDistanceState(newDist);
    setAnimationType(newAnim);

    if (shouldPlayKnockSound) {
      knockPlayed.current = true;
      onKnock?.();

      // Trigger animations
      Animated.parallel([
        marioAnimationService.createJumpAnimation(),
        marioAnimationService.createShakeAnimation(),
      ]).start();
    }
  }, [distance, onKnock]);

  // Determine colors based on distance state
  const getStatusColor = () => {
    switch (distanceState) {
      case 'near':
        return '#4caf50'; // Green
      case 'medium':
        return '#ff9800'; // Orange
      case 'far':
        return '#f44336'; // Red
      default:
        return '#999';
    }
  };

  const getStatusMessage = () => {
    switch (distanceState) {
      case 'near':
        return '✓ Ready!';
      case 'medium':
        return '◐ Closer';
      case 'far':
        return '✗ Far';
      default:
        return '';
    }
  };

  const getMarioScale = () => {
    // Slightly scale Mario based on distance (perspective effect)
    switch (distanceState) {
      case 'near':
        return 1.1;
      case 'medium':
        return 1.0;
      case 'far':
        return 0.9;
      default:
        return 1.0;
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.animationArea}>
        {/* Mario Sprite */}
        <Animated.View
          style={[
            styles.marioContainer,
            {
              transform: [
                { translateY: marioYOffset },
                { scale: getMarioScale() },
              ],
            },
          ]}
        >
          <View style={styles.marioPlaceholder}>
            <Text style={styles.marioEmoji}>🍄</Text>
          </View>
          {/* Note: actual Mario PNG will be loaded from assets/sprites/mario.png by user */}
        </Animated.View>

        {/* Question Block */}
        <Animated.View
          style={[
            styles.blockContainer,
            {
              transform: [{ translateX: blockShakeOffset }],
            },
          ]}
        >
          <View
            style={[
              styles.questionBlock,
              {
                borderColor: getStatusColor(),
                borderWidth: distanceState === 'near' ? 3 : 2,
              },
            ]}
          >
            <Text style={styles.blockText}>?</Text>
          </View>
        </Animated.View>
      </View>

      {/* Status Display */}
      <View style={styles.statusContainer}>
        <Text
          style={[
            styles.statusMessage,
            { color: getStatusColor() },
          ]}
        >
          {getStatusMessage()}
        </Text>
        {distanceDisplay && (
          <Text style={styles.distanceText}>{distanceDisplay}</Text>
        )}
      </View>

      {/* Distance Indicator Bar */}
      <View style={styles.distanceBar}>
        <View
          style={[
            styles.distanceBarFill,
            {
              width: `${Math.max(0, Math.min(100, (1 - Math.min(distance, 10) / 10) * 100))}%`,
              backgroundColor: getStatusColor(),
            },
          ]}
        />
      </View>

      {/* Animation Debug Info (optional, disable in production) */}
      {__DEV__ && (
        <View style={styles.debugInfo}>
          <Text style={styles.debugText}>
            Dist: {distance.toFixed(2)}m | State: {distanceState}
          </Text>
          <Text style={styles.debugText}>
            Anim: {animationType}
          </Text>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 20,
    backgroundColor: '#f0f4f8',
    borderRadius: 12,
    marginVertical: 16,
  },

  animationArea: {
    width: '100%',
    height: 200,
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 20,
    position: 'relative',
  },

  marioContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    width: 60,
    height: 60,
  },

  marioPlaceholder: {
    width: 60,
    height: 60,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 30,
    backgroundColor: '#ffcc00',
    borderWidth: 2,
    borderColor: '#ff6b00',
  },

  marioEmoji: {
    fontSize: 40,
  },

  blockContainer: {
    alignItems: 'center',
    justifyContent: 'center',
  },

  questionBlock: {
    width: 70,
    height: 70,
    backgroundColor: '#ff6b00',
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 5,
  },

  blockText: {
    fontSize: 48,
    fontWeight: 'bold',
    color: '#fff',
  },

  statusContainer: {
    alignItems: 'center',
    marginTop: 16,
    marginBottom: 8,
  },

  statusMessage: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 4,
  },

  distanceText: {
    fontSize: 12,
    color: '#666',
  },

  distanceBar: {
    width: '90%',
    height: 8,
    backgroundColor: '#e0e0e0',
    borderRadius: 4,
    overflow: 'hidden',
    marginBottom: 12,
  },

  distanceBarFill: {
    height: 8,
    borderRadius: 4,
    transitionDuration: '300ms',
  },

  debugInfo: {
    marginTop: 12,
    padding: 8,
    backgroundColor: '#f5f5f5',
    borderRadius: 4,
    width: '90%',
    borderLeftWidth: 3,
    borderLeftColor: '#666',
  },

  debugText: {
    fontSize: 10,
    color: '#666',
    fontFamily: Platform.OS === 'ios' ? 'Courier New' : 'monospace',
  },
});

export default MarioKnockBlock;
