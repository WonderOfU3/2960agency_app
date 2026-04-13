import Constants from 'expo-constants';

export const env = {
  API_URL: Constants.expoConfig?.extra?.API_URL || 'http://localhost:3001',
  CLERK_PUBLISHABLE_KEY:
    Constants.expoConfig?.extra?.CLERK_PUBLISHABLE_KEY || process.env.EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY || '',
};
