import { AppState } from 'react-native';
import { auth } from '@/config/firebaseConfig';
import { useAuthStore } from '@/store/authStore';
import { consumePendingSellEntry, createSellCameraPreparation, getPendingSellEntry,
  persistPreparedCapture, requestSellEntryAfterAuth } from '@/services/sellCameraPreparation';

jest.mock('@/store/authStore', () => ({ useAuthStore: jest.requireActual<typeof import('zustand')>('zustand').create(() => ({
  authenticatedUid: 'owner', user: { id: 'owner' }, identityUser: { id: 'owner', isActive: true },
  identityError: false, pendingConsent: false, isLoading: false,
})) }));
const trace = { mark: jest.fn() };
beforeEach(() => {
  jest.useFakeTimers(); AppState.currentState = 'active';
  Object.assign(auth, { currentUser: { uid: 'owner' } });
  useAuthStore.setState({ authenticatedUid: 'owner', user: {id: 'owner'}, identityUser: {id: 'owner', isActive: true},
    isLoading: false, identityError: false, pendingConsent: false });
});
afterEach(() => {
  Object.assign(auth, { currentUser: null });
  useAuthStore.setState({ authenticatedUid: null, user: null, identityUser: null });
  jest.useRealTimers();
});

it('keeps a pending Auth intent until the SDK actor is hydrated, then consumes it once without carrying admission', () => {
  useAuthStore.setState({ authenticatedUid: null, user: null, identityUser: null, isLoading: true });
  requestSellEntryAfterAuth(trace);
  const pending = getPendingSellEntry()!;
  expect(pending).not.toBeNull();
  expect(consumePendingSellEntry(pending)).toBe(false);
  useAuthStore.setState({ authenticatedUid: 'owner', user: {id: 'owner'}, identityUser: {id: 'owner', isActive: true}, isLoading: false });
  const hydrated = getPendingSellEntry()!;
  expect(consumePendingSellEntry(hydrated)).toBe(true);
  expect(getPendingSellEntry()).toBeNull();
  expect(consumePendingSellEntry(hydrated)).toBe(false);
});

it.each(['anonymous', 'replacement-sdk', 'identity-error', 'consent-route'] as const)('irreversibly drops a queued intent after %s, even if the owner returns', change => {
  const originalActor = auth.currentUser;
  requestSellEntryAfterAuth(trace);
  if (change === 'anonymous') useAuthStore.setState({authenticatedUid: null, user: null});
  if (change === 'replacement-sdk') {
    Object.assign(auth, {currentUser: {uid: 'owner'}});
    useAuthStore.setState({isLoading: true});
  }
  if (change === 'identity-error') useAuthStore.setState({identityError: true});
  if (change === 'consent-route') useAuthStore.setState({pendingConsent: true, user: null});
  Object.assign(auth, {currentUser: originalActor});
  useAuthStore.setState({authenticatedUid: 'owner', user: {id: 'owner'}, identityError: false, pendingConsent: false});
  expect(getPendingSellEntry()).toBeNull();
});

it('bounds a queued intent and never admits through a closed preparation gate', () => {
  requestSellEntryAfterAuth(trace);
  jest.advanceTimersByTime(30_000);
  expect(getPendingSellEntry()).toBeNull();
  let current = true;
  const preparation = createSellCameraPreparation(() => current, trace);
  expect(preparation.isAllowed()).toBe(false);
  preparation.allow(); expect(preparation.isAllowed()).toBe(true);
  preparation.pause(); expect(preparation.isAllowed()).toBe(false);
  preparation.close(); preparation.allow();
  expect(preparation.getSnapshot()).toBe('closed');
  current = false;
  expect(preparation.isAllowed()).toBe(false);
});

it('does not write after a draft read finishes during a preparation pause', async () => {
  const preparation = createSellCameraPreparation(() => true, trace);
  preparation.allow();
  let finishRead!: (draft: { id: string }) => void;
  const write = jest.fn(async (draft: {id: string}) => draft);
  const pending = persistPreparedCapture({ preparation, assertOwner: jest.fn(), write,
    read: () => new Promise<{id: string}>(resolve => { finishRead = resolve; }),
  });
  preparation.pause();
  finishRead({id: 'local-draft'});
  await expect(pending).rejects.toMatchObject({code: 'client/stale-operation'});
  expect(write).not.toHaveBeenCalled();
});
