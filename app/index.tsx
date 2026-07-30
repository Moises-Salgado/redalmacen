import { Redirect } from 'expo-router';
import { ActivityIndicator, View } from 'react-native';

import { Brand } from '@/constants/theme';
import { useIsAuthenticated } from '@/providers/AuthProvider';

export default function Index() {
  const { isAuthenticated, loading } = useIsAuthenticated();

  if (loading) {
    return (
      <View className="flex-1 items-center justify-center bg-brand-surface">
        <ActivityIndicator size="large" color={Brand.colors.primary} />
      </View>
    );
  }

  if (isAuthenticated) {
    return <Redirect href="/(tabs)" />;
  }

  return <Redirect href="/(auth)/login" />;
}
