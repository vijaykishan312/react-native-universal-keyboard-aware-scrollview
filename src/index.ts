/**
 * react-native-universal-keyboard-aware-scrollview
 *
 * A universal keyboard-aware ScrollView that works in normal screens,
 * modals, and with multiline TextInputs.
 */

// Main component
export { KeyboardAwareScrollView } from './components/KeyboardAwareScrollView';
export type {
  KeyboardAwareScrollViewProps,
  KeyboardAwareScrollViewRef,
} from './components/KeyboardAwareScrollView';

// Hook
export { useKeyboard } from './hooks/useKeyboard';
export type {
  UseKeyboardOptions,
  UseKeyboardReturn,
  KeyboardEventData,
} from './hooks/useKeyboard';

// Utility
export { KeyboardController } from './utils/KeyboardController';
