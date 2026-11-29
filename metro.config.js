const { getDefaultConfig } = require('expo/metro-config');
const { createHash } = require('node:crypto');

/** @type {import('expo/metro-config').MetroConfig} */
const config = getDefaultConfig(__dirname);

// Expo inlines public environment variables into JavaScript. Release builds
// for Dev and Prod must not reuse transforms compiled for another context.
const publicBuildEnvironment = Object.entries(process.env)
  .filter(([name]) => name.startsWith('EXPO_PUBLIC_') || name === 'NODE_ENV' || name === 'EAS_BUILD_PROFILE')
  .sort(([left], [right]) => left.localeCompare(right));
const environmentHash = createHash('sha256')
  .update(JSON.stringify(publicBuildEnvironment))
  .digest('hex');
config.cacheVersion = `${config.cacheVersion || ''}:seconde:${environmentHash}`;

// Add support for React Native Firebase
config.resolver.sourceExts.push('cjs');

module.exports = config;
