import {
  DMSans_400Regular,
  DMSans_500Medium,
  DMSans_700Bold,
} from '@expo-google-fonts/dm-sans';
import { SourceSerif4_600SemiBold } from '@expo-google-fonts/source-serif-4';
import {
  DarkTheme,
  DefaultTheme,
  ThemeProvider,
  Stack,
} from 'expo-router';
import { useFonts } from 'expo-font';
import * as SplashScreen from 'expo-splash-screen';
import { useEffect } from 'react';
import { StatusBar } from 'expo-status-bar';
import 'react-native-reanimated';

import '../global.css';
import { Brand } from '@/constants/theme';
import { useColorScheme } from '@/components/useColorScheme';
import { AuthProvider } from '@/providers/AuthProvider';
import { GamificationProvider } from '@/providers/GamificationProvider';

export { ErrorBoundary } from 'expo-router';

export const unstable_settings = {
  initialRouteName: 'index',
};

SplashScreen.preventAutoHideAsync();

const RedAlmacenLight = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    primary: Brand.colors.primary,
    background: Brand.colors.surface,
    card: Brand.colors.card,
    text: Brand.colors.ink,
    border: Brand.colors.border,
    notification: Brand.colors.sos,
  },
};

const RedAlmacenDark = {
  ...DarkTheme,
  colors: {
    ...DarkTheme.colors,
    primary: Brand.colors.secondary,
    notification: Brand.colors.sos,
  },
};

export default function RootLayout() {
  const [loaded, error] = useFonts({
    DMSans_400Regular,
    DMSans_500Medium,
    DMSans_700Bold,
    SourceSerif4_600SemiBold,
  });

  useEffect(() => {
    if (error) throw error;
  }, [error]);

  useEffect(() => {
    if (loaded) {
      SplashScreen.hideAsync();
    }
  }, [loaded]);

  if (!loaded) {
    return null;
  }

  return (
    <AuthProvider>
      <GamificationProvider>
        <RootLayoutNav />
      </GamificationProvider>
    </AuthProvider>
  );
}

function RootLayoutNav() {
  const colorScheme = useColorScheme();

  return (
    <ThemeProvider
      value={colorScheme === 'dark' ? RedAlmacenDark : RedAlmacenLight}
    >
      <StatusBar style="dark" />
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="index" />
        <Stack.Screen name="onboarding" />
        <Stack.Screen name="(auth)" />
        <Stack.Screen name="(tabs)" />
        <Stack.Screen
          name="comercio/[id]"
          options={{
            headerShown: true,
            presentation: 'modal',
            headerTitleStyle: {
              fontFamily: 'DMSans_700Bold',
              fontSize: 17,
              color: Brand.colors.ink,
            },
            headerStyle: { backgroundColor: Brand.colors.surface },
            headerShadowVisible: false,
          }}
        />
      </Stack>
    </ThemeProvider>
  );
}
