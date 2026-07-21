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
  UIManager,
  EmitterSubscription,
} from 'react-native';

/**
 * Props for KeyboardAwareScrollView
 */
export interface KeyboardAwareScrollViewProps extends ScrollViewProps {
  /** Enable on Android (default: true) */
  enableOnAndroid?: boolean;
  /** Enable on iOS (default: true) */
  enableOnIOS?: boolean;
  /** Extra space (pts) between the top of the keyboard and the focused input (default: 24) */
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
  scrollToFocusedInput: (extraHeight?: number) => void;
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
    extraScrollHeight = 24,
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

  // ─── Refs ──────────────────────────────────────────────────────────────────
  const scrollViewRef = useRef<ScrollView>(null);
  /** Current scroll offset Y */
  const scrollY = useRef(0);
  /** Height of the visible ScrollView frame */
  const scrollViewHeight = useRef(0);
  /** Total scrollable content height */
  const contentHeightRef = useRef(0);
  /** Current keyboard height in logical pixels */
  const keyboardHeightRef = useRef(0);
  /** Whether a scroll has already been scheduled for the current keyboard show */
  const scrollScheduledRef = useRef(false);
  /** Tracks last content height to detect multiline growth */
  const lastContentHeight = useRef(0);

  // ─── State ─────────────────────────────────────────────────────────────────
  const [keyboardVisible, setKeyboardVisible] = useState(false);
  /** Extra bottom padding added while the keyboard is up */
  const [bottomPadding, setBottomPadding] = useState(0);

  // ─── Platform gate ─────────────────────────────────────────────────────────
  const isEnabled =
    (Platform.OS === 'android' && enableOnAndroid) ||
    (Platform.OS === 'ios' && enableOnIOS);

  // ─── Helpers ───────────────────────────────────────────────────────────────

  /**
   * Returns the currently focused TextInput node, or null.
   */
  const getFocusedInput = (): any => {
    try {
      if (TextInput.State?.currentlyFocusedInput) {
        return TextInput.State.currentlyFocusedInput();
      }
    } catch {
      // ignore
    }
    return null;
  };


  /**
   * Measure the focused input relative to the ScrollView and scroll it into
   * view.  Safe to call multiple times; successive calls are no-ops if the
   * input is already visible.
   */
  const scrollToFocusedInput = useCallback(
    (extraHeight?: number) => {
      if (!scrollViewRef.current || !isEnabled) return;

      const focusedInput = getFocusedInput();
      if (!focusedInput) return;

      const scrollNode = findNodeHandle(scrollViewRef.current);
      const inputNode = findNodeHandle(focusedInput);
      if (!scrollNode || !inputNode) return;

      const effectiveExtra = extraHeight ?? extraScrollHeight;
      const kbHeight = keyboardHeightRef.current;
      const svHeight = scrollViewHeight.current;

      try {
        UIManager.measureLayout(
          inputNode,
          scrollNode,
          () => {
            // error callback – silently ignore
          },
          (_x: number, y: number, _w: number, h: number) => {
            const visibleHeight = svHeight - kbHeight;
            const curScrollY = scrollY.current;
            const inputBottom = y + h;
            const idealScrollY = inputBottom + effectiveExtra - visibleHeight;

            let newScrollY = curScrollY;
            if (idealScrollY > curScrollY) {
              newScrollY = idealScrollY;
            } else if (y - effectiveExtra < curScrollY) {
              newScrollY = Math.max(0, y - effectiveExtra);
            }

            if (Math.abs(newScrollY - curScrollY) > 2) {
              scrollViewRef.current?.scrollTo({
                x: 0,
                y: Math.max(0, newScrollY),
                animated: true,
              });
            }
          }
        );
      } catch {
        // UIManager not available (e.g. Expo Go) – skip silently
      }
    },
    [isEnabled, extraScrollHeight]
  );

  // ─── Keyboard event handlers ───────────────────────────────────────────────

  const handleKeyboardShow = useCallback(
    (event: any) => {
      if (!isEnabled) return;

      const height: number = event?.endCoordinates?.height ?? 0;
      if (height <= 0) return;

      // Prevent duplicate handling when both keyboardWillShow + keyboardDidShow fire
      if (scrollScheduledRef.current && keyboardHeightRef.current === height) return;

      keyboardHeightRef.current = height;
      scrollScheduledRef.current = true;

      setKeyboardVisible(true);
      // Only add enough padding so the content can actually scroll to reveal the
      // input; we do NOT add extraScrollHeight here because scrollInputIntoView
      // already accounts for it in the scroll offset.
      setBottomPadding(height);

      onKeyboardDidShow?.(height);

      if (enableAutoScrollToFocused) {
        // Give the layout a frame to update before we measure.
        // iOS: 150 ms is enough for the keyboard animation to start.
        // Android: 300 ms covers slow devices and the softkeyboard resize.
        const delay = Platform.OS === 'ios' ? 150 : 300;
        setTimeout(scrollToFocusedInput, delay);
      }
    },
    [isEnabled, enableAutoScrollToFocused, onKeyboardDidShow, scrollToFocusedInput]
  );

  const handleKeyboardHide = useCallback(() => {
    if (!isEnabled) return;

    keyboardHeightRef.current = 0;
    scrollScheduledRef.current = false;
    setKeyboardVisible(false);
    setBottomPadding(0);
    onKeyboardDidHide?.();
  }, [isEnabled, onKeyboardDidHide]);

  // ─── Subscribe to keyboard events ─────────────────────────────────────────

  useEffect(() => {
    if (!isEnabled) return;

    const subs: EmitterSubscription[] = [];

    if (Platform.OS === 'ios') {
      // Use Will* on iOS so we can start scrolling before the keyboard finishes
      // animating in.  We guard against the duplicate Did* call above.
      subs.push(Keyboard.addListener('keyboardWillShow', handleKeyboardShow));
      subs.push(Keyboard.addListener('keyboardWillHide', handleKeyboardHide));
    }

    // Android only fires Did*; iOS fires both, but the duplicate guard handles that.
    subs.push(Keyboard.addListener('keyboardDidShow', handleKeyboardShow));
    subs.push(Keyboard.addListener('keyboardDidHide', handleKeyboardHide));

    return () => subs.forEach((s) => s.remove());
  }, [isEnabled, handleKeyboardShow, handleKeyboardHide]);

  // ─── Scroll tracking ──────────────────────────────────────────────────────

  const handleScroll = useCallback(
    (event: any) => {
      scrollY.current = event.nativeEvent.contentOffset.y;
      onScroll?.(event);
    },
    [onScroll]
  );

  // ─── Layout tracking ──────────────────────────────────────────────────────

  const handleLayout = useCallback(
    (event: any) => {
      scrollViewHeight.current = event.nativeEvent.layout.height;
      onLayout?.(event);
    },
    [onLayout]
  );

  // ─── Content size tracking (multiline support) ────────────────────────────

  const handleContentSizeChange = useCallback(
    (w: number, h: number) => {
      const prevHeight = lastContentHeight.current;
      contentHeightRef.current = h;
      lastContentHeight.current = h;

      // When the user types in a multiline input and the content grows, re-scroll
      if (h > prevHeight && keyboardVisible && enableAutoScrollToFocused) {
        const delay = Platform.OS === 'ios' ? 32 : 64;
        setTimeout(scrollToFocusedInput, delay);
      }

      (restProps as any).onContentSizeChange?.(w, h);
    },
    [keyboardVisible, enableAutoScrollToFocused, scrollToFocusedInput, restProps]
  );

  // ─── Exposed ref API ──────────────────────────────────────────────────────

  useImperativeHandle(
    ref,
    () => ({
      scrollTo: (options) => scrollViewRef.current?.scrollTo(options),
      scrollToEnd: (options) => scrollViewRef.current?.scrollToEnd(options),
      scrollToFocusedInput,
      getScrollView: () => scrollViewRef.current,
    }),
    [scrollToFocusedInput]
  );

  // ─── Render ───────────────────────────────────────────────────────────────

  const mergedContentStyle = [
    contentContainerStyle,
    bottomPadding > 0 ? { paddingBottom: bottomPadding } : undefined,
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
      // Never let the OS add its own insets – we handle it manually so the
      // behaviour is identical on both platforms.
      automaticallyAdjustKeyboardInsets={false}
      {...restProps}
    >
      {children}
    </ScrollView>
  );
});

KeyboardAwareScrollView.displayName = 'KeyboardAwareScrollView';

export default KeyboardAwareScrollView;
