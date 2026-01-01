# Example App

This is an example app demonstrating the usage of `react-native-universal-keyboard-aware-scrollview`.

## Running the Example

Since this package contains native code, you need to run it with a development build (not Expo Go).

### Prerequisites

- Node.js 16+
- Xcode 14+ (for iOS)
- Android Studio (for Android)
- CocoaPods (for iOS)

### Setup

1. Install dependencies:
   ```bash
   npm install
   ```

2. For iOS, install pods:
   ```bash
   npx pod-install
   ```

### Running

**iOS:**
```bash
npm run ios
```

**Android:**
```bash
npm run android
```

### Using with Expo Prebuild

If you prefer the Expo workflow:

```bash
# Generate native directories
npm run prebuild

# Run on iOS
npm run ios

# Run on Android
npm run android
```

## What's Demonstrated

1. **KeyboardAwareScrollView** - A registration form with multiple inputs showing auto-scroll behavior
2. **Modal Form** - A form inside a React Native Modal demonstrating that keyboard avoidance works correctly in modals
3. **useKeyboard Hook** - Direct usage of the hook showing keyboard state values (height, visibility, etc.)

## Notes

- The package uses native keyboard listeners for reliable detection
- Works correctly in Modals (the main feature that differentiates it from other libraries)
- Both Android and iOS implementations are included
