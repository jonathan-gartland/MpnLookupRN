import * as React from 'react';
import { useColorScheme } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import ButtonView from '@/components/button-view';

// Former react-native/Libraries/NewAppScreen colors (removed in React Native 0.81)
const BACKGROUND = { dark: '#222', light: '#F3F3F3' };

function App(): React.JSX.Element {
  const isDarkMode = useColorScheme() === 'dark';

  // Android 16 draws edge-to-edge, so the real insets keep content clear of the
  // status bar, notch and navigation bar on both platforms. Expo Router provides
  // the SafeAreaProvider.
  return (
    <SafeAreaView
      style={{
        flex: 1,
        backgroundColor: isDarkMode ? BACKGROUND.dark : BACKGROUND.light,
      }}
    >
      <ButtonView />
    </SafeAreaView>
  );
}

export default App;
