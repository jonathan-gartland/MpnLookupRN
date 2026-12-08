import React from "react";
import "@testing-library/jest-dom";
import { render, screen, fireEvent } from "@testing-library/react-native";
import { Keyboard, Platform } from "react-native";
import LookupComponent from "@/components/lookup-component";

describe("LookupComponent", () => {
  it("renders QuantiTray input and looks up MPN", () => {
    render(<LookupComponent testtype="quanti" />);
    const mpnNum =  screen.getByTestId('qt-mpn-number');
    expect(mpnNum).toBeDefined();
  });

  it("renders QuantiTray2000 inputs and calculates MPN", () => {
    // const { debug } =
    render(<LookupComponent testtype="quanti2k" />);
    // debug();
    const largeInput = screen.getByTestId(/qt2k-large/i);
    const smallInput = screen.getByTestId(/qt2k-small/i);
    // debug(largeInput);
    // debug(smallInput);

    // fireEvent.change(largeInput, { target: { value: "10" } });
    // fireEvent.change(smallInput, { target: { value: "5" } });

    // debug();

    expect(screen.getByText(/QuantiTray2000/i)).toBeDefined();
    // expect(largeInput).toHaveValue("10");
    // expect(smallInput).toHaveValue("5");
  });
  it("renders Legiolert inputs and calculates MPN", () => {
    render(<LookupComponent testtype="legio" />);
    // changeText takes the typed string; passing an event-like object made the count NaN
    fireEvent.changeText(screen.getByTestId("legio-large"), "5");
    fireEvent.changeText(screen.getByTestId("legio-small"), "5");
    expect(screen.getByText(/Legiolert/i)).toBeOnTheScreen();
    expect(screen.getByText("MPN: 19.4")).toBeOnTheScreen();
  });
});

describe("LookupComponent test type", () => {
  const HEADINGS = {
    quanti: "QuantiTray® MPN",
    quanti2k: "QuantiTray2000® MPN",
    legio: "Legiolert MPN",
  };

  it.each(Object.keys(HEADINGS))("shows only the %s calculator", (testtype) => {
    render(<LookupComponent testtype={testtype} />);
    for (const [type, heading] of Object.entries(HEADINGS)) {
      if (type === testtype)
        expect(screen.getByText(heading)).toBeOnTheScreen();
      else
        expect(screen.queryByText(heading)).toBeNull();
    }
  });
});

describe("LookupComponent out-of-range counts", () => {
  it("hides the QuantiTray result when the count has no MPN", () => {
    render(<LookupComponent testtype="quanti" />);
    expect(screen.getByTestId("qt-mpn-number")).toBeOnTheScreen();
    fireEvent.changeText(screen.getByTestId("qt-input"), "55");
    expect(screen.queryByTestId("qt-mpn-number")).toBeNull();
    expect(screen.queryByText("95% Confidence")).toBeNull();
  });

  it("hides the QuantiTray 2000 result when the counts have no MPN", () => {
    render(<LookupComponent testtype="quanti2k" />);
    expect(screen.getByTestId("qt2k-mpn-number")).toBeOnTheScreen();
    fireEvent.changeText(screen.getByTestId("qt2k-large"), "55");
    expect(screen.queryByTestId("qt2k-mpn-number")).toBeNull();
    expect(screen.queryByText("95% Confidence")).toBeNull();
  });
});

describe("LookupComponent keyboard handling", () => {
  let dismissSpy: jest.SpyInstance;

  beforeEach(() => {
    dismissSpy = jest.spyOn(Keyboard, "dismiss").mockImplementation(() => {});
  });

  afterEach(() => {
    // Restores the Keyboard.dismiss spy and any replaced Platform.OS
    jest.restoreAllMocks();
  });

  it("selects the current count on focus so typing replaces it", () => {
    render(<LookupComponent testtype="quanti2k" />);
    for (const id of ["qt2k-large", "qt2k-small"]) {
      expect(screen.getByTestId(id).props.selectTextOnFocus).toBe(true);
    }
  });

  it("shows a Done bar above the iOS number pad that closes the keyboard", () => {
    render(<LookupComponent testtype="quanti" />);
    expect(screen.getByTestId("qt-input").props.inputAccessoryViewID).toBe(
      "mpn-keyboard-done"
    );
    fireEvent.press(screen.getByTestId("keyboard-done"));
    expect(dismissSpy).toHaveBeenCalledTimes(1);
  });

  it("closes the keyboard when tapping outside the inputs", () => {
    render(<LookupComponent testtype="legio" />);
    fireEvent.press(screen.getByTestId("lookup-area"));
    expect(dismissSpy).toHaveBeenCalledTimes(1);
  });

  it("keeps the tap-outside area out of the accessibility tree", () => {
    render(<LookupComponent testtype="quanti" />);
    expect(screen.getByTestId("lookup-area").props.accessible).toBe(false);
  });

  it("has no Done bar on Android, whose number pad has its own", () => {
    jest.replaceProperty(Platform, "OS", "android");
    render(<LookupComponent testtype="quanti" />);
    expect(screen.queryByTestId("keyboard-done")).toBeNull();
    expect(screen.getByTestId("qt-input").props.inputAccessoryViewID).toBeUndefined();
  });
});

describe("LookupComponent result labels", () => {
  it("shows QuantiTray MPN and confidence range with a space after each label", () => {
    render(<LookupComponent testtype="quanti" />);
    fireEvent.changeText(screen.getByTestId("qt-input"), "10");
    expect(screen.getByText("MPN: 11.1")).toBeOnTheScreen();
    expect(screen.getByText("Low: 6.1")).toBeOnTheScreen();
    expect(screen.getByText("High: 20.5")).toBeOnTheScreen();
  });

  it("shows QuantiTray 2000 MPN and confidence range with a space after each label", () => {
    render(<LookupComponent testtype="quanti2k" />);
    fireEvent.changeText(screen.getByTestId("qt2k-large"), "10");
    fireEvent.changeText(screen.getByTestId("qt2k-small"), "5");
    expect(screen.getByText("MPN: 16.6")).toBeOnTheScreen();
    expect(screen.getByText("Low: 9.6")).toBeOnTheScreen();
    expect(screen.getByText("High: 26.8")).toBeOnTheScreen();
  });
});
