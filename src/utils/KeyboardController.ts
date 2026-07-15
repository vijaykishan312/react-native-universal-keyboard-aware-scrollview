import { Keyboard } from 'react-native';

/**
 * KeyboardController - Utility for controlling keyboard
 */
export class KeyboardController {
  /**
   * Dismiss the keyboard
   */
  static dismiss(): void {
    Keyboard.dismiss();
  }

  /**
   * Add keyboard listener
   */
  static addListener(
    event: 'keyboardDidShow' | 'keyboardDidHide' | 'keyboardWillShow' | 'keyboardWillHide',
    callback: (e: any) => void
  ) {
    return Keyboard.addListener(event, callback);
  }

  /**
   * Get the current keyboard height
   */
  static async getHeight(): Promise<number> {
    try {
      const { UniversalKeyboardModule, isNativeModuleAvailable } = require('../NativeModule');
      if (isNativeModuleAvailable()) {
        return await UniversalKeyboardModule.getKeyboardHeight();
      }
    } catch {
      // Fallback
    }
    return 0;
  }

  /**
   * Check if keyboard is visible
   */
  static async isVisible(): Promise<boolean> {
    try {
      const { UniversalKeyboardModule, isNativeModuleAvailable } = require('../NativeModule');
      if (isNativeModuleAvailable()) {
        return await UniversalKeyboardModule.isKeyboardVisible();
      }
    } catch {
      // Fallback
    }
    return false;
  }
}

export default KeyboardController;
