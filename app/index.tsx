import AsyncStorage from '@react-native-async-storage/async-storage';
import { Redirect } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, View } from 'react-native';

import { ONBOARDING_STORAGE_KEY } from '@/app/onboarding';
import { Brand } from '@/constants/theme';
import { useIsAuthenticated } from '@/providers/AuthProvider';

export default function Index() {
  const { isAuthenticated, loading } = useIsAuthenticated();
  const [onboardingSeen, setOnboardingSeen] = useState<boolean | null>(null);

  useEffect(() => {
    AsyncStorage.getItem(ONBOARDING_STORAGE_KEY)
      .then((v) => setOnboardingSeen(v === '1'))
      .catch(() => setOnboardingSeen(true));
  }, []);

  if (loading || onboardingSeen === null) {
    return (
      <View className="flex-1 items-center justify-center bg-brand-surface">
        <ActivityIndicator size="large" color={Brand.colors.primary} />
      </View>
    );
  }

  if (isAuthenticated) {
    return <Redirect href="/(tabs)" />;
  }

  if (!onboardingSeen) {
    return <Redirect href="/onboarding" />;
  }

  return <Redirect href="/(auth)/login" />;
}
