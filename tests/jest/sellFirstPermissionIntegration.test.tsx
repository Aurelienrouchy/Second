import React from 'react';
import { AppState, type AppStateStatus } from 'react-native';
import { act, fireEvent, render } from '@testing-library/react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { auth } from '@/config/firebaseConfig';
import { useImmersiveOverlayStore } from '@/store/immersiveOverlayStore';
import { ENTERING_TIME, EXITING_TIME } from '@/components/ui/ImmersiveOverlay/constants';
import draftService from '@/features/sell/services/draftService';
import TabLayout from '@/app/(tabs)/_layout';
import { useAuthStore } from '@/store/authStore';
import { useAuthSheetStore } from '@/store/authSheetStore';

type Timing = { duration: number; value: number; complete?: (finished: boolean) => void };
const mockTimings: Timing[] = [];
let mockPermission = { granted: false, status: 'undetermined', canAskAgain: true };
const mockRequestPermission = jest.fn();
const mockTakePicture = jest.fn();
const mockCameraMount = jest.fn();
const mockCameraUnmount = jest.fn();
const mockAdmission = jest.fn<Promise<void>, [string, () => void]>();
const mockNavigation = { isFocused: () => true, addListener: () => jest.fn() };
const mockActivity = new Set<(state: AppStateStatus) => void>();
const mockPush = jest.fn(), mockReplace = jest.fn();
const mockPicker = jest.fn();
let mockGeneration = 1;

jest.mock('react-native-reanimated', () => {
  const official = jest.requireActual('react-native-reanimated/mock');
  const react = jest.requireActual<typeof import('react')>('react');
  const { Easing } = jest.requireActual<typeof import('react-native-reanimated/src/Easing')>('react-native-reanimated/src/Easing');
  return { ...official, Easing,
    useSharedValue: (initial: number) => react.useState(() => official.useSharedValue(initial))[0],
    withTiming: (value: number, config: { duration: number }, complete?: Timing['complete']) => {
      mockTimings.push({ value, duration: config.duration, complete }); return value;
    },
  };
});
jest.mock('react-native-worklets', () => ({
  ...jest.requireActual('react-native-worklets'),
  scheduleOnRN: (callback: (...args: unknown[]) => void, ...args: unknown[]) => callback(...args),
}));
jest.mock('react-native-safe-area-context', () => ({
  SafeAreaView: jest.requireActual('react-native').View,
  useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }),
}));
jest.mock('@/components/ui/ImmersiveOverlay/Gradient', () => {
  const react = jest.requireActual<typeof import('react')>('react');
  return { Gradient: (props: object) => react.createElement(jest.requireActual('react-native').View, { ...props, testID: 'native-gradient' }) };
});
jest.mock('expo-camera', () => {
  const react = jest.requireActual<typeof import('react')>('react');
  const Camera = react.forwardRef<{ takePictureAsync: typeof mockTakePicture }, object>((props, ref) => {
    react.useImperativeHandle(ref, () => ({ takePictureAsync: mockTakePicture }));
    react.useEffect(() => { mockCameraMount(); return mockCameraUnmount; }, []);
    return react.createElement(jest.requireActual('react-native').View, { ...props, testID: 'native-camera' });
  });
  return { CameraView: Camera, useCameraPermissions: () => [mockPermission, mockRequestPermission] };
});
jest.mock('expo-blur', () => ({ BlurView: jest.requireActual('react-native').View }));
jest.mock('expo-image-picker', () => ({
  launchImageLibraryAsync: (...args: unknown[]) => mockPicker(...args),
  UIImagePickerPreferredAssetRepresentationMode: { Compatible: 'compatible' },
}));
jest.mock('@/components/HapticTab', () => ({ HapticTab: () => null }));
jest.mock('@/components/ui/TabBarIcons', () => ({
  HomeIcon: () => null, PlusIcon: () => null, HeartIcon: () => null, MessageIcon: () => null, UserIcon: () => null,
}));
jest.mock('expo-router', () => {
  const react = jest.requireActual<typeof import('react')>('react');
  const { View, Pressable } = jest.requireActual<typeof import('react-native')>('react-native');
  const Tabs = Object.assign(({ children }: { children: React.ReactNode }) => react.createElement(View, {}, children), {
    Screen: ({ name, listeners }: { name: string; listeners?: (context: { navigation: { navigate: () => void } }) => { tabPress: (event: { preventDefault: () => void }) => void } }) =>
      name === 'sell' ? react.createElement(Pressable, { testID: 'sell-tab', onPress: () => listeners?.({ navigation: { navigate: jest.fn() } }).tabPress({ preventDefault: jest.fn() }) }) : null,
  });
  return { Tabs, useRouter: () => ({ push: mockPush, replace: mockReplace }), useNavigation: () => mockNavigation,
    useFocusEffect: (callback: () => void | (() => void)) => react.useEffect(callback, [callback]),
  };
});
jest.mock('@/features/sell', () => ({
  SellOverlayCapture: jest.requireActual<typeof import('@/features/sell/components/capture/SellOverlayCapture')>('@/features/sell/components/capture/SellOverlayCapture').SellOverlayCapture,
}));
jest.mock('@/store/authStore', () => ({
  getAuthSessionGeneration: () => mockGeneration,
  useAuthStore: jest.requireActual<typeof import('zustand')>('zustand').create(() => ({ authenticatedUid: 'owner', user: { id: 'owner' },
    identityUser: { id: 'owner', isActive: true }, isLoading: false, identityError: false })),
}));
jest.mock('@/hooks/useAuth', () => ({
  useUser: () => jest.requireMock('@/store/authStore').useAuthStore((state: {user: unknown}) => state.user),
  useAuthenticatedUid: () => jest.requireMock('@/store/authStore').useAuthStore((state: {authenticatedUid: string | null}) => state.authenticatedUid),
}));
jest.mock('@/store/chatStore', () => ({ useChatStore: () => 0, selectUnreadChatCount: () => () => 0 }));
jest.mock('@/services/authService', () => ({ AuthService: { hasPasswordProvider: () => true, isEmailVerified: () => true } }));
jest.mock('@/services/newSaleAdmission', () => ({
  assertSalePreparationAdmission: (uid: string, guard: () => void) => mockAdmission(uid, guard),
  eligibilityReadUnavailable: () => new Error('Eligibility unavailable'),
}));
jest.mock('@/hooks/useTradeAdmissionError', () => ({ useTradeAdmissionError: () => jest.fn() }));
jest.mock('@/lib/analytics', () => ({ track: jest.fn() }));
jest.mock('@/features/sell/services/aiService', () => ({ deleteDraftImagesFromStorage: jest.fn() }));
jest.mock('@/components/PrivateStorageImage', () => ({ PrivateStorageImage: () => null }));
jest.mock('@/hooks/useFirebaseUserId', () => ({ useFirebaseUserId: () => 'owner' }));

function complete(duration: number, value: number) {
  const animation = mockTimings.findLast(item => item.duration === duration && item.value === value && item.complete);
  if (!animation) throw new Error(`Animation missing: ${duration}/${value}`);
  act(() => animation.complete?.(true));
}
function activity(state: AppStateStatus) {
  act(() => { AppState.currentState = state; mockActivity.forEach(listener => listener(state)); });
}
const layout = { nativeEvent: { layout: { x: 0, y: 0, width: 390, height: 844 } } };

// Real TabLayout, operation lock, overlay/store, capture/camera-session hook and
// account-isolated draft persistence. Only native UI, SDK identity and admission
// transport are controlled. No synthetic onReady is supplied to the overlay.
describe('first sell entry through the real camera presentation', () => {
  beforeEach(async () => {
    jest.useFakeTimers(); jest.clearAllMocks(); mockTimings.length = 0; mockActivity.clear();
    await AsyncStorage.clear();
    useImmersiveOverlayStore.getState().reset();
    (auth as unknown as { currentUser: { uid: string } }).currentUser = { uid: 'owner' };
    mockGeneration = 1;
    useAuthStore.setState({ authenticatedUid: 'owner', user: { id: 'owner' }, identityUser: { id: 'owner', isActive: true },
      isLoading: false, identityError: false });
    useAuthSheetStore.getState().reset();
    mockPermission = { granted: false, status: 'undetermined', canAskAgain: true };
    mockAdmission.mockReset().mockImplementation(async (_uid, guard) => { guard(); });
    mockPicker.mockReset().mockResolvedValue({ canceled: true, assets: [] });
    jest.spyOn(AppState, 'addEventListener').mockImplementation((_event, listener) => {
      mockActivity.add(listener); return { remove: () => mockActivity.delete(listener) };
    });
  });
  afterEach(() => { jest.restoreAllMocks(); jest.useRealTimers(); });

  async function enter() {
    const screen = render(<TabLayout />);
    fireEvent.press(screen.getByTestId('sell-tab'));
    await act(async () => {});
    fireEvent(screen.getByTestId('immersive-overlay-layer'), 'layout', layout);
    fireEvent(screen.getByTestId('native-gradient'), 'sceneReady');
    complete(ENTERING_TIME, 1);
    await act(async () => {});
    return screen;
  }

  it('prepares one local camera during a suspended first admission, but does not edit a draft or capture before admission', async () => {
    let admit!: () => void;
    mockAdmission.mockImplementationOnce(() => new Promise(resolve => { admit = resolve; }));
    mockPermission = { granted: true, status: 'granted', canAskAgain: true };
    const screen = render(<TabLayout />);
    fireEvent.press(screen.getByTestId('sell-tab'));
    fireEvent(screen.getByTestId('immersive-overlay-layer'), 'layout', layout);
    const preview = screen.getByTestId('native-camera', { includeHiddenElements: true });
    expect(mockCameraMount).toHaveBeenCalledTimes(1);
    fireEvent(preview, 'cameraReady');
    complete(ENTERING_TIME, 1);
    await act(async () => {});
    expect(screen.getByTestId('sell-close-button')).toBeOnTheScreen();
    expect(screen.getByTestId('sell-capture-button')).toBeDisabled();
    fireEvent.press(screen.getByTestId('sell-capture-button'));
    expect(mockTakePicture).not.toHaveBeenCalled();
    expect(await draftService.loadDraft()).toBeNull();
    await act(async () => { admit(); });
    expect(screen.getByTestId('native-camera')).toBe(preview);
    expect(mockCameraMount).toHaveBeenCalledTimes(1);
    expect(mockCameraUnmount).not.toHaveBeenCalled();
    expect(screen.getByTestId('sell-capture-button')).toBeEnabled();
    expect(mockAdmission).toHaveBeenCalledTimes(1);
  });

  it('retains the real entry lock across rapid taps until the current admission finishes', async () => {
    let admit!: () => void;
    mockAdmission.mockImplementationOnce(() => new Promise(resolve => { admit = resolve; }));
    const screen = render(<TabLayout />);
    fireEvent.press(screen.getByTestId('sell-tab'));
    fireEvent.press(screen.getByTestId('sell-tab'));
    expect(mockAdmission).toHaveBeenCalledTimes(1);
    await act(async () => { admit(); });
  });

  it('releases the abandoned lock on OS pause without waiting for a generation, and an old finally cannot unlock the fresh request', async () => {
    const completions: Array<() => void> = [];
    mockAdmission.mockImplementation(() => new Promise(resolve => { completions.push(resolve); }));
    mockPermission = { granted: true, status: 'granted', canAskAgain: true };
    const screen = render(<TabLayout />);
    fireEvent.press(screen.getByTestId('sell-tab'));
    fireEvent(screen.getByTestId('immersive-overlay-layer'), 'layout', layout);
    activity('inactive'); activity('active');
    expect(mockAdmission).toHaveBeenCalledTimes(2);
    complete(ENTERING_TIME, 1);
    fireEvent(screen.getByTestId('native-camera'), 'cameraReady');
    await act(async () => { completions[0](); });
    fireEvent.press(screen.getByTestId('sell-tab'));
    expect(mockAdmission).toHaveBeenCalledTimes(2);
    expect(screen.getByTestId('sell-capture-button')).toBeDisabled();
    await act(async () => { completions[1](); });
    expect(screen.getByTestId('sell-capture-button')).toBeEnabled();
  });

  it.each(['admit', 'close'] as const)('holds a returned gallery result until foreground admission, then handles %s without losing or leaking it', async outcome => {
    mockPermission = { granted: true, status: 'granted', canAskAgain: true };
    const screen = await enter();
    let choose!: () => void, admit!: () => void;
    mockPicker.mockImplementationOnce(() => new Promise(resolve => { choose = () => resolve({ canceled: false, assets: [{uri: 'file:///synthetic-gallery.jpg'}] }); }));
    fireEvent.press(screen.getByTestId('sell-gallery-button'));
    mockAdmission.mockImplementationOnce(() => new Promise(resolve => { admit = resolve; }));
    activity('inactive'); activity('active');
    await act(async () => { choose(); });
    expect(screen.getByText('0 / 5')).toBeOnTheScreen();
    if (outcome === 'close') fireEvent.press(screen.getByTestId('sell-close-button'));
    await act(async () => { admit(); });
    if (outcome === 'admit') expect(screen.getByText('1 / 5')).toBeOnTheScreen();
    else {
      expect(screen.queryByText('1 / 5')).toBeNull();
      expect(screen.queryByTestId('native-camera', {includeHiddenElements: true})).toBeNull();
    }
  });

  it('uses the same iOS entry after first Auth and starts only one admission while the first preview prepares', async () => {
    Object.assign(auth, { currentUser: null });
    useAuthStore.setState({ authenticatedUid: null, user: null, identityUser: null });
    let admit!: () => void;
    mockAdmission.mockImplementationOnce(() => new Promise(resolve => { admit = resolve; }));
    mockPermission = { granted: true, status: 'granted', canAskAgain: true };
    const screen = render(<TabLayout />);
    fireEvent.press(screen.getByTestId('sell-tab'));
    expect(mockAdmission).not.toHaveBeenCalled();
    const afterAuth = useAuthSheetStore.getState().onSuccess;
    await act(async () => {
      Object.assign(auth, { currentUser: { uid: 'owner' } });
      useAuthStore.setState({ authenticatedUid: 'owner', user: { id: 'owner' }, identityUser: { id: 'owner', isActive: true } });
      useAuthSheetStore.getState().hide(); afterAuth?.();
    });
    fireEvent(screen.getByTestId('immersive-overlay-layer'), 'layout', layout);
    const preview = screen.getByTestId('native-camera', { includeHiddenElements: true });
    expect(mockAdmission).toHaveBeenCalledTimes(1);
    expect(mockReplace).toHaveBeenCalledWith('/(tabs)');
    expect(mockPush).not.toHaveBeenCalled();
    await act(async () => { admit(); });
    expect(screen.getByTestId('native-camera', { includeHiddenElements: true })).toBe(preview);
    expect(mockCameraMount).toHaveBeenCalledTimes(1);
    expect(mockAdmission).toHaveBeenCalledTimes(1);
  });

  it.each(['refusal', 'close', 'logout-same-owner'] as const)('never writes media or revives a pending preview after %s', async end => {
    let resolve!: () => void, reject!: (error: Error) => void;
    mockAdmission.mockImplementationOnce(() => new Promise((done, fail) => { resolve = done; reject = fail; }));
    mockPermission = { granted: true, status: 'granted', canAskAgain: true };
    const screen = render(<TabLayout />);
    fireEvent.press(screen.getByTestId('sell-tab'));
    fireEvent(screen.getByTestId('immersive-overlay-layer'), 'layout', layout);
    fireEvent(screen.getByTestId('native-camera', {includeHiddenElements: true}), 'cameraReady');
    complete(ENTERING_TIME, 1);
    const originalActor = auth.currentUser;
    if (end === 'refusal') await act(async () => { reject(new Error('Admission refused')); });
    if (end === 'close') fireEvent.press(screen.getByTestId('sell-close-button'));
    if (end === 'logout-same-owner') act(() => {
      Object.assign(auth, { currentUser: null });
      useAuthStore.setState({ authenticatedUid: null, user: null, identityUser: null });
      Object.assign(auth, { currentUser: originalActor });
      useAuthStore.setState({ authenticatedUid: 'owner', user: { id: 'owner' }, identityUser: { id: 'owner', isActive: true } });
    });
    if (end !== 'refusal') await act(async () => { resolve(); });
    expect(screen.queryByTestId('native-camera', { includeHiddenElements: true })).toBeNull();
    expect(mockTakePicture).not.toHaveBeenCalled();
    expect(AsyncStorage.setItem).not.toHaveBeenCalled();
    expect(mockPush).not.toHaveBeenCalled();
    expect(await draftService.loadDraft()).toBeNull();
  });

  it('keeps local preview across an OS interruption but discards old-generation admission responses', async () => {
    const completions: Array<() => void> = [];
    mockAdmission.mockImplementation(() => new Promise(resolve => { completions.push(resolve); }));
    mockPermission = { granted: true, status: 'granted', canAskAgain: true };
    const screen = render(<TabLayout />);
    fireEvent.press(screen.getByTestId('sell-tab'));
    fireEvent(screen.getByTestId('immersive-overlay-layer'), 'layout', layout);
    activity('inactive');
    expect(useImmersiveOverlayStore.getState().isActive).toBe(true);
    activity('active');
    act(() => { mockGeneration++; useAuthStore.setState({ isLoading: true }); });
    act(() => useAuthStore.setState({ isLoading: false }));
    complete(ENTERING_TIME, 1);
    const preview = screen.getByTestId('native-camera');
    fireEvent(preview, 'cameraReady');
    const current = completions.pop()!;
    await act(async () => { completions.forEach(finish => finish()); });
    expect(screen.getByTestId('sell-capture-button')).toBeDisabled();
    expect(AsyncStorage.setItem).not.toHaveBeenCalled();
    await act(async () => { current(); });
    expect(screen.getByTestId('sell-capture-button')).toBeEnabled();
    expect(screen.getByTestId('native-camera')).toBe(preview);
    expect(useImmersiveOverlayStore.getState().isActive).toBe(true);
  });

  it('keeps close/gallery available after first permission, before native readiness or another layout callback', async () => {
    const screen = await enter();
    expect(mockRequestPermission).toHaveBeenCalledTimes(1);
    activity('inactive');
    mockPermission = { granted: true, status: 'granted', canAskAgain: true };
    activity('active');
    await act(async () => {});
    expect(screen.getByTestId('native-camera')).toBeOnTheScreen();
    expect(screen.getByTestId('sell-close-button')).toBeOnTheScreen();
    expect(screen.getByTestId('sell-gallery-button')).toBeOnTheScreen();
    expect(screen.getByTestId('sell-capture-button')).toBeDisabled();
    expect(screen.queryByTestId('immersive-overlay-cancel')).toBeNull();
    const staleReady = screen.getByTestId('native-camera').props.onCameraReady;
    activity('background');
    activity('active');
    await act(async () => {});
    act(() => staleReady());
    expect(screen.getByTestId('sell-capture-button')).toBeDisabled();
    fireEvent(screen.getByTestId('native-camera'), 'cameraReady');
    expect(screen.getByTestId('sell-capture-button')).toBeEnabled();
    fireEvent.press(screen.getByTestId('sell-close-button'));
    await act(async () => {});
    complete(EXITING_TIME, 0);
    expect(useImmersiveOverlayStore.getState().isActive).toBe(false);
    expect(await draftService.loadDraft()).toEqual(expect.objectContaining({ photos: [], ownerUid: 'owner' }));
  });

  it('finishes its decorative transition even if Skia and the worklet never report completion', async () => {
    const screen = render(<TabLayout />);
    fireEvent.press(screen.getByTestId('sell-tab'));
    await act(async () => {});
    fireEvent(screen.getByTestId('immersive-overlay-layer'), 'layout', layout);
    // No sceneReady, content layout, cameraReady or animation-complete event.
    await act(async () => { jest.advanceTimersByTime(ENTERING_TIME); });
    expect(mockRequestPermission).toHaveBeenCalledTimes(1);
    expect(screen.getByTestId('sell-close-button')).toBeOnTheScreen();
    expect(screen.queryByTestId('immersive-overlay-cancel')).toBeNull();
    fireEvent.press(screen.getByTestId('sell-close-button'));
    await act(async () => {});
    complete(EXITING_TIME, 0);
    expect(useImmersiveOverlayStore.getState().isActive).toBe(false);
  });

  it('shows a denied permission and a recoverable native timeout instead of an invisible capture', async () => {
    const screen = await enter();
    activity('inactive');
    mockPermission = { granted: false, status: 'denied', canAskAgain: false };
    activity('active');
    expect(screen.getByText('Accès caméra requis')).toBeOnTheScreen();
    expect(screen.getByTestId('sell-close-button')).toBeOnTheScreen();
    activity('inactive');
    mockPermission = { granted: true, status: 'granted', canAskAgain: true };
    activity('active');
    await act(async () => { jest.advanceTimersByTime(8000); });
    expect(screen.getByText('Caméra indisponible')).toBeOnTheScreen();
    expect(screen.getByTestId('sell-gallery-button')).toBeOnTheScreen();
    expect(screen.getByTestId('sell-close-button')).toBeOnTheScreen();
  });
});
