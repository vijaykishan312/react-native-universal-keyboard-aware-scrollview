# Contributing to react-native-universal-keyboard-aware-scrollview

First off, thank you for considering contributing! 🎉

## Development Setup

1. Clone the repository:
   ```bash
   git clone https://github.com/AetherTechDev/react-native-universal-keyboard-aware-scrollview.git
   cd react-native-universal-keyboard-aware-scrollview
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Build the package:
   ```bash
   npm run prepare
   ```

4. Run the example app:
   ```bash
   cd example
   npm install
   npx pod-install
   npm run ios  # or npm run android
   ```

## Making Changes

### Code Style

- Use TypeScript for all JavaScript/TypeScript code
- Use Kotlin for Android native code
- Use Objective-C for iOS native code (Swift can be used for new features)
- Follow the existing code style
- Add JSDoc comments for public APIs

### Testing Your Changes

1. Test on both iOS and Android
2. Test in a normal screen AND inside a Modal
3. Test on devices with different safe area insets
4. Test on both old and new architecture if possible

### Submitting a Pull Request

1. Fork the repository
2. Create a new branch: `git checkout -b feature/my-feature`
3. Make your changes
4. Test thoroughly
5. Commit with a descriptive message
6. Push to your fork
7. Open a Pull Request

### Commit Messages

Follow conventional commits:
- `feat: add new feature`
- `fix: resolve bug`
- `docs: update documentation`
- `chore: maintenance tasks`

## Reporting Issues

When reporting issues, please include:

1. Package version
2. React Native version
3. Platform (iOS/Android)
4. Device/Simulator info
5. Steps to reproduce
6. Expected vs actual behavior
7. Code sample if applicable

## Code of Conduct

Be respectful and inclusive. We're all here to build something useful together.

## Questions?

Feel free to open an issue for questions or reach out to the maintainers.
