import { Redirect, Tabs } from 'expo-router';
import {
  Package,
  ShieldAlert,
  Store,
  UserRound,
} from 'lucide-react-native';
import { ActivityIndicator, View } from 'react-native';

import { Brand } from '@/constants/theme';
import { useIsAuthenticated } from '@/providers/AuthProvider';

export default function TabLayout() {
  const { isAuthenticated, loading } = useIsAuthenticated();

  if (loading) {
    return (
      <View className="flex-1 items-center justify-center bg-brand-surface">
        <ActivityIndicator color={Brand.colors.primary} />
      </View>
    );
  }

  if (!isAuthenticated) {
    return <Redirect href="/(auth)/login" />;
  }

  return (
    <Tabs
      screenOptions={{
        headerShown: true,
        headerTitleStyle: {
          fontFamily: 'DMSans_700Bold',
          fontSize: 18,
          color: Brand.colors.ink,
        },
        headerStyle: {
          backgroundColor: Brand.colors.surface,
        },
        headerShadowVisible: false,
        tabBarActiveTintColor: Brand.colors.primary,
        tabBarInactiveTintColor: Brand.colors.muted,
        tabBarStyle: {
          backgroundColor: Brand.colors.card,
          borderTopColor: Brand.colors.border,
          height: 64,
          paddingBottom: 8,
          paddingTop: 6,
        },
        tabBarLabelStyle: {
          fontFamily: 'DMSans_500Medium',
          fontSize: 11,
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Alertas',
          headerTitle: 'RedAlmacén',
          tabBarIcon: ({ color, size }) => (
            <ShieldAlert color={color} size={size} />
          ),
        }}
      />
      <Tabs.Screen
        name="compras"
        options={{
          title: 'Compras',
          headerTitle: 'Compra Junta',
          tabBarIcon: ({ color, size }) => (
            <Package color={color} size={size} />
          ),
        }}
      />
      <Tabs.Screen
        name="mercado"
        options={{
          title: 'Mercado',
          headerTitle: 'Marketplace',
          tabBarIcon: ({ color, size }) => (
            <Store color={color} size={size} />
          ),
        }}
      />
      <Tabs.Screen
        name="perfil"
        options={{
          title: 'Perfil',
          headerTitle: 'Mi comercio',
          tabBarIcon: ({ color, size }) => (
            <UserRound color={color} size={size} />
          ),
        }}
      />
    </Tabs>
  );
}
