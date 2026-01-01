#import <React/RCTBridgeModule.h>
#import <React/RCTEventEmitter.h>

/**
 * UniversalKeyboard - Native iOS module for detecting keyboard height changes.
 *
 * This module provides reliable keyboard detection that works in:
 * - Normal React Native screens
 * - React Native Modal components
 * - BottomSheet components
 * - Any overlay/presentation scenarios
 *
 * It uses UIKeyboardWillChangeFrameNotification which is the most reliable
 * notification for keyboard changes on iOS, providing accurate frame
 * information including during interactive dismissals and keyboard size
 * changes.
 */
@interface UniversalKeyboard : RCTEventEmitter <RCTBridgeModule>

@property(nonatomic, assign) BOOL hasListeners;
@property(nonatomic, assign) CGFloat lastKeyboardHeight;
@property(nonatomic, assign) BOOL isKeyboardVisible;

@end
