import { auth } from '@/config/firebaseConfig';
import { useAuthStore } from '@/store/authStore';
import { runtimeEnvironment } from '@/config/firebaseEnvironment';
import { PHASE1_QA_ENABLED } from '@/config/featureFlags';
import { AppState } from 'react-native';
import { staleTradeOperation } from '@/services/tradeOperation';

type CameraStage = 'tap' | 'admission_start' | 'admission_end' | 'draft_read_start' |
  'draft_read_end' | 'camera_mount' | 'camera_ready' | 'reveal';
export interface SellCameraTrace { mark: (stage: CameraStage) => void }
let nextTrace = 0;

/** Local diagnostic only: no account, media, credential or cloud analytics. */
export function createSellCameraTrace(): SellCameraTrace {
  const intent = ++nextTrace;
  const start = performance.now();
  const trace = { mark: (stage: CameraStage) => {
    if (runtimeEnvironment.name === 'development' && PHASE1_QA_ENABLED) console.info('[SELL-CAMERA-LATENCY-20261129]', {
      intent, stage, elapsedMs: Math.round(performance.now() - start), timeMs: Math.round(performance.now()),
    });
  } };
  trace.mark('tap');
  return trace;
}

type PreparationState = 'pending' | 'ready' | 'closed';
export interface SellCameraPreparation {
  getSnapshot: () => PreparationState;
  subscribe: (listener: () => void) => () => void;
  isAllowed: () => boolean;
  allow: () => void;
  pause: () => void;
  close: () => void;
  trace: SellCameraTrace;
}

/** One opening's local action gate, never an eligibility result or cache. */
export function createSellCameraPreparation(isCurrent: () => boolean, trace: SellCameraTrace): SellCameraPreparation {
  let state: PreparationState = 'pending';
  const listeners = new Set<() => void>();
  const publish = (next: PreparationState) => {
    if (state === 'closed' || state === next) return;
    state = next; listeners.forEach(listener => listener());
  };
  return {
    getSnapshot: () => state,
    subscribe: listener => { listeners.add(listener); return () => { listeners.delete(listener); }; },
    isAllowed: () => state === 'ready' && isCurrent(),
    allow: () => { if (isCurrent()) publish('ready'); },
    pause: () => publish('pending'),
    close: () => publish('closed'),
    trace,
  };
}

/** Keep the preparation fence around a feature-owned asynchronous read/write. */
export async function persistPreparedCapture<T>(options: {
  preparation?: SellCameraPreparation;
  assertOwner: () => void;
  read: (assertCurrent: () => void) => Promise<T>;
  write: (draft: T) => Promise<T>;
}): Promise<T> {
  const assertCurrent = () => {
    options.assertOwner();
    if (options.preparation && !options.preparation.isAllowed()) throw staleTradeOperation();
  };
  assertCurrent();
  const draft = await options.read(assertCurrent);
  assertCurrent();
  const saved = await options.write(draft);
  assertCurrent();
  return saved;
}

interface PendingSellEntry {
  uid: string;
  sdkUser: NonNullable<typeof auth.currentUser>;
  trace: SellCameraTrace;
}
let pendingEntry: PendingSellEntry | null = null;
let clearPendingTimer: ReturnType<typeof setTimeout> | undefined;
let stopObserving: (() => void) | undefined;
let stopActivity: (() => void) | undefined;
const entryListeners = new Set<() => void>();
const clearPending = () => {
  pendingEntry = null;
  if (clearPendingTimer) clearTimeout(clearPendingTimer);
  clearPendingTimer = undefined;
  stopObserving?.(); stopObserving = undefined;
  stopActivity?.(); stopActivity = undefined;
  entryListeners.forEach(listener => listener());
};
export const getPendingSellEntry = () => pendingEntry;
export const subscribePendingSellEntry = (listener: () => void) => {
  entryListeners.add(listener); return () => { entryListeners.delete(listener); };
};

/** Resume the user's intent after Auth using the newly mounted/focused tabs.
 * This carries no admission: the consumer must perform a fresh check. */
export function requestSellEntryAfterAuth(trace: SellCameraTrace): void {
  clearPending();
  const state = useAuthStore.getState();
  const sdkUser = auth.currentUser;
  if (!sdkUser || state.identityError || state.pendingConsent || state.authenticatedUid && state.authenticatedUid !== sdkUser.uid) return;
  const entry = { uid: sdkUser.uid, sdkUser, trace };
  pendingEntry = entry;
  let observedOwner = state.authenticatedUid === sdkUser.uid;
  const refresh = () => {
    if (!pendingEntry) return;
    pendingEntry = { ...pendingEntry };
    entryListeners.forEach(listener => listener());
  };
  stopObserving = useAuthStore.subscribe(() => {
    const current = useAuthStore.getState();
    if (auth.currentUser !== entry.sdkUser || current.identityError || current.pendingConsent ||
        current.authenticatedUid && current.authenticatedUid !== entry.uid || observedOwner && !current.authenticatedUid) {
      clearPending(); return;
    }
    observedOwner ||= current.authenticatedUid === entry.uid;
    refresh();
  });
  const activity = AppState.addEventListener('change', state => { if (state === 'active') refresh(); });
  stopActivity = () => activity.remove();
  clearPendingTimer = setTimeout(clearPending, 30_000);
  entryListeners.forEach(listener => listener());
}
export function consumePendingSellEntry(entry: PendingSellEntry): boolean {
  if (pendingEntry !== entry) return false;
  const state = useAuthStore.getState();
  if (AppState.currentState !== 'active' || state.isLoading || !state.user || state.user.id !== entry.uid) return false;
  const valid = auth.currentUser === entry.sdkUser && state.authenticatedUid === entry.uid && !state.identityError && !state.pendingConsent;
  clearPending();
  return valid;
}
