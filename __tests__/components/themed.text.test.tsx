import { render, screen } from '@testing-library/react-native';
import React from 'react';

import ButtonView from '@/components/button-view';
import LookupComponent from '@/components/lookup-component';
import { BORDER_COLOR, Text, TEXT_COLOR } from '@/components/themed-text';

// React Native draws text black in dark mode too, so every app text needs a
// light/dark color (checked on devices by scripts/screenshot-matrix.sh).
describe('themed Text', () => {
  it('sets a light and a dark text color', () => {
    expect(TEXT_COLOR).toMatch(/(^| )text-\S+/);
    expect(TEXT_COLOR).toMatch(/(^| )dark:text-\S+/);
    expect(BORDER_COLOR).toMatch(/(^| )border-\S+/);
    expect(BORDER_COLOR).toMatch(/(^| )dark:border-\S+/);
  });

  it('applies the color, keeping the caller\'s classes', () => {
    render(<Text className="text-lg">plain</Text>);
    expect(screen.getByText('plain')).toHaveProp('className', `${TEXT_COLOR} text-lg`);
  });

  it('applies the color when the caller passes no classes', () => {
    render(<Text>bare</Text>);
    expect(screen.getByText('bare')).toHaveProp('className', TEXT_COLOR);
  });

  // (TouchableOpacity doesn't pass className to its host view under Jest, so the
  // button border is checked by the screenshot matrix instead.)
  it('colors the home button labels', () => {
    render(<ButtonView />);
    expect(screen.getByText('QuantiTray®')).toHaveProp('className', expect.stringContaining(TEXT_COLOR));
  });

  it('colors the lookup labels and the typed count', () => {
    render(<LookupComponent testtype="quanti2k" />);
    expect(screen.getByText('Positive Wells')).toHaveProp('className', TEXT_COLOR);
    expect(screen.getByTestId('qt2k-large')).toHaveProp('className', TEXT_COLOR);
  });
});
