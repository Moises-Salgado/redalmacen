import AsyncStorage from '@react-native-async-storage/async-storage';
import { Redirect, Tabs, useSegments } from 'expo-router';
import {
  MapPin,
  Package,
  ShieldAlert,
  Store,
  UserRound,
  Users,
} from 'lucide-react-native';
import { useEffect, useState } from 'react';
import { ActivityIndicator, View } from 'react-native';

import { Brand } from '@/constants/theme';
import { useIsAuthenticated } from '@/providers/AuthProvider';

const COMMUNITY_VISITED_KEY = 'redalmacen.community.visited';

export default function TabLayout() {
  const { isAuthenticated, loading } = useIsAuthenticated();
  const segments = useSegments();
  const [hasUnseenCommunity, setHasUnseenCommunity] = useState(false);

  useEffect(() => {
    AsyncStorage.getItem(COMMUNITY_VISITED_KEY).then((v) => {
      if (v !== '1') setHasUnseenCommunity(true);
    });
  }, []);

  useEffect(() => {
    if (segments[segments.length - 1] === 'comunidad' && hasUnseenCommunity) {
      setHasUnseenCommunity(false);
      void AsyncStorage.setItem(COMMUNITY_VISITED_KEY, '1');
    }
  }, [segments, hasUnseenCommunity]);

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
        name="mapa"
        options={{
          title: 'Mapa',
          headerTitle: 'Comercios alrededor',
          tabBarIcon: ({ color, size }) => (
            <MapPin color={color} size={size} />
          ),
        }}
      />
      <Tabs.Screen
        name="comunidad"
        options={{
          title: 'Comunidad',
          headerTitle: 'Comunidad del barrio',
          tabBarIcon: ({ color, size }) => (
            <View>
              <Users color={color} size={size} />
              {hasUnseenCommunity ? (
                <View
                  className="absolute rounded-full bg-brand-sos"
                  style={{ top: -2, right: -3, width: 8, height: 8 }}
                />
              ) : null}
            </View>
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
