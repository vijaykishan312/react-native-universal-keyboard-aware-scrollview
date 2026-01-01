/**
 * React Native Config for native module linking
 * This configuration enables automatic linking for React Native CLI projects
 */
module.exports = {
    dependency: {
        platforms: {
            android: {
                sourceDir: './android',
                packageImportPath: 'import com.universalkeyboard.UniversalKeyboardPackage;',
                packageInstance: 'new UniversalKeyboardPackage()',
            },
            ios: {
                podspecPath: './react-native-universal-keyboard-aware-scrollview.podspec',
            },
        },
    },
};
