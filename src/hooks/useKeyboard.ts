import { useEffect, useState, useCallback, useRef } from 'react';
import { Platform, Keyboard, Dimensions, EmitterSubscription } from 'react-native';

/**
 * Keyboard event data
 */
export interface KeyboardEventData {
  height: number;
  duration: number;
}

/**
 * Options for useKeyboard hook
 */
export interface UseKeyboardOptions {
  /** Enable on Android (default: true) */
  enableOnAndroid?: boolean;
  /** Enable on iOS (default: true) */
  enableOnIOS?: boolean;
  /** Callback when keyboard shows */
  onKeyboardShow?: (data: KeyboardEventData) => void;
  /** Callback when keyboard hides */
  onKeyboardHide?: () => void;
}

/**
 * Return type for useKeyboard hook
 */
export interface UseKeyboardReturn {
  /** Current keyboard height */
  keyboardHeight: number;
  /** Is keyboard visible */
  isKeyboardVisible: boolean;
  /** Screen height */
  screenHeight: number;
  /** Dismiss keyboard */
  dismissKeyboard: () => void;
}

/**
 * useKeyboard - A simple hook to track keyboard state
 *
 * @example
 * ```tsx
 * const { keyboardHeight, isKeyboardVisible, dismissKeyboard } = useKeyboard();
 * ```
 */
export function useKeyboard(options: UseKeyboardOptions = {}): UseKeyboardReturn {
  const {
    enableOnAndroid = true,
    enableOnIOS = true,
    onKeyboardShow,
    onKeyboardHide,
  } = options;

  const screenHeight = Dimensions.get('window').height;
  const [keyboardHeight, setKeyboardHeight] = useState(0);
  const [isKeyboardVisible, setIsKeyboardVisible] = useState(false);
  const prevHeight = useRef(0);

  const isEnabled =
    (Platform.OS === 'android' && enableOnAndroid) ||
    (Platform.OS === 'ios' && enableOnIOS);

  const handleShow = useCallback(
    (event: any) => {
      if (!isEnabled) return;

      const height = event.endCoordinates?.height || 0;
      const duration = (event.duration || 0.25) * 1000;

      if (height !== prevHeight.current) {
        prevHeight.current = height;
        setKeyboardHeight(height);
        setIsKeyboardVisible(true);
        onKeyboardShow?.({ height, duration });
      }
    },
    [isEnabled, onKeyboardShow]
  );

  const handleHide = useCallback(() => {
    if (!isEnabled) return;

    if (prevHeight.current !== 0) {
      prevHeight.current = 0;
      setKeyboardHeight(0);
      setIsKeyboardVisible(false);
      onKeyboardHide?.();
    }
  }, [isEnabled, onKeyboardHide]);

  const dismissKeyboard = useCallback(() => {
    Keyboard.dismiss();
  }, []);

  useEffect(() => {
    if (!isEnabled) return;

    const subs: EmitterSubscription[] = [];

    if (Platform.OS === 'ios') {
      subs.push(Keyboard.addListener('keyboardWillShow', handleShow));
      subs.push(Keyboard.addListener('keyboardWillHide', handleHide));
      subs.push(Keyboard.addListener('keyboardDidShow', handleShow));
      subs.push(Keyboard.addListener('keyboardDidHide', handleHide));
    } else {
      subs.push(Keyboard.addListener('keyboardDidShow', handleShow));
      subs.push(Keyboard.addListener('keyboardDidHide', handleHide));
    }

    return () => {
      subs.forEach((s) => s.remove());
    };
  }, [isEnabled, handleShow, handleHide]);

  return {
    keyboardHeight,
    isKeyboardVisible,
    screenHeight,
    dismissKeyboard,
  };
}

export default useKeyboard;
