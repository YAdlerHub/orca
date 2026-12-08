const { readFileSync } = require('node:fs')
const { join } = require('node:path')

// Bare expo-notifications defaults to sandbox entitlements while non-dev push-token.ts reports production, silently losing TestFlight/App Store pushes.
// Derive APNs mode from release workflow env; Expo still supplies app.json, including Fastlane version/buildNumber rewrites, for everything else.
const APS_ENVIRONMENT =
  process.env.ORCA_IOS_APS_ENVIRONMENT === 'production' ? 'production' : 'development'

function productName() {
  const source = readFileSync(join(__dirname, '../src/shared/brand/product-brand.ts'), 'utf8')
  const match = source.match(/productName: '([^']*)'/)
  if (!match) {
    throw new Error('src/shared/brand/product-brand.ts is missing productName')
  }
  return match[1]
}

function named(text) {
  return text.replaceAll('Orca', productName())
}

module.exports = ({ config }) => {
  const name = productName()
  // Expo and Fastlane read app.json before this file. Its name has to match the brand file.
  if (config.name !== name) {
    throw new Error(`mobile/app.json name is "${config.name}", expected "${name}"`)
  }
  return {
    ...config,
    name,
    // `expo run` installs a dev-client build cached for the current native fingerprint instead of
    // rebuilding; scripts/native-client.mjs populates the cache.
    buildCacheProvider: { plugin: './scripts/native-build-cache.cjs' },
    ios: {
      ...config.ios,
      infoPlist: {
        ...config.ios?.infoPlist,
        NSLocalNetworkUsageDescription: named('Orca connects to the desktop app on your LAN.'),
        NSMicrophoneUsageDescription: named(
          'Allow Orca to use your microphone for voice dictation, transcribed on this phone or on your paired computer.'
        ),
        NSPhotoLibraryUsageDescription: named(
          'Allow Orca to attach photos from your library to a terminal session on your paired desktop.'
        ),
        NSPhotoLibraryAddUsageDescription: named(
          'Allow Orca to save images from your sessions to Photos.'
        )
      },
      entitlements: { ...config.ios?.entitlements, 'aps-environment': APS_ENVIRONMENT }
    },
    plugins: (config.plugins ?? []).map((plugin) => {
      if (plugin === 'expo-notifications') {
        return [
          'expo-notifications',
          {
            enableBackgroundRemoteNotifications: true,
            mode: APS_ENVIRONMENT,
            icon: './assets/notification-icon.png'
          }
        ]
      }
      if (Array.isArray(plugin) && plugin[0] === 'expo-camera') {
        const options = plugin[1] ?? {}
        return [
          'expo-camera',
          {
            ...options,
            cameraPermission: named('Allow Orca to use the camera for QR code scanning.'),
            microphonePermission: named(
              'Allow Orca to use your microphone for voice dictation sent to your paired desktop for transcription.'
            )
          }
        ]
      }
      if (Array.isArray(plugin) && plugin[0] === 'expo-image-picker') {
        const options = plugin[1] ?? {}
        return [
          'expo-image-picker',
          {
            ...options,
            photosPermission: named(
              'Allow Orca to attach photos from your library to a terminal session on your paired desktop.'
            )
          }
        ]
      }
      return plugin
    })
  }
}
