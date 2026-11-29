/**
 * ImmersiveOverlay — Wrapper that adds a full-screen immersive transition
 *
 * Wraps children (typically <Tabs>) and overlays an animated Skia gradient
 * when the sell flow is triggered. The children receive a "warp" transform
 * (perspective fold) during the animation for an immersive feel.
 *
 * Usage:
 *   <ImmersiveOverlay>
 *     <Tabs ... />
 *   </ImmersiveOverlay>
 *
 * Trigger:
 *   useImmersiveOverlay().immerse()   — starts the overlay animation
 *   useImmersiveOverlay().dismiss()   — reverses + hides the overlay
 */

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { AppState, StyleSheet } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withSequence,
  withRepeat,
  Easing,
  cancelAnimation,
  interpolate,
} from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';

import { getAuthSessionGeneration, useAuthStore } from '@/store/authStore';

import {
  useImmersiveOverlayStore,
  type ImmerseOptions,
  type DismissOptions,
  type ImmersivePreparedContent,
} from '@/store/immersiveOverlayStore';

import { Overlay } from './Overlay';
import {
  ENTERING_TIME,
  EXITING_TIME,
  CONTENT_REVEAL_TIME,
} from './constants';

// ─── Types ──────────────────────────────────────────────────────────────────

interface ImmersiveOverlayProps {
  children: React.ReactNode;
}

interface OverlayCycle {
  id: number;
  generation: number;
  uid: string | null;
  phase: 'layout' | 'entering' | 'content-layout' | 'revealing' | 'ready' | 'closing';
  layerReady: boolean;
  sceneReady: boolean;
  contentMounted: boolean;
  prepared: boolean;
  entranceFinished: boolean;
  closingGeneration?: number;
  isCurrent?: () => boolean;
  revalidatePrepared?: (generation: number) => boolean;
  onDismiss?: () => void;
  onDismissed?: () => void;
}

// ─── Custom easing curves ───────────────────────────────────────────────────

const EASE_IN_OUT = Easing.bezier(0.65, 0, 0.35, 1);
const EASE_OUT_EXPO = Easing.bezier(0.22, 1, 0.36, 1);
// ─── Hook: useImmersiveOverlay ──────────────────────────────────────────────

/**
 * Returns `immerse()` and `dismiss()` to control the overlay.
 *
 * `immerse(opts?)` triggers the entrance animation. Pass
 * `{ component: <MyContent /> }` to render content inside the overlay.
 *
 * `dismiss(opts?)` reverses the animation and clears the content. Pass
 * `{ onDismissed }` to run code once the collapse animation has fully
 * finished (e.g. trigger navigation precisely at the end of the exit).
 *
 * The triggers live in `immersiveOverlayStore` (registered by the mounted
 * overlay) — reading them via `getState()` keeps a single source of truth
 * and avoids the optional-chaining race of module-level globals.
 */
export function useImmersiveOverlay() {
  return {
    immerse: useCallback((opts?: ImmerseOptions) => {
      return useImmersiveOverlayStore.getState().immerse?.(opts) ?? null;
    }, []),
    dismiss: useCallback((opts?: DismissOptions) => {
      useImmersiveOverlayStore.getState().dismiss?.(opts);
    }, []),
  };
}

// ─── Component ──────────────────────────────────────────────────────────────

const ImmersiveOverlay: React.FC<ImmersiveOverlayProps> = React.memo(
  function ImmersiveOverlay({ children }) {
    const { activate, deactivate, setCallbacks, clearCallbacks } =
      useImmersiveOverlayStore.getState();

    // ── SharedValues ──
    /** Overlay visibility: 0 = hidden, 1 = fully shown */
    const overlayProgress = useSharedValue(0);

    /** Warp effect on children: 0 = normal, 1 = fully warped */
    const warpProgress = useSharedValue(0);

    /** Breathing loop for background circles */
    const breathe = useSharedValue(0);

    /**
     * Prepared controls appear after the bounded transition; only the native
     * camera preview owns readiness. Generic content keeps its usual reveal.
     */
    const contentReveal = useSharedValue(0);
    const entranceDeadline = useRef<ReturnType<typeof setTimeout> | null>(null);

    const isMounted = useRef(true);
    const nextCycleId = useRef(0);
    const activeCycle = useRef<OverlayCycle | null>(null);
    const [renderCycle, setRenderCycle] = useState<{
      id: number;
      mountContent: boolean;
      prepareContent: boolean;
      entranceFinished: boolean;
      visible: boolean;
      active: boolean;
    } | null>(null);

    const resetAnimations = useCallback(() => {
      if (entranceDeadline.current) clearTimeout(entranceDeadline.current);
      entranceDeadline.current = null;
      cancelAnimation(overlayProgress);
      cancelAnimation(warpProgress);
      cancelAnimation(breathe);
      cancelAnimation(contentReveal);
      overlayProgress.set(0);
      warpProgress.set(0);
      breathe.set(0);
      contentReveal.set(0);
    }, [overlayProgress, warpProgress, breathe, contentReveal]);

    const invalidateCycle = useCallback(() => {
      const cycle = activeCycle.current;
      activeCycle.current = null;
      resetAnimations();
      if (isMounted.current) setRenderCycle(null);
      cycle?.onDismiss?.();
    }, [resetAnimations]);

    const getCurrentCycle = useCallback((id: number) => {
      const cycle = activeCycle.current;
      if (!isMounted.current || !cycle || cycle.id !== id) return null;
      const generation = getAuthSessionGeneration();
      const opening = (!cycle.contentMounted || !cycle.entranceFinished) && cycle.phase !== 'closing';
      const preparedCurrent = cycle.prepared && cycle.phase !== 'closing' && cycle.revalidatePrepared
        ? cycle.revalidatePrepared(generation) : null;
      if (!useImmersiveOverlayStore.getState().isActive ||
          cycle.uid !== useAuthStore.getState().authenticatedUid ||
          preparedCurrent === false ||
          (opening && preparedCurrent !== true && (cycle.generation !== generation || (cycle.isCurrent && !cycle.isCurrent()))) ||
          (cycle.phase === 'closing' && cycle.closingGeneration !== generation)) {
        invalidateCycle();
        deactivate();
        return null;
      }
      return cycle;
    }, [deactivate, invalidateCycle]);

    // ── Breathing animation — runs while overlay is visible ──
    const startBreathing = useCallback(() => {
      breathe.set(0);
      breathe.set(withRepeat(
        withTiming(1, { duration: 7500, easing: Easing.inOut(Easing.ease) }),
        -1, // infinite
        true // reverse
      ));
    }, [breathe]);

    // ── Immerse (entrance) ──
    const immerse = useCallback(
      (opts?: ImmerseOptions) => {
        if (!isMounted.current || (opts?.isCurrent && !opts.isCurrent())) return null;
        // Reset before mounting a new surface, including a rapid reopen during
        // exit. The previous surface's callbacks can never advance this cycle.
        invalidateCycle();
        const id = ++nextCycleId.current;
        activeCycle.current = {
          id,
          generation: getAuthSessionGeneration(),
          uid: useAuthStore.getState().authenticatedUid,
          phase: 'layout',
          layerReady: false,
          sceneReady: false,
          contentMounted: false,
          prepared: false,
          entranceFinished: false,
          isCurrent: opts?.isCurrent,
          revalidatePrepared: opts?.revalidatePrepared,
          onDismiss: opts?.onDismiss,
        };
        setRenderCycle({ id, mountContent: false, prepareContent: false, entranceFinished: false, visible: false, active: true });
        activate(opts?.component);
        return {
          isCurrent: () => {
            const cycle = getCurrentCycle(id);
            return !!cycle && cycle.phase !== 'closing';
          },
          setContent: (component: React.ReactNode) => {
            const cycle = getCurrentCycle(id);
            if (!cycle || cycle.phase === 'closing' || cycle.contentMounted) return false;
            cycle.prepared = false;
            useImmersiveOverlayStore.getState().setContent(component);
            return true;
          },
          prepareContent: (render: ImmersivePreparedContent) => {
            const cycle = getCurrentCycle(id);
            if (!cycle || cycle.phase === 'closing' || cycle.contentMounted) return false;
            cycle.prepared = true;
            // A late admission still shows its screen immediately. Camera
            // readiness only enables its shutter, never the whole surface.
            if (cycle.entranceFinished) {
              cycle.phase = 'ready';
              contentReveal.set(1);
              setRenderCycle(previous => previous?.id === id ? {...previous, prepareContent: true, visible: true} : previous);
            }
            useImmersiveOverlayStore.getState().setPreparedContent(render);
            return true;
          },
          dismiss: (options?: DismissOptions) => {
            const cycle = getCurrentCycle(id);
            if (cycle && cycle.phase !== 'closing') useImmersiveOverlayStore.getState().dismiss?.(options);
          },
        };
      },
      [activate, invalidateCycle, getCurrentCycle, contentReveal]
    );

    const finishEntrance = useCallback((id: number) => {
      const cycle = getCurrentCycle(id);
      if (cycle?.phase !== 'entering') return;
      if (entranceDeadline.current) clearTimeout(entranceDeadline.current);
      entranceDeadline.current = null;
      cycle.phase = cycle.prepared ? 'ready' : 'content-layout';
      cycle.entranceFinished = true;
      cancelAnimation(overlayProgress);
      overlayProgress.set(1);
      if (cycle.prepared) contentReveal.set(1);
      setRenderCycle(previous => previous?.id === id ? {
        ...previous, mountContent: true, entranceFinished: true, visible: cycle.prepared,
      } : previous);
    }, [getCurrentCycle, contentReveal, overlayProgress]);

    const startEntrance = useCallback((id: number) => {
      const cycle = getCurrentCycle(id);
      if (cycle?.phase !== 'layout' || !cycle.layerReady) return;
      cycle.phase = 'entering';
      // The transition is decorative and bounded. A dropped UI-thread
      // completion must not leave the permission/close controls hidden.
      entranceDeadline.current = setTimeout(() => finishEntrance(id), ENTERING_TIME);
      startBreathing();
      if (cycle.prepared) contentReveal.set(withTiming(1, {
        duration: ENTERING_TIME,
        easing: EASE_OUT_EXPO,
      }));
      overlayProgress.set(withTiming(1, {
        duration: ENTERING_TIME,
        easing: EASE_IN_OUT,
      }, (finished) => {
        if (finished) scheduleOnRN(finishEntrance, id);
      }));
      warpProgress.set(withSequence(
        withTiming(1, { duration: 300, easing: EASE_IN_OUT }),
        withTiming(0, { duration: 1500, easing: EASE_OUT_EXPO })
      ));
      // Start preparation behind the transition; the decorative Skia scene
      // may commit separately and must never hold the camera screen hostage.
      setRenderCycle(previous => previous?.id === id ? {...previous, prepareContent: true} : previous);
    }, [getCurrentCycle, startBreathing, overlayProgress, warpProgress, finishEntrance, contentReveal]);

    const handleLayerLayout = useCallback((id: number) => {
      const cycle = getCurrentCycle(id);
      if (cycle?.phase !== 'layout') return;
      cycle.layerReady = true;
      startEntrance(id);
    }, [getCurrentCycle, startEntrance]);

    const handleSceneReady = useCallback((id: number) => {
      const cycle = getCurrentCycle(id);
      if (cycle?.phase !== 'layout') return;
      cycle.sceneReady = true;
      startEntrance(id);
    }, [getCurrentCycle, startEntrance]);

    const handleContentMounted = useCallback((id: number) => {
      const cycle = getCurrentCycle(id);
      if (cycle && (cycle.phase === 'content-layout' || cycle.prepared && cycle.phase !== 'closing')) {
        cycle.contentMounted = true;
      }
    }, [getCurrentCycle]);

    const handlePreparedReady = useCallback((id: number, _ready: boolean) => {
      // Keep stale callbacks scoped to their opener; readiness is owned by
      // the capture screen and never hides its controls.
      getCurrentCycle(id);
    }, [getCurrentCycle]);

    const finishReveal = useCallback((id: number) => {
      const cycle = getCurrentCycle(id);
      if (cycle?.phase === 'revealing') cycle.phase = 'ready';
    }, [getCurrentCycle]);

    const handleContentLayout = useCallback((id: number) => {
      const cycle = getCurrentCycle(id);
      if (cycle?.prepared && cycle.phase !== 'closing') {
        return;
      }
      if (cycle?.phase !== 'content-layout') return;
      cycle.phase = 'revealing';
      contentReveal.set(withTiming(1, {
        duration: CONTENT_REVEAL_TIME,
        easing: EASE_OUT_EXPO,
      }, (finished) => {
        if (finished) scheduleOnRN(finishReveal, id);
      }));
    }, [getCurrentCycle, contentReveal, finishReveal]);

    const finishDismiss = useCallback((id: number) => {
      const cycle = getCurrentCycle(id);
      if (cycle?.phase !== 'closing') return;
      const onDismissed = cycle.onDismissed;
      invalidateCycle();
      deactivate();
      onDismissed?.();
    }, [getCurrentCycle, invalidateCycle, deactivate]);

    // ── Dismiss (exit) ──
    const dismiss = useCallback(
      (opts?: DismissOptions) => {
        const current = activeCycle.current;
        if (!current) return;
        const cycle = getCurrentCycle(current.id);
        if (!cycle || cycle.phase === 'closing') return;
        cycle.phase = 'closing';
        if (entranceDeadline.current) clearTimeout(entranceDeadline.current);
        entranceDeadline.current = null;
        setRenderCycle(previous => previous?.id === cycle.id ? {...previous, active: false} : previous);
        // Foreground revalidation can legitimately renew the same owner's
        // generation while using the camera/picker. Navigation belongs to the
        // current close, rather than to the original opening's generation.
        cycle.closingGeneration = getAuthSessionGeneration();
        cycle.onDismissed = opts?.onDismissed;
        const onDismiss = cycle.onDismiss;
        cycle.onDismiss = undefined;
        onDismiss?.();
        const id = cycle.id;
        cancelAnimation(overlayProgress);
        cancelAnimation(warpProgress);
        cancelAnimation(contentReveal);
        cancelAnimation(breathe);
        overlayProgress.set(withTiming(
          0,
          { duration: EXITING_TIME, easing: EASE_OUT_EXPO },
          (finished) => {
            if (finished) {
              scheduleOnRN(finishDismiss, id);
            }
          }
        ));

        warpProgress.set(withTiming(0, {
          duration: EXITING_TIME,
          easing: EASE_OUT_EXPO,
        }));

        // Fade the content out with the exit so it never lingers behind the
        // collapsing overlay (and is reset to 0 for the next immerse).
        contentReveal.set(withTiming(0, {
          duration: EXITING_TIME,
          easing: EASE_OUT_EXPO,
        }));
      },
      [
        overlayProgress,
        warpProgress,
        contentReveal,
        breathe,
        getCurrentCycle,
        finishDismiss,
      ]
    );

    const handlePendingCancel = useCallback((id: number) => {
      const cycle = getCurrentCycle(id);
      if (cycle && cycle.phase !== 'closing') dismiss();
    }, [getCurrentCycle, dismiss]);

    // ── Register immerse/dismiss in the store for the hook ──
    useEffect(() => {
      isMounted.current = true;
      setCallbacks({ immerse, dismiss });
      const unsubscribeOverlay = useImmersiveOverlayStore.subscribe((state) => {
        if (!state.isActive && activeCycle.current) invalidateCycle();
        // A session reset clears transient state. Keep this mounted owner's
        // triggers available for a later, newly qualified opening.
        if (!state.immerse && !state.dismiss) setCallbacks({ immerse, dismiss });
      });
      const unsubscribeAuth = useAuthStore.subscribe(() => {
        const cycle = activeCycle.current;
        if (cycle) getCurrentCycle(cycle.id);
      });
      const activity = AppState.addEventListener('change', state => {
        const cycle = activeCycle.current;
        if (cycle && !cycle.entranceFinished && state !== 'active' && !cycle.revalidatePrepared) {
          invalidateCycle();
          deactivate();
        }
      });
      return () => {
        isMounted.current = false;
        unsubscribeOverlay();
        unsubscribeAuth();
        activity.remove();
        invalidateCycle();
        deactivate();
        clearCallbacks();
      };
    }, [immerse, dismiss, setCallbacks, clearCallbacks, invalidateCycle, deactivate, getCurrentCycle]);

    // ── Warp animated style on children ──
    const warpStyle = useAnimatedStyle(() => {
      const rotateX = interpolate(warpProgress.value, [0, 1], [0, -5]);
      const skewY = interpolate(warpProgress.value, [0, 1], [0, -1.5]);
      const scaleY = interpolate(warpProgress.value, [0, 1], [1, 1.1]);
      const scaleX = interpolate(warpProgress.value, [0, 1], [1, 0.94]);

      return {
        transform: [
          { perspective: 1200 },
          { rotateX: `${rotateX}deg` },
          { skewY: `${skewY}deg` },
          { scaleY },
          { scaleX },
        ],
      };
    });

    return (
      <Animated.View style={styles.root}>
        {/* Children (Tabs) with warp effect */}
        <Animated.View style={[styles.children, warpStyle]}>
          {children}
        </Animated.View>

        {/* Overlay layer (iOS only — Android uses standard navigation) */}
        <Overlay
          progress={overlayProgress}
          breathe={breathe}
          contentReveal={contentReveal}
          cycleId={renderCycle?.id ?? null}
          mountContent={renderCycle?.mountContent ?? false}
          prepareContent={renderCycle?.prepareContent ?? false}
          entranceFinished={renderCycle?.entranceFinished ?? false}
          contentVisible={renderCycle?.visible ?? false}
          contentActive={renderCycle?.active ?? false}
          onLayerLayout={handleLayerLayout}
          onSceneReady={handleSceneReady}
          onContentMounted={handleContentMounted}
          onContentLayout={handleContentLayout}
          onPreparedReady={handlePreparedReady}
          onPendingCancel={handlePendingCancel}
        />
      </Animated.View>
    );
  }
);

// ─── Styles ─────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  children: {
    flex: 1,
    transformOrigin: 'top center',
  },
});

export { ImmersiveOverlay };
