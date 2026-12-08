import React from 'react';
import '@testing-library/jest-dom';
import { render, screen, fireEvent, within } from '@testing-library/react-native';

import ButtonView from '@/components/button-view';
import { HEADING_MAX_FONT_SCALE, TITLE_MAX_FONT_SCALE } from '@/components/themed-text';
import { Linking, Text, TouchableOpacity } from 'react-native';

describe('Home', () => {

  beforeEach(() => {
    render(<ButtonView />);
  });

  // afterEach(() => {});

  it('renders MPN Lookup Home view, all 4 buttons and title visible', () => {
    const title = screen.getByTestId('mpnl-title');
    const qtButton = screen.getByTestId('qt-button');
    const qt2kButton = screen.getByTestId('qt2k-button');
    const qtLButton = screen.getByTestId('qtl-button');
    const aboutButton = screen.getByTestId('about-button');
    const onPressMock = jest.fn();

    expect(title).toBeOnTheScreen();
    expect(title.props.children).toBe('MPN Lookup');
    expect(qtButton).toBeOnTheScreen();
    expect(qt2kButton).toBeOnTheScreen();
    expect(qtLButton).toBeOnTheScreen();
    expect(aboutButton).toBeOnTheScreen();
  });

  it('onTouchableOpacityPress is called when pressed', () => {
    // practice with mocks, if I had composed the components as standalone react
    // components, I could test them using similar methods
    const onTouchableOpacityPressMock = jest.fn();
    const { getByTestId } = render(
      <TouchableOpacity
        testID="about-button"
        onPress={() => onTouchableOpacityPressMock('about-button')}
      >
        <Text>About</Text>
      </TouchableOpacity>);
    fireEvent.press(getByTestId('about-button'));
    expect(onTouchableOpacityPressMock).toHaveBeenCalledWith('about-button');
  });


  it("clicks the About button and verifies Have Fun! text", async () => {
    fireEvent.press(screen.getByText("About"));
    expect(await screen.findByText(/have fun!/i)).toBeOnTheScreen();
  });

  it("clicks the Quantitray&reg; button and verifies text", async () => {
    fireEvent.press(screen.getByTestId("qt-button"));
    expect(await screen.findByText(/Quantitray/i)).toBeOnTheScreen();
  });

  it("clicks the Quantitray2000$reg; button and verifies text", async () => {
    fireEvent.press(screen.getByTestId("qt2k-button"));
    expect(await screen.findByText(/Quantitray2000/i)).toBeOnTheScreen();
  });

  it("clicks the Legiolert button and verifies Have Fun! text", async () => {
    fireEvent.press(screen.getByText("Legiolert"));
    expect(await screen.findByText(/Legiolert MPN/i)).toBeOnTheScreen();
  });
});

describe('Back navigation', () => {
  const HOME_BUTTONS = ['qt-button', 'qt2k-button', 'qtl-button', 'about-button'];

  it('has no Back button on the home screen', () => {
    render(<ButtonView />);
    expect(screen.queryByTestId('back-button')).toBeNull();
  });

  it.each([
    ['qt-button', 'QuantiTray® MPN'],
    ['qt2k-button', 'QuantiTray2000® MPN'],
    ['qtl-button', 'Legiolert MPN'],
    ['about-button', 'How to use the App'],
  ])('%s opens its screen, and Back returns home', (button, heading) => {
    render(<ButtonView />);
    fireEvent.press(screen.getByTestId(button));
    expect(screen.getByText(heading)).toBeOnTheScreen();
    expect(screen.queryByTestId('qt-button')).toBeNull();

    fireEvent.press(screen.getByTestId('back-button'));
    expect(screen.queryByText(heading)).toBeNull();
    for (const id of HOME_BUTTONS)
      expect(screen.getByTestId(id)).toBeOnTheScreen();
  });

  it('shows the lookup inputs only on the test screens', () => {
    render(<ButtonView />);
    expect(screen.queryByTestId('lookup-area')).toBeNull();

    fireEvent.press(screen.getByTestId('about-button'));
    expect(screen.queryByTestId('lookup-area')).toBeNull();

    fireEvent.press(screen.getByTestId('back-button'));
    fireEvent.press(screen.getByTestId('qt-button'));
    expect(screen.getByTestId('lookup-area')).toBeOnTheScreen();
  });

  it('opens the mpn-lookup package page from About', () => {
    const openURL = jest.spyOn(Linking, 'openURL').mockResolvedValue(undefined);
    render(<ButtonView />);
    fireEvent.press(screen.getByTestId('about-button'));
    fireEvent.press(screen.getByText('click here for more info'));
    expect(openURL).toHaveBeenCalledWith('https://www.npmjs.com/package/mpn-lookup');
    openURL.mockRestore();
  });

  it('keeps Back outside the scrolling content so it stays pinned', () => {
    render(<ButtonView />);
    fireEvent.press(screen.getByTestId('about-button'));
    expect(screen.getByTestId('back-button')).toBeOnTheScreen();
    expect(
      within(screen.getByTestId('screen-content')).queryByTestId('back-button'),
    ).toBeNull();
  });

  it('scrolls the header with the content so large text can\'t push the screen out of reach', () => {
    render(<ButtonView />);
    for (const button of ['qt-button', 'about-button']) {
      fireEvent.press(screen.getByTestId(button));
      const content = within(screen.getByTestId('screen-content'));
      expect(content.getByTestId('header')).toBeOnTheScreen();
      expect(content.getByTestId('mpnl-title')).toBeOnTheScreen();
      fireEvent.press(screen.getByTestId('back-button'));
    }
    expect(within(screen.getByTestId('screen-content')).getByTestId('header')).toBeOnTheScreen();
  });

  it('caps how far the title, headings and button labels grow with the system text size', () => {
    render(<ButtonView />);
    expect(TITLE_MAX_FONT_SCALE).toBe(1.5);
    expect(HEADING_MAX_FONT_SCALE).toBe(2);
    expect(screen.getByTestId('mpnl-title')).toHaveProp('maxFontSizeMultiplier', TITLE_MAX_FONT_SCALE);
    expect(screen.getByText('About')).toHaveProp('maxFontSizeMultiplier', HEADING_MAX_FONT_SCALE);
    fireEvent.press(screen.getByTestId('qt-button'));
    expect(screen.getByText('Back')).toHaveProp('maxFontSizeMultiplier', HEADING_MAX_FONT_SCALE);
    expect(screen.getByText('QuantiTray® MPN')).toHaveProp('maxFontSizeMultiplier', HEADING_MAX_FONT_SCALE);
    expect(screen.getByText('Positive Wells')).toHaveProp('maxFontSizeMultiplier', HEADING_MAX_FONT_SCALE);
  });

  it('keeps a focused input clear of the keyboard', () => {
    render(<ButtonView />);
    expect(screen.getByTestId('screen-content')).toHaveProp('bottomOffset', 24);
    expect(screen.getByTestId('screen-content')).toHaveProp('keyboardShouldPersistTaps', 'handled');
  });
});
