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
}

export default KeyboardController;
