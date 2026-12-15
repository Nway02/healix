import {
  IBMPlexSans_400Regular,
  IBMPlexSans_500Medium,
  IBMPlexSans_600SemiBold,
  useFonts,
} from "@expo-google-fonts/ibm-plex-sans";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { setBaseUrl } from "@workspace/api-client-react";
import { Stack } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { StatusBar } from "expo-status-bar";
import React, { useEffect } from "react";
import { Platform, View } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { KeyboardProvider } from "react-native-keyboard-controller";
import { SafeAreaProvider } from "react-native-safe-area-context";

import { ErrorBoundary } from "@/components/ErrorBoundary";
import { MAX_WIDTH } from "@/components/ui";
import { Colors } from "@/constants/colors";

SplashScreen.preventAutoHideAsync();

const queryClient = new QueryClient();

// 로컬 개발: 루트 .env의 EXPO_PUBLIC_API_URL (예: http://192.168.0.10:3001)
// 배포(Replit 방식): EXPO_PUBLIC_DOMAIN
// 웹 배포(Vercel): 앱과 API가 같은 주소에 있으므로 상대 경로(/api)를 사용
setBaseUrl(
  Platform.OS === "web" && process.env.EXPO_PUBLIC_SAME_ORIGIN_API === "1"
    ? ""
    : (process.env.EXPO_PUBLIC_API_URL ??
        (process.env.EXPO_PUBLIC_DOMAIN ? `https://${process.env.EXPO_PUBLIC_DOMAIN}` : "http://localhost:3001")),
);

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts({
    IBMPlexSans_400Regular,
    IBMPlexSans_500Medium,
    IBMPlexSans_600SemiBold,
  });

  useEffect(() => {
    if (fontsLoaded || fontError) SplashScreen.hideAsync();
  }, [fontsLoaded, fontError]);

  if (!fontsLoaded && !fontError) return null;

  return (
    <SafeAreaProvider>
      <ErrorBoundary>
        <QueryClientProvider client={queryClient}>
          <GestureHandlerRootView style={{ flex: 1, backgroundColor: Colors.surfaceAlt }}>
            <KeyboardProvider>
              <StatusBar style="dark" />
              <View style={{ flex: 1, width: "100%", maxWidth: MAX_WIDTH, alignSelf: "center" }}>
                <Stack screenOptions={{ headerShown: false }} />
              </View>
            </KeyboardProvider>
          </GestureHandlerRootView>
        </QueryClientProvider>
      </ErrorBoundary>
    </SafeAreaProvider>
  );
}
