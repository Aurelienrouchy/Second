import React from 'react';
import { act, fireEvent, render } from '@testing-library/react-native';
import VisualSearchCamera from '@/features/search/components/VisualSearchCamera';

const mockTakePicture = jest.fn();
const mockCameraProps = jest.fn();

jest.mock('react-native-safe-area-context', () => ({ useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }) }));
jest.mock('@/lib/analytics', () => ({ track: jest.fn() }));
jest.mock('expo-camera', () => {
  const react = jest.requireActual<typeof import('react')>('react');
  // Match expo-camera's documented native contract: the preview does not host
  // React children. The old implementation therefore loses every control here.
  const Camera = react.forwardRef<{ takePictureAsync: typeof mockTakePicture }, { children?: React.ReactNode }>((props, ref) => {
    mockCameraProps(props);
    react.useImperativeHandle(ref, () => ({ takePictureAsync: mockTakePicture }));
    return react.createElement(jest.requireActual('react-native').View, { testID: 'native-visual-camera' });
  });
  return { CameraView: Camera, useCameraPermissions: () => [{ granted: true, status: 'granted', canAskAgain: true }, jest.fn()] };
});

describe('visual search camera native surface', () => {
  beforeEach(() => { jest.clearAllMocks(); });

  it('keeps the controls outside the preview, including close, flip and capture/retake', async () => {
    mockTakePicture.mockResolvedValueOnce({ uri: 'file:///synthetic-search.jpg' });
    const onClose = jest.fn();
    const onPhotoCapture = jest.fn();
    const screen = render(<VisualSearchCamera source="home" onClose={onClose} onPhotoCapture={onPhotoCapture} />);
    expect(mockCameraProps.mock.calls.at(-1)?.[0].children).toBeUndefined();
    expect(screen.getByLabelText('Fermer la recherche visuelle')).toBeOnTheScreen();
    fireEvent.press(screen.getByLabelText('Retourner la caméra'));
    expect(mockCameraProps.mock.calls.at(-1)?.[0].facing).toBe('front');
    await act(async () => { fireEvent.press(screen.getByLabelText('Rechercher par photo')); });
    expect(screen.getByText('Reprendre')).toBeOnTheScreen();
    expect(onPhotoCapture).not.toHaveBeenCalled();
    fireEvent.press(screen.getByText('Reprendre'));
    expect(screen.getByLabelText('Fermer la recherche visuelle')).toBeOnTheScreen();
    fireEvent.press(screen.getByLabelText('Fermer la recherche visuelle'));
    expect(onClose).toHaveBeenCalledTimes(1);
  });
});
