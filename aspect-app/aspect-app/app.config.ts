import { ExpoConfig, ConfigContext } from 'expo/config';

export default ({ config }: ConfigContext): ExpoConfig => ({
  ...config,
  name: 'Aspect',
  slug: 'aspect-app',
  version: '1.0.0',
  orientation: 'portrait',
  icon: './assets/icon.png',
  userInterfaceStyle: 'dark',
  splash: {
    backgroundColor: '#0a0a0a',
  },
  android: {
    adaptiveIcon: {
      backgroundColor: '#0a0a0a',
    },
    package: 'com.personal.aspect',
    permissions: [
      'READ_EXTERNAL_STORAGE',
      'WRITE_EXTERNAL_STORAGE',
      'READ_MEDIA_IMAGES',
    ],
  },
  plugins: [
    'expo-router',
    'expo-image-picker',
    [
      'expo-media-library',
      {
        photosPermission: 'Allow Aspect to access your photos.',
        savePhotosPermission: 'Allow Aspect to save photos.',
      },
    ],
  ],
  scheme: 'aspect',
});
