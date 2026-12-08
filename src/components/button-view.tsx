import * as React from 'react';
import { useState } from 'react';
import { Linking, Text as RNText, TouchableOpacity, View } from 'react-native';
import { KeyboardAwareScrollView } from 'react-native-keyboard-controller';
import { withUniwind } from 'uniwind';

import LookupComponent from './lookup-component';
import { BORDER_COLOR, HEADING_MAX_FONT_SCALE, Text, TITLE_MAX_FONT_SCALE } from './themed-text';

// Scrolls a focused input above the keyboard. withUniwind maps className props to style props.
const ScrollView = withUniwind(KeyboardAwareScrollView);

type Screen = 'home' | 'quanti' | 'quanti2k' | 'legio' | 'about';

// Space kept between a focused input and the keyboard toolbar
const KEYBOARD_GAP = 24;

const BUTTON = `my-2.5 min-h-[100px] w-full max-w-[300px] items-center justify-center rounded-[20px] border-2 ${BORDER_COLOR}`;
const BUTTON_TEXT = 'text-center text-2xl';

type NavButtonProps = {
  testID: string;
  label: string;
  onPress: () => void;
};

function NavButton({ testID, label, onPress }: NavButtonProps) {
  return (
    <TouchableOpacity testID={testID} onPress={onPress} className={BUTTON}>
      <Text className={BUTTON_TEXT} maxFontSizeMultiplier={HEADING_MAX_FONT_SCALE}>{label}</Text>
    </TouchableOpacity>
  );
}

function About(): React.JSX.Element {
  return (
    <View className="items-center p-2.5">
      <Text className={`mb-2.5 border-b-2 ${BORDER_COLOR} text-center text-lg`}>
        How to use the App
      </Text>
      <Text className="py-[15px]">
        Click on the test you need to perform to get started.
      </Text>
      <Text className="py-[15px]">
        Enter the number of positive wells in the sample.
      </Text>
      <Text className="py-[15px]">
        Now the Most Probable Number is displayed.
      </Text>
      <Text className="py-[15px]">
        If a confidence range exists, it will be shown.
      </Text>
      <Text className="py-[15px]">Have Fun!</Text>
      <RNText
        className="mt-2.5 py-[15px] text-blue-600 underline dark:text-blue-400"
        onPress={() =>
          Linking.openURL('https://www.npmjs.com/package/mpn-lookup')}
      >
        click here for more info
      </RNText>
    </View>
  );
}

// The current screen scrolls under the header (so large text never hides the content),
// and on test/about screens a Back button is pinned to the bottom.
function ButtonView() {
  const [screen, setScreen] = useState<Screen>('home');
  return (
    <View className="flex-1">
      <ScrollView
        // A new key per screen starts each one scrolled to the top
        key={screen}
        testID="screen-content"
        className="flex-1"
        contentContainerClassName="items-center px-4 pb-4"
        keyboardShouldPersistTaps="handled"
        bottomOffset={KEYBOARD_GAP}
      >
        <View testID="header" className="items-center pt-8 pb-6">
          <Text testID="mpnl-title" className="text-center text-5xl" maxFontSizeMultiplier={TITLE_MAX_FONT_SCALE}>
            MPN Lookup
          </Text>
          <Text className="text-center text-[10px]">
            Built using Obytes Starter (create-obytes-app)
          </Text>
        </View>
        {screen === 'home' && (
          <>
            <NavButton testID="qt-button" label="QuantiTray®" onPress={() => setScreen('quanti')} />
            <NavButton testID="qt2k-button" label="QuantiTray®2000" onPress={() => setScreen('quanti2k')} />
            <NavButton testID="qtl-button" label="Legiolert" onPress={() => setScreen('legio')} />
            <NavButton testID="about-button" label="About" onPress={() => setScreen('about')} />
          </>
        )}
        {(screen === 'quanti' || screen === 'quanti2k' || screen === 'legio') && (
          <View className="w-full">
            <LookupComponent testtype={screen} />
          </View>
        )}
        {screen === 'about' && <About />}
      </ScrollView>
      {screen !== 'home' && (
        <View className="items-center px-4 pb-2">
          <NavButton testID="back-button" label="Back" onPress={() => setScreen('home')} />
        </View>
      )}
    </View>
  );
}

export default ButtonView;
