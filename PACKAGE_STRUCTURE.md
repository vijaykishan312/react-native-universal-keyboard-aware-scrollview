# Package Structure

```
react-native-universal-keyboard-aware-scrollview/
├── package.json                    # NPM package config
├── react-native.config.js          # RN CLI linking config
├── react-native-universal-keyboard-aware-scrollview.podspec  # iOS CocoaPods spec
├── tsconfig.json                   # TypeScript config
├── tsconfig.build.json             # Build TypeScript config
├── README.md                       # Documentation
├── LICENSE                         # MIT License
├── CHANGELOG.md                    # Version history
├── CONTRIBUTING.md                 # Contribution guidelines
├── .gitignore                      # Git ignore
├── .npmignore                      # NPM publish ignore
├── .eslintrc.json                  # ESLint config
├── .prettierrc                     # Prettier config
│
├── src/                            # TypeScript source files
│   ├── index.ts                    # Main entry point
│   ├── types.ts                    # Type definitions
│   ├── NativeModule.ts             # Native module wrapper
│   ├── components/
│   │   ├── index.ts
│   │   └── KeyboardAwareScrollView.tsx  # Main component
│   ├── hooks/
│   │   ├── index.ts
│   │   └── useKeyboard.ts          # Keyboard hook
│   └── utils/
│       ├── index.ts
│       └── KeyboardController.ts   # Utility class
│
├── android/                        # Android native module
│   ├── build.gradle                # Gradle build config
│   └── src/main/
│       ├── AndroidManifest.xml
│       └── java/com/universalkeyboard/
│           ├── UniversalKeyboardPackage.kt   # React Package
│           └── UniversalKeyboardModule.kt    # Native module
│
├── ios/                            # iOS native module
│   ├── UniversalKeyboard.h         # Header file
│   └── UniversalKeyboard.m         # Implementation
│
├── lib/                            # Build output (generated)
│   ├── commonjs/                   # CommonJS build
│   ├── module/                     # ESM build
│   └── typescript/                 # Type declarations
│
└── example/                        # Example app
    ├── package.json
    ├── app.json                    # Expo config
    ├── babel.config.js
    ├── tsconfig.json
    ├── react-native.config.js
    ├── index.js
    ├── README.md
    └── src/
        └── App.tsx                 # Example application
```

## Key Features

### Native Android (Kotlin)
- Uses `ViewTreeObserver.OnGlobalLayoutListener` for keyboard detection
- Calculates keyboard height from visible window frame
- Works with both old and new React Native architectures
- Handles modals by measuring content view changes
- Emits events via `DeviceEventEmitter`

### Native iOS (Objective-C)
- Uses `UIKeyboardWillChangeFrameNotification`
- Provides accurate keyboard frame including during interactive dismissal
- Handles safe area for notch devices
- Works in modal and presented view controller contexts
- Emits events via `RCTEventEmitter`

### JavaScript/TypeScript
- `KeyboardAwareScrollView` component with auto-scroll to focused input
- `useKeyboard` hook for custom implementations
- `KeyboardController` utility for programmatic control
- Full TypeScript support with comprehensive types
- Fallback to RN Keyboard API if native module unavailable

## Why This Solution Works Better

1. **Native Events**: Unlike JS-only solutions, we detect keyboard changes at the native layer, providing more accurate and consistent behavior.

2. **Modal Support**: The key differentiator. By measuring visible window frame (Android) and keyboard frame position (iOS), we correctly detect keyboard height even when views are presented modally.

3. **No Race Conditions**: Native event emission eliminates timing issues that plague JS-based keyboard detection.

4. **Platform Consistency**: Both platforms use the most reliable APIs available for keyboard detection.

5. **Graceful Fallback**: If the native module isn't available (e.g., in Expo Go), we gracefully fall back to React Native's Keyboard API.
