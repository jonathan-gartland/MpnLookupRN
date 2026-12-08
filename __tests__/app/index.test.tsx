import { render, screen, within } from '@testing-library/react-native';
import { StatusBar } from 'expo-status-bar';
import * as React from 'react';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';

import App from '@/app/index';

const METRICS = {
  frame: { x: 0, y: 0, width: 390, height: 844 },
  insets: { top: 47, left: 0, right: 0, bottom: 34 },
};

describe('App', () => {
  it('renders one keyboard toolbar outside the safe area, so it sits on the keyboard', () => {
    render(
      <SafeAreaProvider initialMetrics={METRICS}>
        <App />
      </SafeAreaProvider>,
    );
    expect(screen.getAllByTestId('keyboard.toolbar')).toHaveLength(1);
    const safeArea = screen.UNSAFE_getByType(SafeAreaView);
    expect(within(safeArea).getByTestId('screen-content')).toBeOnTheScreen();
    expect(within(safeArea).queryByTestId('keyboard.toolbar')).toBeNull();
    expect(screen.getByTestId('mpnl-title')).toBeOnTheScreen();
  });

  it('sets the status bar icons to follow the light/dark theme', () => {
    render(
      <SafeAreaProvider initialMetrics={METRICS}>
        <App />
      </SafeAreaProvider>,
    );
    expect(screen.UNSAFE_getByType(StatusBar).props.style).toBe('auto');
  });
});
