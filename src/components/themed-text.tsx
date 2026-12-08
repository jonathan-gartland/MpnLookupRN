import type { TextProps } from 'react-native';
import * as React from 'react';
import { Text as RNText } from 'react-native';

// React Native draws Text black whatever the color scheme, which disappears on the
// dark background (src/app/index.tsx). These follow the system light/dark setting.
export const TEXT_COLOR = 'text-neutral-900 dark:text-neutral-100';
export const BORDER_COLOR = 'border-black dark:border-neutral-300';

// Drop-in for React Native's Text. A color in `style` still wins over the default.
export function Text({ className, ...props }: TextProps) {
  return <RNText className={className ? `${TEXT_COLOR} ${className}` : TEXT_COLOR} {...props} />;
}
