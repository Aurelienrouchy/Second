import React from 'react';
import { AppState, Keyboard, type AppStateStatus } from 'react-native';
import { act, cleanup, render } from '@testing-library/react-native';
import { auth } from '@/config/firebaseConfig';
import type { ImmersivePresentation } from '@/store/immersiveOverlayStore';
import CaptureScreen from '@/app/sell/capture';
import { SellOverlayCapture } from '@/features/sell/components/capture/SellOverlayCapture';

let mockFocused = true;
let mockKeyboardVisible = true;
const mockFocusListeners = new Map<string, Set<() => void>>();
const mockActivityListeners = new Set<(state: AppStateStatus) => void>();
const mockNavigation = {
  isFocused: () => mockFocused,
  addListener: (event: string, listener: () => void) => {
    if (!mockFocusListeners.has(event)) mockFocusListeners.set(event, new Set());
    mockFocusListeners.get(event)!.add(listener);
    return () => { mockFocusListeners.get(event)?.delete(listener); };
  },
};
const mockDraft = { id: 'synthetic-draft', ownerUid: 'owner', photos: [], storageUrls: [], aiResult: null };
const frames = new Map<number, FrameRequestCallback>();
let nextFrame = 0;

jest.mock('expo-router', () => {
  const react = jest.requireActual<typeof import('react')>('react');
  return {
    useRouter: () => ({ push: jest.fn(), replace: jest.fn() }),
    useLocalSearchParams: () => ({}),
    useNavigation: () => mockNavigation,
    useFocusEffect: (effect: () => void | (() => void)) => react.useEffect(() => {
      let teardown = mockFocused ? effect() : undefined;
      const focus = mockNavigation.addListener('focus', () => { teardown?.(); teardown = effect(); });
      const blur = mockNavigation.addListener('blur', () => { teardown?.(); teardown = undefined; });
      return () => { teardown?.(); focus(); blur(); };
    }, [effect]),
  };
});
jest.mock('react-native-safe-area-context', () => ({ useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }) }));
jest.mock('@/store/authStore', () => ({
  getAuthSessionGeneration: () => 1,
  useAuthStore: jest.requireActual<typeof import('zustand')>('zustand').create(() => ({ authenticatedUid: 'owner' })),
}));
jest.mock('@/features/sell/hooks/useSellExitGuard', () => ({ useSellExitGuard: () => {} }));
jest.mock('@/lib/analytics', () => ({ track: jest.fn() }));
jest.mock('@/features/sell/services/draftService', () => ({
  __esModule: true,
  default: { assertCurrentOwner: jest.fn(), loadDraft: async () => mockDraft,
    startNewDraft: async () => mockDraft, saveDraft: jest.fn(), updateDraftPhotos: async () => mockDraft },
  createEmptyDraft: () => mockDraft, hasDraftProgress: () => false,
}));
jest.mock('@/components/PrivateStorageImage', () => ({ PrivateStorageImage: () => null }));
jest.mock('@/features/sell', () => ({
  PermissionDenied: jest.requireActual('@/features/sell/components/capture/PermissionDenied').PermissionDenied,
  TopControls: jest.requireActual('@/features/sell/components/capture/TopControls').TopControls,
  ThumbnailStrip: jest.requireActual('@/features/sell/components/capture/ThumbnailStrip').ThumbnailStrip,
  CameraControlsRow: jest.requireActual('@/features/sell/components/capture/CameraControlsRow').CameraControlsRow,
}));
jest.mock('expo-camera', () => {
  const react = jest.requireActual<typeof import('react')>('react');
  const Camera = react.forwardRef<unknown, { onCameraReady: () => void }>((props, ref) => {
    react.useImperativeHandle(ref, () => ({ takePictureAsync: jest.fn() }));
    react.useLayoutEffect(() => props.onCameraReady(), []);
    return react.createElement(jest.requireActual('react-native').View);
  });
  return { CameraView: Camera, useCameraPermissions: () => [{ granted: true, status: 'granted' }, jest.fn()] };
});
jest.mock('expo-blur', () => ({ BlurView: jest.requireActual('react-native').View }));
jest.mock('react-native-reanimated', () => {
  const native = jest.requireActual('react-native-reanimated/mock');
  const react = jest.requireActual<typeof import('react')>('react');
  return { ...native, useSharedValue: (initial: number) => react.useState(() => native.useSharedValue(initial))[0] };
});

function activity(state: AppStateStatus) {
  act(() => { AppState.currentState = state; mockActivityListeners.forEach(listener => listener(state)); });
}
function focus(focused: boolean) {
  act(() => { mockFocused = focused; mockFocusListeners.get(focused ? 'focus' : 'blur')?.forEach(listener => listener()); });
}
function frame() {
  act(() => { const pending = [...frames.values()]; frames.clear(); pending.forEach(callback => callback(0)); });
}
const presentation: ImmersivePresentation = { visible: true, active: true, entranceFinished: true, onReady: jest.fn() };

beforeEach(() => {
  mockFocused = true; mockKeyboardVisible = true; frames.clear(); nextFrame = 0;
  mockFocusListeners.clear(); mockActivityListeners.clear();
  Object.assign(auth, { currentUser: { uid: 'owner' } });
  jest.spyOn(Keyboard, 'dismiss').mockImplementation(() => { mockKeyboardVisible = false; });
  jest.spyOn(AppState, 'addEventListener').mockImplementation((_event, listener) => {
    mockActivityListeners.add(listener); return { remove: () => { mockActivityListeners.delete(listener); } };
  });
  jest.spyOn(global, 'requestAnimationFrame').mockImplementation(callback => { frames.set(++nextFrame, callback); return nextFrame; });
  jest.spyOn(global, 'cancelAnimationFrame').mockImplementation(id => { frames.delete(id); });
});
afterEach(() => { cleanup(); jest.restoreAllMocks(); });

it.each(['route', 'overlay'] as const)('dismisses the restored Auth keyboard only when the %s camera is focused after the notification return', async surface => {
  AppState.currentState = 'inactive';
  render(surface === 'route' ? <CaptureScreen /> : <SellOverlayCapture presentation={presentation} onClose={jest.fn()} onContinue={jest.fn()} />);
  expect(Keyboard.dismiss).not.toHaveBeenCalled();
  activity('active');
  expect(mockKeyboardVisible).toBe(false);
  // UIKit can restore the prior secure field as the permission sheet finishes.
  // The scoped next-frame pass must dismiss that restoration as well.
  mockKeyboardVisible = true;
  frame();
  expect(mockKeyboardVisible).toBe(false);
  expect(Keyboard.dismiss).toHaveBeenCalledTimes(2);
  await act(async () => {});
});

it.each(['route', 'overlay'] as const)('cancels the %s camera frame on blur and never dismisses the next screen keyboard', async surface => {
  render(surface === 'route' ? <CaptureScreen /> : <SellOverlayCapture presentation={presentation} onClose={jest.fn()} onContinue={jest.fn()} />);
  expect(Keyboard.dismiss).toHaveBeenCalledTimes(1);
  focus(false);
  mockKeyboardVisible = true;
  frame();
  activity('background'); activity('active');
  expect(mockKeyboardVisible).toBe(true);
  expect(Keyboard.dismiss).toHaveBeenCalledTimes(1);
  await act(async () => {});
});

it('does not dismiss from an overlay closing before the next frame or from an unmounted route', async () => {
  const props = { onClose: jest.fn(), onContinue: jest.fn() };
  const overlay = render(<SellOverlayCapture {...props} presentation={presentation} />);
  expect(Keyboard.dismiss).toHaveBeenCalledTimes(1);
  overlay.rerender(<SellOverlayCapture {...props} presentation={{ ...presentation, active: false }} />);
  mockKeyboardVisible = true; frame(); activity('active');
  expect(mockKeyboardVisible).toBe(true);
  expect(Keyboard.dismiss).toHaveBeenCalledTimes(1);
  overlay.unmount();
  const route = render(<CaptureScreen />);
  expect(Keyboard.dismiss).toHaveBeenCalledTimes(2);
  route.unmount(); mockKeyboardVisible = true; frame(); activity('active');
  expect(mockKeyboardVisible).toBe(true);
  expect(Keyboard.dismiss).toHaveBeenCalledTimes(2);
  await act(async () => {});
});
