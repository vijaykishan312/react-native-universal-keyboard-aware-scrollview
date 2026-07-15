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
  /** Callback when keyboard shows (alias) */
  onKeyboardDidShow?: (event: any) => void;
  /** Callback when keyboard hides (alias) */
  onKeyboardDidHide?: (event: any) => void;
  /** Callback when keyboard height changes */
  onKeyboardHeightChange?: (height: number) => void;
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
  /** Safe area bottom inset */
  safeAreaBottom: number;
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
    onKeyboardDidShow,
    onKeyboardDidHide,
    onKeyboardHeightChange,
  } = options;

  const screenHeight = Dimensions.get('window').height;
  const [keyboardHeight, setKeyboardHeight] = useState(0);
  const [isKeyboardVisible, setIsKeyboardVisible] = useState(false);
  const [safeAreaBottom, setSafeAreaBottom] = useState(0);
  const prevHeight = useRef(0);

  const isEnabled =
    (Platform.OS === 'android' && enableOnAndroid) ||
    (Platform.OS === 'ios' && enableOnIOS);

  const handleShow = useCallback(
    (event: any) => {
      if (!isEnabled) return;

      const height = event.endCoordinates?.height || event.height || 0;
      const duration = event.duration !== undefined ? (event.duration > 10 ? event.duration / 1000 : event.duration) * 1000 : 250;
      const safeArea = event.safeAreaBottom || 0;

      if (height !== prevHeight.current) {
        prevHeight.current = height;
        setKeyboardHeight(height);
        setIsKeyboardVisible(true);
        setSafeAreaBottom(safeArea);
        
        onKeyboardShow?.({ height, duration });
        onKeyboardDidShow?.(event);
        onKeyboardHeightChange?.(height);
      }
    },
    [isEnabled, onKeyboardShow, onKeyboardDidShow, onKeyboardHeightChange]
  );

  const handleHide = useCallback((event: any) => {
    if (!isEnabled) return;

    if (prevHeight.current !== 0) {
      prevHeight.current = 0;
      setKeyboardHeight(0);
      setIsKeyboardVisible(false);
      setSafeAreaBottom(0);
      
      onKeyboardHide?.();
      onKeyboardDidHide?.(event);
      onKeyboardHeightChange?.(0);
    }
  }, [isEnabled, onKeyboardHide, onKeyboardDidHide, onKeyboardHeightChange]);

  const dismissKeyboard = useCallback(() => {
    Keyboard.dismiss();
  }, []);

  useEffect(() => {
    if (!isEnabled) return;

    const { KeyboardEventEmitter, isNativeModuleAvailable, UniversalKeyboardModule } = require('../NativeModule');

    let nativeSubs: any[] = [];
    let standardSubs: EmitterSubscription[] = [];

    if (isNativeModuleAvailable()) {
      UniversalKeyboardModule.startListening();

      if (KeyboardEventEmitter) {
        if (Platform.OS === 'ios') {
          nativeSubs.push(KeyboardEventEmitter.addListener('keyboardWillShow', handleShow));
          nativeSubs.push(KeyboardEventEmitter.addListener('keyboardWillHide', handleHide));
        }
        nativeSubs.push(KeyboardEventEmitter.addListener('keyboardDidShow', handleShow));
        nativeSubs.push(KeyboardEventEmitter.addListener('keyboardDidHide', handleHide));
        nativeSubs.push(KeyboardEventEmitter.addListener('keyboardHeightChanged', (event: any) => {
          const height = event.height || 0;
          const safeArea = event.safeAreaBottom || 0;
          setKeyboardHeight(height);
          setSafeAreaBottom(safeArea);
          onKeyboardHeightChange?.(height);
        }));
      }
    } else {
      // Fallback
      if (Platform.OS === 'ios') {
        standardSubs.push(Keyboard.addListener('keyboardWillShow', handleShow));
        standardSubs.push(Keyboard.addListener('keyboardWillHide', handleHide));
        standardSubs.push(Keyboard.addListener('keyboardDidShow', handleShow));
        standardSubs.push(Keyboard.addListener('keyboardDidHide', handleHide));
      } else {
        standardSubs.push(Keyboard.addListener('keyboardDidShow', handleShow));
        standardSubs.push(Keyboard.addListener('keyboardDidHide', handleHide));
      }
    }

    return () => {
      if (isNativeModuleAvailable()) {
        UniversalKeyboardModule.stopListening();
        nativeSubs.forEach((s) => s.remove());
      } else {
        standardSubs.forEach((s) => s.remove());
      }
    };
  }, [isEnabled, handleShow, handleHide, onKeyboardHeightChange]);

  return {
    keyboardHeight,
    isKeyboardVisible,
    screenHeight,
    safeAreaBottom,
    dismissKeyboard,
  };
}

export default useKeyboard;
