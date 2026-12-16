import { useEffect } from 'react';
import {
  PlusJakartaSans_400Regular,
  PlusJakartaSans_500Medium,
  PlusJakartaSans_600SemiBold,
  PlusJakartaSans_700Bold,
  PlusJakartaSans_800ExtraBold,
  useFonts,
} from '@expo-google-fonts/plus-jakarta-sans';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { COLORS, FONTS } from '../constants/theme';

SplashScreen.preventAutoHideAsync();

/**
 * Root layout loading Plus Jakarta Sans and configuring Stack screens.
 */
export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts({
    PlusJakartaSans_400Regular,
    PlusJakartaSans_500Medium,
    PlusJakartaSans_600SemiBold,
    PlusJakartaSans_700Bold,
    PlusJakartaSans_800ExtraBold,
  });

  useEffect(() => {
    if (fontsLoaded || fontError) {
      SplashScreen.hideAsync();
    }
  }, [fontsLoaded, fontError]);

  if (!fontsLoaded && !fontError) {
    return null;
  }

  return (
    <SafeAreaProvider>
      <StatusBar style="dark" />
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: COLORS.surface },
          headerShadowVisible: false,
          headerTintColor: COLORS.ink,
          headerTitleStyle: {
            fontFamily: FONTS.extraBold,
            fontSize: 17,
            color: COLORS.ink,
          },
        }}
      >
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen
          name="package/[id]"
          options={{ title: 'Trip Details & Book' }}
        />
        <Stack.Screen
          name="portal/[slug]"
          options={{ title: 'Makes My Yatra' }}
        />
        <Stack.Screen
          name="service/[tab]"
          options={{ title: 'Makes My Yatra' }}
        />
      </Stack>
    </SafeAreaProvider>
  );
}
