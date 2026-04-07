import { useEffect } from 'react';
import { Stack, useRouter, useSegments } from 'expo-router';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useAuthStore } from '../src/stores/auth.store';
import { View, ActivityIndicator, StyleSheet, Platform } from 'react-native';
import { registerForPushNotificationsAsync, updateFcmTokenOnBackend } from '../src/lib/notifications';

const queryClient = new QueryClient();

export default function RootLayout() {
  const { user, accessToken } = useAuthStore();
  const segments = useSegments();
  const router = useRouter();

  useEffect(() => {
    const inAuthGroup = segments[0] === '(auth)';
    const inTabsGroup = segments[0] === '(tabs)';

    if (!accessToken && !inAuthGroup) {
      // Redirect to login if NOT in auth group and NOT logged in
      router.replace('/(auth)/login');
    } else if (accessToken && inAuthGroup) {
      // Redirect to dashboard if logged in but trying to access login/register
      router.replace('/(tabs)');
    }

    if (accessToken && user) {
      registerForPushNotificationsAsync().then(token => {
        if (token) updateFcmTokenOnBackend(user.id, token);
      });
    }
  }, [accessToken, segments, user]);

  return (
    <QueryClientProvider client={queryClient}>
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: '#0f1117' } }}>
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="(auth)" options={{ headerShown: false }} />
      </Stack>
    </QueryClientProvider>
  );
}

const styles = StyleSheet.create({
  loading: { flex: 1, backgroundColor: '#0f1117', alignItems: 'center', justifyContent: 'center' },
});
