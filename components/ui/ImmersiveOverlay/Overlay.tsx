/**
 * Overlay — Full-screen animated layer containing the Skia gradient
 * and an optional content component rendered on top with 3D transforms.
 *
 * Perf notes:
 * - Skia Canvas lazily mounted (only when isActive — saves GPU surfaces)
 * - Content rendered only when contentComponent is non-null
 * - pointerEvents toggled via JS state (not animated — only changes 2× per cycle)
 */

import React, { useCallback, useLayoutEffect } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useShallow } from 'zustand/react/shallow';
import Animated, {
  useAnimatedStyle,
  interpolate,
  SharedValue,
} from 'react-native-reanimated';

import { useImmersiveOverlayStore } from '@/store/immersiveOverlayStore';
import { colors, spacing } from '@/constants/theme';

import { Gradient } from './Gradient';

// ─── Types ──────────────────────────────────────────────────────────────────

interface OverlayProps {
  progress: SharedValue<number>;
  breathe: SharedValue<number>;
  /** Prepared controls appear after the transition; generic content fades in. */
  contentReveal: SharedValue<number>;
  cycleId: number | null;
  mountContent: boolean;
  prepareContent: boolean;
  entranceFinished: boolean;
  contentVisible: boolean;
  contentActive: boolean;
  onLayerLayout: (cycleId: number) => void;
  onSceneReady: (cycleId: number) => void;
  onContentMounted: (cycleId: number) => void;
  onContentLayout: (cycleId: number) => void;
  onPreparedReady: (cycleId: number, ready: boolean) => void;
  onPendingCancel: (cycleId: number) => void;
}

// ─── Content sub-component ─────────────────────────────────────────────────

const Content: React.FC<{
  reveal: SharedValue<number>;
  contentComponent: React.ReactNode;
  prepared: boolean;
  onMounted: () => void;
}> = React.memo(function Content({ reveal, contentComponent, prepared, onMounted }) {
  useLayoutEffect(onMounted, [onMounted]);
  // Prepared controls never wait for the preview's native readiness.
  const animatedStyles = useAnimatedStyle(() => prepared ? {opacity: reveal.value} : ({
    opacity: reveal.value,
    transform: [{ scale: interpolate(reveal.value, [0, 1], [1.03, 1]) }],
  }));

  return (
    <Animated.View style={[styles.content, animatedStyles]}>{contentComponent}</Animated.View>
  );
});

// ─── Component ──────────────────────────────────────────────────────────────

const Overlay: React.FC<OverlayProps> = React.memo(function Overlay({
  progress,
  breathe,
  contentReveal,
  cycleId,
  mountContent,
  prepareContent,
  entranceFinished,
  contentVisible,
  contentActive,
  onLayerLayout,
  onSceneReady,
  onContentMounted,
  onContentLayout,
  onPreparedReady,
  onPendingCancel,
}) {
  const { contentComponent, preparedContent, isActive } = useImmersiveOverlayStore(useShallow(
    (state) => ({ contentComponent: state.contentComponent, preparedContent: state.preparedContent, isActive: state.isActive })
  ));
  const handleSceneReady = useCallback(() => {
    if (cycleId !== null) onSceneReady(cycleId);
  }, [cycleId, onSceneReady]);
  const handleContentMounted = useCallback(() => {
    if (cycleId !== null) onContentMounted(cycleId);
  }, [cycleId, onContentMounted]);
  const handlePreparedReady = useCallback((ready: boolean) => {
    if (cycleId !== null) onPreparedReady(cycleId, ready);
  }, [cycleId, onPreparedReady]);

  const containerStyle = useAnimatedStyle(() => {
    const opacity = interpolate(progress.value, [0, 0.15, 1], [0, 1, 1]);
    return {
      opacity,
      zIndex: progress.value > 0.01 ? 1000 : -1,
    };
  });

  return (
    <Animated.View
      style={[styles.container, containerStyle]}
      pointerEvents={isActive ? 'auto' : 'none'}
    >
      {isActive && cycleId !== null && (
        <Animated.View
          key={cycleId}
          testID="immersive-overlay-layer"
          collapsable={false}
          style={StyleSheet.absoluteFill}
          onLayout={() => onLayerLayout(cycleId)}
        >
          <Gradient progress={progress} breathe={breathe} onSceneReady={handleSceneReady} />

          {(mountContent && contentComponent != null || prepareContent && preparedContent != null) && (
            <Animated.View
              testID="immersive-overlay-content"
              style={[StyleSheet.absoluteFill, styles.contentLayer]}
              onLayout={() => onContentLayout(cycleId)}
              pointerEvents={preparedContent && !contentVisible ? 'none' : 'auto'}
              accessibilityElementsHidden={!!preparedContent && !contentVisible}
              importantForAccessibility={preparedContent && !contentVisible ? 'no-hide-descendants' : 'auto'}
            >
              <Content
                reveal={contentReveal}
                prepared={preparedContent != null}
                contentComponent={preparedContent ? preparedContent({
                  entranceFinished,
                  visible: contentVisible,
                  active: contentActive,
                  onReady: handlePreparedReady,
                }) : contentComponent}
                onMounted={handleContentMounted}
              />
            </Animated.View>
          )}

          {(contentComponent == null && preparedContent == null || preparedContent != null && !contentVisible) && (
            <SafeAreaView edges={['top']} style={styles.pendingLayer} pointerEvents="box-none">
              <View style={styles.pendingControls}>
                <Pressable
                  style={styles.pendingClose}
                  testID="immersive-overlay-cancel"
                  accessibilityRole="button"
                  accessibilityLabel="Fermer la vente"
                  onPress={() => onPendingCancel(cycleId)}
                >
                  <Ionicons name="close" size={spacing.md + spacing.xs} color={colors.charcoal} />
                </Pressable>
              </View>
            </SafeAreaView>
          )}
        </Animated.View>
      )}
    </Animated.View>
  );
});

// ─── Styles ─────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  container: {
    ...StyleSheet.absoluteFill,
    zIndex: 1000,
  },
  contentLayer: {
    zIndex: 1001,
  },
  content: {
    flex: 1,
  },
  pendingLayer: {
    ...StyleSheet.absoluteFill,
    zIndex: 1001,
  },
  pendingControls: {
    alignSelf: 'flex-start',
    marginTop: spacing.sm,
    marginLeft: spacing.md + spacing.xs,
  },
  pendingClose: {
    padding: spacing.sm,
  },
});

export { Overlay };
