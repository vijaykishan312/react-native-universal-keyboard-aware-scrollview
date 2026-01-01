import React, {
  useCallback,
  useRef,
  useImperativeHandle,
  forwardRef,
  useState,
  useEffect,
} from 'react';
import {
  ScrollView,
  ScrollViewProps,
  TextInput,
  Platform,
  findNodeHandle,
  Keyboard,
  EmitterSubscription,
  NativeModules,
} from 'react-native';

const { UIManager } = NativeModules;

/**
 * Props for KeyboardAwareScrollView
 */
export interface KeyboardAwareScrollViewProps extends ScrollViewProps {
  /** Enable on Android (default: true) */
  enableOnAndroid?: boolean;
  /** Enable on iOS (default: true) */
  enableOnIOS?: boolean;
  /** Extra scroll height above keyboard (default: 100) */
  extraScrollHeight?: number;
  /** Enable auto scroll to focused input (default: true) */
  enableAutoScrollToFocused?: boolean;
  /** Keyboard persist taps behavior (default: 'handled') */
  keyboardShouldPersistTaps?: 'always' | 'never' | 'handled';
  /** Set true when inside a Modal */
  insideModal?: boolean;
  /** Callback when keyboard shows */
  onKeyboardDidShow?: (height: number) => void;
  /** Callback when keyboard hides */
  onKeyboardDidHide?: () => void;
}

/**
 * Ref methods exposed by KeyboardAwareScrollView
 */
export interface KeyboardAwareScrollViewRef {
  scrollTo: (options: { x?: number; y?: number; animated?: boolean }) => void;
  scrollToEnd: (options?: { animated?: boolean }) => void;
  scrollToFocusedInput: () => void;
  getScrollView: () => ScrollView | null;
}

/**
 * KeyboardAwareScrollView - A ScrollView that handles keyboard appearance
 * and scrolls to keep focused inputs visible.
 * 
 * Works with:
 * - Single-line TextInput
 * - Multiline TextInput
 * - Modals
 * - All React Native versions
 */
export const KeyboardAwareScrollView = forwardRef<
  KeyboardAwareScrollViewRef,
  KeyboardAwareScrollViewProps
>(function KeyboardAwareScrollView(
  props: KeyboardAwareScrollViewProps,
  ref: React.ForwardedRef<KeyboardAwareScrollViewRef>
) {
  const {
    enableOnAndroid = true,
    enableOnIOS = true,
    extraScrollHeight = 150,
    enableAutoScrollToFocused = true,
    keyboardShouldPersistTaps = 'handled',
    insideModal: _insideModal = false,
    onKeyboardDidShow,
    onKeyboardDidHide,
    children,
    style,
    contentContainerStyle,
    onScroll,
    onLayout,
    ...restProps
  } = props;

  // Refs
  const scrollViewRef = useRef<ScrollView>(null);
  const scrollY = useRef(0);
  const scrollViewHeight = useRef(0);
  const contentHeightRef = useRef(0);
  const keyboardHeightRef = useRef(0);
  const focusedInputRef = useRef<any>(null);
  const lastContentHeight = useRef(0);

  // State
  const [keyboardVisible, setKeyboardVisible] = useState(false);
  const [bottomPadding, setBottomPadding] = useState(0);

  // Check if enabled
  const isEnabled =
    (Platform.OS === 'android' && enableOnAndroid) ||
    (Platform.OS === 'ios' && enableOnIOS);

  /**
   * Scroll to a specific Y position ensuring it's visible
   */
  const scrollToY = useCallback((targetY: number, animated: boolean = true) => {
    if (!scrollViewRef.current) return;
    
    const kbHeight = keyboardHeightRef.current;
    const svHeight = scrollViewHeight.current;
    const visibleHeight = svHeight - kbHeight;
    const maxScrollY = Math.max(0, contentHeightRef.current - visibleHeight);
    
    const clampedY = Math.max(0, Math.min(targetY, maxScrollY));
    scrollViewRef.current.scrollTo({ x: 0, y: clampedY, animated });
  }, []);

  /**
   * Scroll to show the focused input
   */
  const scrollToFocusedInput = useCallback(() => {
    if (!scrollViewRef.current || !isEnabled) return;

    let focusedInput: any = null;

    // Try to get focused input
    try {
      if (TextInput.State?.currentlyFocusedInput) {
        focusedInput = TextInput.State.currentlyFocusedInput();
      }
    } catch {
      // Ignore
    }

    // Use stored ref as fallback
    if (!focusedInput && focusedInputRef.current) {
      focusedInput = focusedInputRef.current;
    }

    if (!focusedInput) return;

    const scrollNode = findNodeHandle(scrollViewRef.current);
    const inputNode = findNodeHandle(focusedInput);

    if (!scrollNode || !inputNode) return;

    // Measure input position
    try {
      UIManager.measureLayout(
        inputNode,
        scrollNode,
        () => {},
        (_x: number, y: number, _w: number, h: number) => {
          const kbHeight = keyboardHeightRef.current;
          const svHeight = scrollViewHeight.current;
          const curScrollY = scrollY.current;
          
          // Calculate visible area
          const visibleHeight = svHeight - kbHeight;
          
          // For multiline/tall inputs, scroll to show input bottom
          // For small inputs, scroll to show input top with some padding
          const inputBottom = y + h;
          const inputTop = y;
          
          // Visible range
          const visibleTop = curScrollY;
          const visibleBottom = curScrollY + visibleHeight;
          
          let newScrollY = curScrollY;
          
          // If input extends below visible area
          if (inputBottom + extraScrollHeight > visibleBottom) {
            // Scroll to show input bottom with extra space
            newScrollY = inputBottom + extraScrollHeight - visibleHeight;
          }
          // If input is above visible area
          else if (inputTop - 20 < visibleTop) {
            newScrollY = Math.max(0, inputTop - 20);
          }
          
          if (Math.abs(newScrollY - curScrollY) > 5) {
            scrollToY(newScrollY);
          }
        }
      );
    } catch {
      // Silently fail
    }
  }, [isEnabled, extraScrollHeight, scrollToY]);

  /**
   * Handle keyboard show
   */
  const handleKeyboardShow = useCallback(
    (event: any) => {
      if (!isEnabled) return;

      const height = event?.endCoordinates?.height || 0;
      keyboardHeightRef.current = height;
      
      setKeyboardVisible(true);
      setBottomPadding(height + extraScrollHeight);
      
      onKeyboardDidShow?.(height);

      // Auto scroll to focused input
      if (enableAutoScrollToFocused && height > 0) {
        const delay = Platform.OS === 'ios' ? 250 : 400;
        setTimeout(scrollToFocusedInput, delay);
      }
    },
    [isEnabled, extraScrollHeight, enableAutoScrollToFocused, onKeyboardDidShow, scrollToFocusedInput]
  );

  /**
   * Handle keyboard hide
   */
  const handleKeyboardHide = useCallback(() => {
    if (!isEnabled) return;

    keyboardHeightRef.current = 0;
    setKeyboardVisible(false);
    setBottomPadding(0);
    onKeyboardDidHide?.();
  }, [isEnabled, onKeyboardDidHide]);

  /**
   * Subscribe to keyboard events
   */
  useEffect(() => {
    if (!isEnabled) return;

    const subs: EmitterSubscription[] = [];

    if (Platform.OS === 'ios') {
      subs.push(Keyboard.addListener('keyboardWillShow', handleKeyboardShow));
      subs.push(Keyboard.addListener('keyboardWillHide', handleKeyboardHide));
    }
    
    // Always use didShow/didHide as backup
    subs.push(Keyboard.addListener('keyboardDidShow', handleKeyboardShow));
    subs.push(Keyboard.addListener('keyboardDidHide', handleKeyboardHide));

    return () => subs.forEach((s) => s.remove());
  }, [isEnabled, handleKeyboardShow, handleKeyboardHide]);

  /**
   * Track scroll position
   */
  const handleScroll = useCallback(
    (event: any) => {
      scrollY.current = event.nativeEvent.contentOffset.y;
      onScroll?.(event);
    },
    [onScroll]
  );

  /**
   * Track layout
   */
  const handleLayout = useCallback(
    (event: any) => {
      scrollViewHeight.current = event.nativeEvent.layout.height;
      onLayout?.(event);
    },
    [onLayout]
  );

  /**
   * Track content size - KEY for multiline!
   * When content grows (user typing in multiline), scroll to bottom
   */
  const handleContentSizeChange = useCallback(
    (w: number, h: number) => {
      const prevHeight = lastContentHeight.current;
      contentHeightRef.current = h;
      lastContentHeight.current = h;

      // If content grew AND keyboard is visible, scroll to show new content
      if (h > prevHeight && keyboardVisible && enableAutoScrollToFocused) {
        // Content grew - likely typing in multiline
        // Scroll to show bottom of content
        const delay = Platform.OS === 'ios' ? 50 : 100;
        setTimeout(() => {
          scrollToFocusedInput();
        }, delay);
      }

      (restProps as any).onContentSizeChange?.(w, h);
    },
    [keyboardVisible, enableAutoScrollToFocused, scrollToFocusedInput, restProps]
  );

  // Expose methods
  useImperativeHandle(
    ref,
    () => ({
      scrollTo: (options: { x?: number; y?: number; animated?: boolean }) =>
        scrollViewRef.current?.scrollTo(options),
      scrollToEnd: (options?: { animated?: boolean }) =>
        scrollViewRef.current?.scrollToEnd(options),
      scrollToFocusedInput,
      getScrollView: () => scrollViewRef.current,
    }),
    [scrollToFocusedInput]
  );

  // Merge content style
  const mergedContentStyle = [
    contentContainerStyle,
    { paddingBottom: bottomPadding },
  ];

  return (
    <ScrollView
      ref={scrollViewRef}
      style={style}
      contentContainerStyle={mergedContentStyle}
      keyboardShouldPersistTaps={keyboardShouldPersistTaps}
      keyboardDismissMode="interactive"
      onScroll={handleScroll}
      onLayout={handleLayout}
      onContentSizeChange={handleContentSizeChange}
      scrollEventThrottle={16}
      showsVerticalScrollIndicator
      bounces={Platform.OS === 'ios'}
      overScrollMode="always"
      // iOS 0.73+ - automatic keyboard handling
      automaticallyAdjustKeyboardInsets={Platform.OS === 'ios'}
      {...restProps}
    >
      {children}
    </ScrollView>
  );
});

KeyboardAwareScrollView.displayName = 'KeyboardAwareScrollView';

export default KeyboardAwareScrollView;
