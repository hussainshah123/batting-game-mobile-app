module.exports = {
  preset: '@react-native/jest-preset',
  // Ye libs ESM ship karti hain — default ignore hata kar transform karna zaroori hai
  transformIgnorePatterns: [
    'node_modules/(?!(?:@react-native|react-native|react-native-gesture-handler|react-native-safe-area-context|react-native-screens|react-native-svg|@react-navigation)/)',
  ],
  // Native modules ko mock karta hai (RNGestureHandlerModule waghera)
  setupFiles: ['./node_modules/react-native-gesture-handler/jestSetup.js'],
};
