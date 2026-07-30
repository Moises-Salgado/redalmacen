import { Redirect, Stack } from 'expo-router';

import { useIsAuthenticated } from '@/providers/AuthProvider';

export default function AuthLayout() {
  const { isAuthenticated, loading } = useIsAuthenticated();

  if (loading) return null;
  if (isAuthenticated) return <Redirect href="/(tabs)" />;

  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: '#F3F7F6' },
      }}
    >
      <Stack.Screen name="login" />
      <Stack.Screen name="register" />
    </Stack>
  );
}
