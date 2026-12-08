import { StatusBar } from 'expo-status-bar';
import * as React from 'react';
import { useColorScheme } from 'react-native';
import { KeyboardToolbar } from 'react-native-keyboard-controller';
import { SafeAreaView } from 'react-native-safe-area-context';

import ButtonView from '@/components/button-view';

// Former react-native/Libraries/NewAppScreen colors (removed in React Native 0.81)
const BACKGROUND = { dark: '#222', light: '#F3F3F3' };

function App(): React.JSX.Element {
  const isDarkMode = useColorScheme() === 'dark';

  // Android 16 draws edge-to-edge, so the real insets keep content clear of the
  // status bar, notch and navigation bar on both platforms. Expo Router provides
  // the SafeAreaProvider.
  // One toolbar above the keyboard for every input: Done closes the number pad, which has no
  // return key on iOS, and the arrows move between inputs. It sits outside SafeAreaView because it
  // positions itself from the bottom of the screen; inside, the bottom inset lifted it off the
  // keyboard and left it partly on screen while hidden.
  return (
    <>
      <SafeAreaView
        style={{
          flex: 1,
          backgroundColor: isDarkMode ? BACKGROUND.dark : BACKGROUND.light,
        }}
      >
        <ButtonView />
      </SafeAreaView>
      <KeyboardToolbar />
      {/* Dark icons on the light background and light icons on the dark one. Without it, Android
          drew light icons on the light background. */}
      <StatusBar style="auto" />
    </>
  );
}

export default App;
