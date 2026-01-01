/**
 * Native Module wrapper
 * 
 * This file provides access to the native keyboard module when available.
 * Falls back gracefully to React Native's Keyboard API when native module is not linked.
 */

import { NativeModules, NativeEventEmitter, Platform } from 'react-native';

const LINKING_ERROR =
  `The package 'react-native-universal-keyboard-aware-scrollview' doesn't seem to be linked. Make sure: \n\n` +
  Platform.select({ ios: "- You have run 'pod install'\n", default: '' }) +
  '- You rebuilt the app after installing the package\n' +
  '- You are not using Expo Go (use development build instead)\n\n' +
  'The package will use React Native Keyboard API as fallback.';

/**
 * Native module interface
 */
interface UniversalKeyboardNativeModule {
  startListening(): Promise<boolean>;
  stopListening(): Promise<boolean>;
  getKeyboardHeight(): Promise<number>;
  isKeyboardVisible(): Promise<boolean>;
  dismissKeyboard(): Promise<boolean>;
  addListener(eventName: string): void;
  removeListeners(count: number): void;
}

// Get native module
const NativeModule = NativeModules.UniversalKeyboard as UniversalKeyboardNativeModule | undefined;

/**
 * Check if native module is available
 */
export function isNativeModuleAvailable(): boolean {
  return NativeModule != null;
}

/**
 * Native module with fallback
 */
export const UniversalKeyboardModule: UniversalKeyboardNativeModule = NativeModule || {
  startListening: async () => {
    console.warn(LINKING_ERROR);
    return false;
  },
  stopListening: async () => false,
  getKeyboardHeight: async () => 0,
  isKeyboardVisible: async () => false,
  dismissKeyboard: async () => {
    const { Keyboard } = require('react-native');
    Keyboard.dismiss();
    return true;
  },
  addListener: () => {},
  removeListeners: () => {},
};

/**
 * Event emitter for native keyboard events
 */
export const KeyboardEventEmitter = NativeModule
  ? new NativeEventEmitter(NativeModule as any)
  : null;
