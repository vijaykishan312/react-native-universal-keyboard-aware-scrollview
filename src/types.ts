/**
 * Type definitions for keyboard events
 */

export interface KeyboardEvent {
  /** Keyboard height in points/dp */
  height: number;
  /** Whether keyboard is visible */
  isVisible: boolean;
  /** Animation duration in milliseconds */
  duration?: number;
  /** Animation easing */
  easing?: string;
  /** Screen height */
  screenHeight?: number;
  /** Screen width */
  screenWidth?: number;
  /** Safe area bottom inset */
  safeAreaBottom?: number;
  /** End coordinates of keyboard */
  endCoordinates?: {
    screenX: number;
    screenY: number;
    width: number;
    height: number;
  };
  /** Start coordinates of keyboard */
  startCoordinates?: {
    screenX: number;
    screenY: number;
    width: number;
    height: number;
  };
  /** Event timestamp */
  timestamp: number;
}

export type KeyboardEventName =
  | 'keyboardDidShow'
  | 'keyboardDidHide'
  | 'keyboardWillShow'
  | 'keyboardWillHide'
  | 'keyboardHeightChanged';

export interface KeyboardCoordinates {
  screenX: number;
  screenY: number;
  width: number;
  height: number;
}
