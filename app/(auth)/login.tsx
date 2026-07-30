import { Link } from 'expo-router';
import { useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppButton } from '@/components/ui/AppButton';
import { AppText } from '@/components/ui/AppText';
import { Brand } from '@/constants/theme';
import { useAuth } from '@/providers/AuthProvider';

export default function LoginScreen() {
  const insets = useSafeAreaInsets();
  const { signIn, signInDemo, isConfigured } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const onLogin = async () => {
    setError(null);
    setBusy(true);
    const result = await signIn(email.trim(), password);
    setBusy(false);
    if (result.error) setError(result.error);
  };

  const onDemo = async () => {
    setBusy(true);
    await signInDemo();
    setBusy(false);
  };

  return (
    <KeyboardAvoidingView
      className="flex-1 bg-brand-surface"
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        contentContainerClassName="flex-grow px-6"
        keyboardShouldPersistTaps="handled"
        style={{ paddingTop: insets.top + 24, paddingBottom: insets.bottom + 24 }}
      >
        <View className="mb-10">
          <AppText variant="label" className="mb-2 text-brand-primary">
            Chile · comercios de barrio
          </AppText>
          <AppText variant="display" className="mb-2 text-[34px]">
            {Brand.name}
          </AppText>
          <AppText variant="body" className="text-brand-muted">
            Entrá a tu red: alertas del barrio, Compra Junta y marketplace.
          </AppText>
        </View>

        <View className="mb-4 gap-3">
          <View>
            <AppText variant="label" className="mb-2">
              Correo
            </AppText>
            <TextInput
              autoCapitalize="none"
              keyboardType="email-address"
              value={email}
              onChangeText={setEmail}
              placeholder="tu@comercio.cl"
              placeholderTextColor={Brand.colors.muted}
              className="rounded-2xl border border-brand-border bg-brand-card px-4 py-3.5 font-sans text-base text-brand-ink"
            />
          </View>
          <View>
            <AppText variant="label" className="mb-2">
              Contraseña
            </AppText>
            <TextInput
              secureTextEntry
              value={password}
              onChangeText={setPassword}
              placeholder="Mínimo 6 caracteres"
              placeholderTextColor={Brand.colors.muted}
              className="rounded-2xl border border-brand-border bg-brand-card px-4 py-3.5 font-sans text-base text-brand-ink"
            />
          </View>
        </View>

        {error ? (
          <AppText variant="caption" className="mb-3 text-brand-sos">
            {error}
          </AppText>
        ) : null}

        <AppButton
          label={busy ? 'Entrando…' : 'Entrar'}
          onPress={onLogin}
          disabled={busy || !email || password.length < 6}
        />

        <View className="my-5 flex-row items-center gap-3">
          <View className="h-px flex-1 bg-brand-border" />
          <AppText variant="caption">o</AppText>
          <View className="h-px flex-1 bg-brand-border" />
        </View>

        <AppButton
          label="Probar en modo demo"
          variant="ghost"
          onPress={onDemo}
          disabled={busy}
        />

        {!isConfigured ? (
          <AppText variant="caption" className="mt-3 text-center">
            Supabase aún no está en .env — el demo te deja explorar Compra Junta
            y alertas.
          </AppText>
        ) : null}

        <View className="mt-8 flex-row flex-wrap items-center justify-center gap-1">
          <AppText variant="body" className="text-brand-muted">
            ¿Primera vez?
          </AppText>
          <Link href="/(auth)/register" asChild>
            <Pressable>
              <AppText variant="title" className="text-base text-brand-primary">
                Crear cuenta
              </AppText>
            </Pressable>
          </Link>
        </View>

        {busy ? (
          <ActivityIndicator className="mt-6" color={Brand.colors.primary} />
        ) : null}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
