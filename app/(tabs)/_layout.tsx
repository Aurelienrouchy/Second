import { serializeRouteParam } from '@/features/sell/utils/routeParams';
/**
 * Tab Layout — Seconde UI Kit
 *
 * Original tab structure with exact SVG icons from the HTML maquette.
 *   Accueil · Messages · Vendre (raised charcoal CTA) · Favoris · Profil
 */

import { Tabs, useNavigation, useRouter } from 'expo-router';
import React, { useCallback, useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from 'react';
import { useShallow } from 'zustand/react/shallow';
import { Alert, AppState, Platform, StyleSheet, Text, View } from 'react-native';

import { HapticTab } from '@/components/HapticTab';
import TabBarBackground from '@/components/ui/TabBarBackground';
import {
  HomeIcon,
  PlusIcon,
  HeartIcon,
  MessageIcon,
  UserIcon,
} from '@/components/ui/TabBarIcons';
import { ImmersiveOverlay, useImmersiveOverlay } from '@/components/ui/ImmersiveOverlay';
import { SellOverlayCapture } from '@/features/sell';
import DraftResumeModal from '@/features/sell/components/shared/DraftResumeModal';
import draftService, { ArticleDraft, hasDraftProgress } from '@/features/sell/services/draftService';
import { AuthService } from '@/services/authService';
import { track } from '@/lib/analytics';
import { colors, fonts, radius } from '@/constants/theme';
import { useAuthenticatedUid, useUser } from '@/hooks/useAuth';
import { getAuthSessionGeneration, useAuthStore } from '@/store/authStore';
import { auth } from '@/config/firebaseConfig';
import { useAuthSheetStore } from '@/store/authSheetStore';
import { AUTH_MESSAGES } from '@/constants/authMessages';
import { useChatStore, selectUnreadChatCount } from '@/store/chatStore';
import { assertSalePreparationAdmission, eligibilityReadUnavailable } from '@/services/newSaleAdmission';
import { useTradeAdmissionError } from '@/hooks/useTradeAdmissionError';
import { useTradeOperation, type TradeOperation } from '@/hooks/useTradeOperation';
import { assertTradeSessionCurrent, captureTradeSession, staleTradeOperation } from '@/services/tradeOperation';
import { consumePendingSellEntry, createSellCameraPreparation, createSellCameraTrace, getPendingSellEntry,
  requestSellEntryAfterAuth, subscribePendingSellEntry, type SellCameraPreparation, type SellCameraTrace } from '@/services/sellCameraPreparation';
import type { ImmersiveOpening } from '@/store/immersiveOverlayStore';

const sellPlatform = Platform.OS === 'ios' ? 'ios' : 'android';

interface ActiveSellPreparation {
  opening: ImmersiveOpening;
  preparation: SellCameraPreparation;
  uid: string;
  sdkUser: NonNullable<typeof auth.currentUser>;
  operation: TradeOperation;
  identity: ReturnType<typeof useAuthStore.getState>['identityUser'];
  admittedGeneration: number | null;
  serial: number;
  running: boolean;
  waitingForDraft: boolean;
  unsubscribe?: () => void;
  stopActivity?: () => void;
  stopFocus?: () => void;
  acceptedGeneration: number;
  refreshAfterOS: boolean;
  refreshDeadline: number;
}

function draftStepLabel(step: number): '1' | '1b' | '2' | '3' | '4' {
  if (step >= 4) return '4';
  if (step >= 3) return '3';
  if (step >= 2) return '2';
  return '1';
}

// ── Badge component for tab icons ──
function TabBadge({ count }: { count: number }) {
  if (count <= 0) return null;
  const label = count > 99 ? '99+' : `${count}`;
  return (
    <View style={styles.badge}>
      <Text style={styles.badgeText}>{label}</Text>
    </View>
  );
}

// ── Icon wrapper with optional badge ──
function IconWithBadge({ children, count }: { children: React.ReactNode; count: number }) {
  return (
    <View style={styles.iconBadgeWrapper}>
      {children}
      <TabBadge count={count} />
    </View>
  );
}

// ── Raised "Vendre" icon — charcoal 44×44, borderRadius 12, elevated ──
function SellTabIcon() {
  return (
    <View style={styles.sellIconWrapper}>
      <PlusIcon color={colors.white} size={20} />
    </View>
  );
}

export default function TabLayout() {
  const user = useUser();
  const uid = useAuthenticatedUid();
  const sellEntry = useTradeOperation('sell-tab-entry', uid);
  const latestEntry = useRef(sellEntry);
  useLayoutEffect(() => { latestEntry.current = sellEntry; }, [sellEntry]);
  const { isAuthLoading, identity, identityError, generation } = useAuthStore(useShallow(state => ({
    isAuthLoading: state.isLoading, identity: state.identityUser, identityError: state.identityError,
    generation: getAuthSessionGeneration(),
  })));
  const pendingAuthEntry = useSyncExternalStore(subscribePendingSellEntry, getPendingSellEntry, getPendingSellEntry);
  const activePreparation = useRef<ActiveSellPreparation | null>(null);
  const showAdmissionError = useTradeAdmissionError();
  const router = useRouter();
  const navigation = useNavigation();
  const { immerse } = useImmersiveOverlay();
  // Pre-computed in the store (chatStore.setChats), so this subscription
  // only re-renders when *this user's* unread total actually changes.
  const unreadMessageCount = useChatStore(
    selectUnreadChatCount(user?.id ?? null)
  );

  // ── iOS draft resume ──
  // On iOS the sell flow lives inside the immersive overlay, so the step-aware
  // resume logic that Android gets for free via app/(tabs)/sell.tsx is wired
  // here: detect an in-progress draft behind the entering shell and offer to
  // resume at the saved step before mounting the camera.
  const [resumeContext, setResumeContext] = useState<{
    draft: ArticleDraft;
    opening: ImmersiveOpening;
    preparation: SellCameraPreparation;
  } | null>(null);
  const activeResumeContext = useRef<typeof resumeContext>(null);
  const pendingDraftAction = useRef<{ opening: ImmersiveOpening; operation: TradeOperation } | null>(null);
  const [draftOwnerFrame, setDraftOwnerFrame] = useState(sellEntry.frame);
  if (draftOwnerFrame !== sellEntry.frame) { setDraftOwnerFrame(sellEntry.frame); setResumeContext(null); }

  // Mount the local preview first; its per-opening gate starts closed.
  const showCapture = useCallback((opening: ImmersiveOpening, preparation: SellCameraPreparation) => {
    opening.prepareContent((presentation) => (
      <SellOverlayCapture
        presentation={presentation}
        preparation={preparation}
        onClose={() => opening.dismiss()}
        onContinue={(photos) => {
          if (!preparation.isAllowed()) return;
          const session = captureTradeSession();
          opening.dismiss({ onDismissed: () => {
            try { assertTradeSessionCurrent(session); } catch { return; }
            router.push({ pathname: '/sell/photos-review', params: { photos: serializeRouteParam(photos) } });
          } });
        }}
      />
    ));
  }, [router]);

  const reportEntryFailure = useCallback((error: unknown, operation: TradeOperation,
    opening: ImmersiveOpening | null, retry: () => void) => {
    const showError = () => {
      if (!latestEntry.current.isCurrent(operation)) return;
      if (!showAdmissionError(error, { isCurrent: () => latestEntry.current.isCurrent(operation), retry,
        publication: {uid: operation.session.uid} })) {
        Alert.alert('Vérification impossible', 'Impossible d’ouvrir la vente pour le moment. Votre brouillon est conservé.');
      }
    };
    if (opening) {
      if (opening.isCurrent()) opening.dismiss({ onDismissed: showError });
    } else showError();
  }, [showAdmissionError]);

  const runPreparation = useCallback(async function prepareCurrent(context: ActiveSellPreparation, operation: TradeOperation) {
    const serial = ++context.serial;
    context.operation = operation;
    context.identity = useAuthStore.getState().identityUser;
    context.running = true;
    context.waitingForDraft = false;
    context.admittedGeneration = null;
    context.preparation.pause();
    const assertCurrent = () => {
      latestEntry.current.assertCurrent(operation);
      if (activePreparation.current !== context || context.serial !== serial ||
          auth.currentUser !== context.sdkUser || !context.opening.isCurrent()) throw staleTradeOperation();
    };
    try {
      assertCurrent();
      context.preparation.trace.mark('admission_start');
      await assertSalePreparationAdmission(context.uid, assertCurrent);
      assertCurrent();
      context.preparation.trace.mark('admission_end');
      if (AuthService.hasPasswordProvider() && !AuthService.isEmailVerified()) {
        context.opening.dismiss({ onDismissed: () => {
          if (latestEntry.current.isCurrent(operation)) router.push('/settings/verify-email');
        } });
        return;
      }
      // loadDraft can repair or expire data: it must remain AFTER admission.
      context.preparation.trace.mark('draft_read_start');
      const existingDraft = await draftService.loadDraft();
      assertCurrent();
      context.preparation.trace.mark('draft_read_end');
      context.admittedGeneration = operation.session.generation;
      const hasDraft = hasDraftProgress(existingDraft);
      track('sell_entry_tapped', { outcome: 'opened', platform: sellPlatform, has_existing_draft: hasDraft, source: 'tab' });
      if (hasDraft && existingDraft) {
        context.waitingForDraft = true;
        const modal = { draft: existingDraft, opening: context.opening, preparation: context.preparation };
        activeResumeContext.current = modal;
        setResumeContext(modal);
      } else context.preparation.allow();
    } catch (error) {
      // A permission/foreground return renews the generation. Its old answer
      // cannot admit the screen; the focused current frame checks afresh below.
      if (activePreparation.current !== context || context.serial !== serial) return;
      if (getAuthSessionGeneration() !== operation.session.generation && auth.currentUser === context.sdkUser) return;
      if (!latestEntry.current.isCurrent(operation)) { context.opening.dismiss(); return; }
      reportEntryFailure(error, operation, context.opening, () => {
        if (!latestEntry.current.isCurrent(operation)) return;
        requestSellEntryAfterAuth(createSellCameraTrace());
        router.replace('/(tabs)');
      });
    } finally {
      latestEntry.current.finish(operation);
      if (context.serial === serial) context.running = false;
    }
  }, [router, reportEntryFailure]);

  const enterSell = useCallback(async function enter(navigateAndroid: () => void, trace = createSellCameraTrace()) {
    if (!sellEntry.isOriginCurrent()) return;
    let operation: TradeOperation | undefined;
    try {
      operation = sellEntry.start() ?? undefined;
      if (!operation) return;
      const state = useAuthStore.getState();
      const sdkUser = auth.currentUser;
      // This grants only a local preview. A known, active current identity is
      // still required before opening camera hardware, even while RPC is slow.
      if (!sdkUser || sdkUser.uid !== operation.session.uid || state.isLoading || state.identityError ||
          state.identityUser?.id !== sdkUser.uid || state.identityUser.isActive === false) throw eligibilityReadUnavailable();
      if (Platform.OS !== 'ios') {
        await assertSalePreparationAdmission(operation.session.uid, () => sellEntry.assertCurrent(operation!));
        sellEntry.assertCurrent(operation);
        navigateAndroid();
        return;
      }
      let context: ActiveSellPreparation | null = null;
      const canKeepPrepared = (nextGeneration: number) => {
        const current = useAuthStore.getState();
        if (!context || context.preparation.getSnapshot() === 'closed' || auth.currentUser !== sdkUser ||
            current.authenticatedUid !== sdkUser.uid || current.identityError || current.pendingConsent ||
            current.identityUser?.id !== sdkUser.uid || current.identityUser.isActive === false || !navigation.isFocused()) return false;
        if (context.acceptedGeneration === nextGeneration) return true;
        if (!context.refreshAfterOS || performance.now() > context.refreshDeadline) return false;
        // Only one generation renewal may follow this observed OS interruption.
        // Anonymous/error/actor transitions above close the gate irreversibly.
        context.acceptedGeneration = nextGeneration;
        context.refreshAfterOS = false;
        return true;
      };
      const opening = immerse({
        isCurrent: sellEntry.isOriginCurrent,
        revalidatePrepared: canKeepPrepared,
        onDismiss: () => {
          if (context) {
            context.serial++;
            latestEntry.current.finish(context.operation);
            context.preparation.close();
            context.unsubscribe?.();
            context.stopActivity?.(); context.stopFocus?.();
            if (activePreparation.current === context) activePreparation.current = null;
          }
          if (operation) sellEntry.finish(operation);
          const pendingDraft = pendingDraftAction.current;
          if (pendingDraft?.opening === opening) {
            latestEntry.current.finish(pendingDraft.operation); pendingDraftAction.current = null;
          }
          const modal = activeResumeContext.current;
          if (modal?.opening === opening) {
            activeResumeContext.current = null;
            setResumeContext(current => current === modal ? null : current);
          }
        },
      });
      if (!opening) throw eligibilityReadUnavailable();
      const preparation = createSellCameraPreparation(() => {
        const current = useAuthStore.getState();
        return !!context && activePreparation.current === context && opening.isCurrent() &&
          AppState.currentState === 'active' && navigation.isFocused() &&
          auth.currentUser === sdkUser && current.authenticatedUid === sdkUser.uid && !current.isLoading &&
          !current.identityError && current.identityUser?.id === sdkUser.uid && current.identityUser.isActive !== false &&
          context.admittedGeneration === getAuthSessionGeneration();
      }, trace);
      context = { opening, preparation, uid: sdkUser.uid, sdkUser, operation, identity: state.identityUser,
        acceptedGeneration: operation.session.generation, refreshAfterOS: false, refreshDeadline: 0,
        admittedGeneration: null, serial: 0, running: false, waitingForDraft: false };
      activePreparation.current = context;
      const owned = context;
      const activity = AppState.addEventListener('change', next => {
        if (next !== 'active') {
          owned.refreshAfterOS = true;
          owned.refreshDeadline = performance.now() + 30_000;
          owned.preparation.pause();
          latestEntry.current.finish(owned.operation);
          owned.serial++; owned.running = false; owned.admittedGeneration = null;
        } else if (owned.refreshAfterOS) {
          owned.refreshDeadline = performance.now() + 30_000;
          if (!useAuthStore.getState().isLoading && latestEntry.current.isOriginCurrent() && activePreparation.current === owned) {
            const fresh = latestEntry.current.start();
            if (fresh) void runPreparation(owned, fresh);
          }
        }
      });
      owned.stopActivity = () => activity.remove();
      owned.stopFocus = navigation.addListener('blur', () => owned.opening.dismiss());
      owned.unsubscribe = useAuthStore.subscribe(() => {
        const current = useAuthStore.getState();
        if (!canKeepPrepared(getAuthSessionGeneration())) {
          owned.preparation.close(); owned.opening.dismiss(); return;
        }
        if (getAuthSessionGeneration() !== owned.operation.session.generation || current.identityUser !== owned.identity ||
            current.isLoading || current.identityError || current.identityUser?.isActive === false) {
          latestEntry.current.finish(owned.operation);
          owned.serial++; owned.running = false; owned.admittedGeneration = null; owned.preparation.pause();
        }
      });
      showCapture(opening, preparation);
      await runPreparation(owned, operation);
    } catch (error) {
      if (operation && sellEntry.isCurrent(operation)) reportEntryFailure(error, operation, null, () => { void enter(navigateAndroid); });
    } finally { if (operation) sellEntry.finish(operation); }
  }, [sellEntry, immerse, showCapture, runPreparation, reportEntryFailure, navigation]);

  useEffect(() => {
    const context = activePreparation.current;
    if (context && !context.running && AppState.currentState === 'active' && !isAuthLoading && !identityError && identity?.isActive !== false &&
        context.opening.isCurrent() && auth.currentUser === context.sdkUser && sellEntry.isOriginCurrent() &&
        (context.operation.session.generation !== generation || context.identity !== identity ||
          !context.waitingForDraft && context.preparation.getSnapshot() === 'pending')) {
      const operation = sellEntry.start();
      if (operation) void runPreparation(context, operation);
    }
    if (Platform.OS === 'ios' && pendingAuthEntry && !isAuthLoading && !identityError && uid && user?.id === uid &&
        sellEntry.isOriginCurrent() && consumePendingSellEntry(pendingAuthEntry)) {
      void enterSell(() => undefined, pendingAuthEntry.trace);
    }
  }, [generation, identity, isAuthLoading, identityError, uid, user?.id, sellEntry.frame, sellEntry.focusRevision,
    pendingAuthEntry, runPreparation, enterSell, sellEntry]);

  // Resume an in-progress draft at its saved step (mirrors Android sell.tsx).
  const handleResumeDraft = useCallback(async function resumeCurrentDraft() {
    const opening = resumeContext?.opening;
    if (!resumeContext || activeResumeContext.current !== resumeContext || !opening?.isCurrent()) return;
    let operation;
    try {
      operation = sellEntry.start('draft');
      if (!operation) return;
      pendingDraftAction.current = { opening, operation };
      const assertCurrent = () => {
        sellEntry.assertCurrent(operation!);
        if (activeResumeContext.current !== resumeContext || !opening.isCurrent()) throw staleTradeOperation();
      };
      await assertSalePreparationAdmission(operation.session.uid, assertCurrent);
      assertCurrent();
      const draft = resumeContext?.draft;
      activeResumeContext.current = null;
      setResumeContext(null);
      if (!draft) return;
      const step = draft.currentStep;
      if (__DEV__) console.log('[TabLayout] Resuming draft at step:', step);

      track('sell_draft_resumed', {
        draft_step: draftStepLabel(step),
        photo_count: draft.photos.length,
        has_ai_result: !!draft.aiResult,
        platform: 'ios',
      });

      if (step >= 2) {
        opening.dismiss({ onDismissed: () => {
          if (!sellEntry.isCurrent(operation!)) return;
          if (step >= 4) {
            router.push({ pathname: '/sell/preview', params: { resumeDraft: 'true' } });
          } else if (step >= 3) {
            router.push({ pathname: '/sell/pricing', params: { resumeDraft: 'true' } });
          } else {
            router.push({
              pathname: '/sell/details',
              params: {
                resumeDraft: 'true',
                photos: serializeRouteParam(draft.photos),
                ...(draft.aiResult ? { aiResult: serializeRouteParam(draft.aiResult) } : {}),
              },
            });
          }
        } });
      } else {
        // Step 1: fill this same shell to continue with the saved photos.
        const context = activePreparation.current;
        if (context?.opening === opening) { context.admittedGeneration = operation.session.generation; context.waitingForDraft = false; context.preparation.allow(); }
      }
    } catch (error) {
      if (operation && sellEntry.isCurrent(operation)) reportEntryFailure(error, operation, opening, () => { void enterSell(() => undefined); });
    }
    finally {
      if (pendingDraftAction.current?.operation === operation) pendingDraftAction.current = null;
      if (operation) sellEntry.finish(operation);
    }
  }, [resumeContext, router, showCapture, sellEntry, reportEntryFailure, enterSell]);

  const handleDiscardDraft = useCallback(async () => {
    const opening = resumeContext?.opening;
    if (!resumeContext || activeResumeContext.current !== resumeContext || !opening?.isCurrent()) return;
    let operation;
    try {
      operation = sellEntry.start('draft');
      if (!operation) return;
      pendingDraftAction.current = { opening, operation };
      const assertCurrent = () => {
        sellEntry.assertCurrent(operation!);
        if (!opening.isCurrent()) throw staleTradeOperation();
      };
      await assertSalePreparationAdmission(operation.session.uid, assertCurrent);
      assertCurrent();
      if (resumeContext) {
        track('sell_draft_discarded', {
          draft_step: draftStepLabel(resumeContext.draft.currentStep),
          photo_count: resumeContext.draft.photos.length,
          platform: 'ios',
        });
      }
      activeResumeContext.current = null;
      setResumeContext(null);
      await draftService.deleteDraft();
      assertCurrent();
      const context = activePreparation.current;
      if (context?.opening === opening) { context.admittedGeneration = operation.session.generation; context.waitingForDraft = false; context.preparation.allow(); }
    } catch (error) {
      if (operation && sellEntry.isCurrent(operation)) reportEntryFailure(error, operation, opening, () => { void enterSell(() => undefined); });
    }
    finally {
      if (pendingDraftAction.current?.operation === operation) pendingDraftAction.current = null;
      if (operation) sellEntry.finish(operation);
    }
  }, [resumeContext, showCapture, sellEntry, reportEntryFailure, enterSell]);

  return (
    <ImmersiveOverlay>
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.muted,
        headerShown: false,
        tabBarButton: HapticTab,
        tabBarBackground: TabBarBackground,
        tabBarStyle: Platform.select({
          ios: {
            position: 'absolute',
            backgroundColor: 'rgba(245, 240, 232, 0.95)',
            borderTopColor: colors.border,
            borderTopWidth: 1,
          },
          default: {
            backgroundColor: colors.surfaceWarm,
            borderTopColor: colors.border,
            borderTopWidth: 1,
          },
        }),
        tabBarLabelStyle: {
          fontFamily: 'Satoshi-Medium',
          fontSize: 10,
          letterSpacing: 0.5,
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Accueil',
          tabBarAccessibilityLabel: 'Accueil',
          tabBarButtonTestID: 'Accueil',
          tabBarIcon: ({ color }) => <HomeIcon color={color} />,
        }}
      />
      <Tabs.Screen
        name="messages"
        options={{
          title: 'Messages',
          tabBarAccessibilityLabel: 'Messages',
          tabBarButtonTestID: 'Messages',
          tabBarIcon: ({ color }) => (
            <IconWithBadge count={unreadMessageCount}>
              <MessageIcon color={color} />
            </IconWithBadge>
          ),
        }}
      />
      <Tabs.Screen
        name="sell"
        options={{
          title: 'Vendre',
          tabBarAccessibilityLabel: 'Vendre',
          tabBarButtonTestID: 'Vendre',
          tabBarIcon: () => <SellTabIcon />,
        }}
        listeners={({ navigation }) => ({
          tabPress: (e) => {
            e.preventDefault();
            if (!useAuthStore.getState().authenticatedUid) {
              const trace = createSellCameraTrace();
              useAuthSheetStore.getState().show(AUTH_MESSAGES.sell, () => {
                if (Platform.OS === 'ios') {
                  requestSellEntryAfterAuth(trace);
                  router.replace('/(tabs)');
                } else router.push('/(tabs)/sell');
              });
              return;
            }
            void enterSell(() => navigation.navigate('sell'));
          },
        })}
      />
      <Tabs.Screen
        name="favorites"
        options={{
          title: 'Favoris',
          tabBarAccessibilityLabel: 'Favoris',
          tabBarButtonTestID: 'Favoris',
          tabBarIcon: ({ color }) => <HeartIcon color={color} />,
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: 'Profil',
          tabBarAccessibilityLabel: 'Profil',
          tabBarButtonTestID: 'Profil',
          // Notifications badge is shown on the bell icon in the header,
          // not on the profile tab (avoids confusion with profile-specific alerts).
          tabBarIcon: ({ color }) => <UserIcon color={color} />,
        }}
      />
    </Tabs>
    {Platform.OS === 'ios' && (
      <DraftResumeModal
        visible={resumeContext !== null}
        draft={resumeContext?.draft ?? null}
        onResume={handleResumeDraft}
        onDiscard={handleDiscardDraft}
        onDismiss={() => {
          const opening = resumeContext?.opening;
          if (!resumeContext || activeResumeContext.current !== resumeContext || !opening?.isCurrent()) return;
          activeResumeContext.current = null;
          setResumeContext(null);
          opening?.dismiss();
        }}
      />
    )}
    </ImmersiveOverlay>
  );
}

const styles = StyleSheet.create({
  iconBadgeWrapper: {
    position: 'relative',
  },
  badge: {
    position: 'absolute',
    top: -4,
    right: -8,
    minWidth: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 4,
    borderWidth: 1.5,
    borderColor: colors.surfaceWarm,
  },
  badgeText: {
    fontFamily: fonts.sansBold,
    fontSize: 9,
    color: colors.white,
    lineHeight: 12,
  },
  sellIconWrapper: {
    width: 44,
    height: 44,
    backgroundColor: colors.charcoal,
    borderRadius: radius.lg,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: -14,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 16,
    elevation: 8,
  },
});
