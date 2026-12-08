/* eslint-disable ts/ban-ts-comment */
/* eslint-disable no-restricted-globals */

// Testing Library 13 registers its Jest matchers automatically on import (no extend-expect).

// Reanimated 4.5 / worklets 0.10 need their native module at import time, which Jest
// doesn't have. Same mocks as the Obytes v10 template.
jest.mock('react-native-worklets', () => ({
  __esModule: true,
  default: {},
}));

jest.mock('react-native-reanimated', () => {
  const View = require('react-native').View;

  return {
    __esModule: true,
    default: {
      View,
      ScrollView: View,
      createAnimatedComponent: (component: any) => component,
    },
    useSharedValue: jest.fn(() => ({ value: 0 })),
    useAnimatedStyle: jest.fn(fn => fn()),
    withTiming: jest.fn(value => value),
    withSpring: jest.fn(value => value),
    withDecay: jest.fn(value => value),
    withDelay: jest.fn((_, value) => value),
    withRepeat: jest.fn(value => value),
    withSequence: jest.fn((...values) => values[0]),
    cancelAnimation: jest.fn(),
    Easing: {
      linear: jest.fn(),
      ease: jest.fn(),
      quad: jest.fn(),
      cubic: jest.fn(),
      bezier: jest.fn(),
      in: jest.fn(fn => fn),
      out: jest.fn(fn => fn),
      inOut: jest.fn(fn => fn),
    },
    FadeIn: { duration: jest.fn(() => ({})) },
    FadeOut: { duration: jest.fn(() => ({})) },
    FadeInDown: { duration: jest.fn(() => ({})) },
    FadeInUp: { duration: jest.fn(() => ({})) },
    FadeInLeft: { duration: jest.fn(() => ({})) },
    FadeInRight: { duration: jest.fn(() => ({})) },
    SlideInDown: { duration: jest.fn(() => ({})) },
    SlideInUp: { duration: jest.fn(() => ({})) },
    SlideInLeft: { duration: jest.fn(() => ({})) },
    SlideInRight: { duration: jest.fn(() => ({})) },
    Layout: {},
    Keyframe: jest.fn(),
  };
});

// Mock react-native-mmkv (v4 runs on Nitro Modules, which have no native side in Jest).
// Same mock as the Obytes v9 template.
jest.mock('react-native-mmkv', () => ({
  MMKV: jest.fn(() => ({
    set: jest.fn(),
    getString: jest.fn(),
    getNumber: jest.fn(),
    getBoolean: jest.fn(),
    delete: jest.fn(),
    clearAll: jest.fn(),
    getAllKeys: jest.fn(() => []),
  })),
  useMMKVString: jest.fn((_key: string) => [undefined, jest.fn()]),
  useMMKVNumber: jest.fn((_key: string) => [undefined, jest.fn()]),
  useMMKVBoolean: jest.fn((_key: string) => [undefined, jest.fn()]),
  useMMKVObject: jest.fn((_key: string) => [undefined, jest.fn()]),
  createMMKV: jest.fn(() => ({
    set: jest.fn(),
    getString: jest.fn(),
    getNumber: jest.fn(),
    getBoolean: jest.fn(),
    remove: jest.fn(),
    delete: jest.fn(),
    clearAll: jest.fn(),
    getAllKeys: jest.fn(() => []),
  })),
}));

// react-hook form setup for testing
// @ts-expect-error
global.window = {};
// @ts-expect-error
global.window = global;

// Expo installs these globals lazily (expo/src/winter/runtime.native.ts). Load them
// during setup: otherwise a teardown that reads every global (Stryker's coverage
// environment does) loads them after the test scope closes, and Jest 30 throws
// "You are trying to `require` a file outside of the scope of the test code".
for (const name of [
  'TextDecoderStream',
  'TextEncoderStream',
  'URL',
  'URLSearchParams',
  'DOMException',
  '__ExpoImportMetaRegistry',
  'structuredClone',
  'fetch',
]) {
  // eslint-disable-next-line ts/no-unused-expressions
  (globalThis as Record<string, unknown>)[name];
}

// react-native-keyboard-controller ships a Jest mock; give its toolbar the real component's testID
jest.mock('react-native-keyboard-controller', () => {
  const React = jest.requireActual('react');
  const { View } = jest.requireActual('react-native');
  const mock = jest.requireActual('react-native-keyboard-controller/jest');
  return {
    ...mock,
    KeyboardToolbar: (props: object) => React.createElement(View, { ...props, testID: 'keyboard.toolbar' }),
  };
});
