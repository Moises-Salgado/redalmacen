import { Link, Stack } from 'expo-router';
import { View } from 'react-native';

import { AppText } from '@/components/ui/AppText';

export default function NotFoundScreen() {
  return (
    <>
      <Stack.Screen options={{ title: 'No encontrado' }} />
      <View className="flex-1 items-center justify-center bg-brand-surface px-6">
        <AppText variant="title" className="mb-2">
          Esta pantalla no existe
        </AppText>
        <Link href="/">
          <AppText variant="body" className="text-brand-primary">
            Volver a RedAlmacén
          </AppText>
        </Link>
      </View>
    </>
  );
}
