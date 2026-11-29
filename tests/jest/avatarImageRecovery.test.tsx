import React from 'react';
import {fireEvent, render, screen} from '@testing-library/react-native';
import {Image} from 'expo-image';

import {Avatar} from '@/components/ui/Avatar';

it('remplace une image indisponible par les initiales et réessaie une nouvelle URI', () => {
  const view = render(<Avatar source="https://example.test/expired.jpg" name="Camille Roy"/>);
  const expiredImage = screen.UNSAFE_getByType(Image);
  fireEvent(expiredImage, 'error', {error: 'HTTP 403'});
  expect(screen.getByText('CR')).toBeOnTheScreen();
  expect(screen.UNSAFE_queryByType(Image)).toBeNull();

  view.rerender(<Avatar source="https://example.test/current.jpg" name="Camille Roy"/>);
  expect(screen.UNSAFE_getByType(Image).props.source).toEqual({uri: 'https://example.test/current.jpg'});
  expect(screen.queryByText('CR')).toBeNull();

  // A delayed native failure for the removed image must not hide its successor.
  fireEvent(expiredImage, 'error', {error: 'late HTTP 403'});
  expect(screen.UNSAFE_getByType(Image).props.source).toEqual({uri: 'https://example.test/current.jpg'});
});

it('garde les initiales quand la photo publique est masquée et accepte un nom vide', () => {
  const view = render(<Avatar source={null} name="Camille Roy"/>);
  expect(screen.getByText('CR')).toBeOnTheScreen();
  expect(screen.UNSAFE_queryByType(Image)).toBeNull();
  expect(() => view.rerender(<Avatar source={null} name="   "/>)).not.toThrow();
});
