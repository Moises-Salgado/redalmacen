import { Link } from 'expo-router';
import { useState, type ComponentProps } from 'react';
import {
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

export default function RegisterScreen() {
  const insets = useSafeAreaInsets();
  const { signUp, signInDemo, isConfigured } = useAuth();
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);

  const onRegister = async () => {
    setError(null);
    setBusy(true);
    const result = await signUp(email.trim(), password, fullName.trim());
    setBusy(false);
    if (result.error) {
      setError(result.error);
      return;
    }
    setDone(true);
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
        <AppText variant="label" className="mb-2 text-brand-primary">
          Crear cuenta
        </AppText>
        <AppText variant="display" className="mb-2 text-3xl">
          Tu comercio en la red
        </AppText>
        <AppText variant="body" className="mb-8 text-brand-muted">
          Empezamos simple: correo y nombre. Después verificamos e-RUT / patente.
        </AppText>

        {done ? (
          <View className="rounded-2xl border border-brand-border bg-brand-card p-5">
            <AppText variant="title" className="mb-2">
              Revisa tu correo
            </AppText>
            <AppText variant="body" className="mb-4 text-brand-muted">
              Si tu proyecto Supabase pide confirmación, te llegó un link. Luego
              vuelve a iniciar sesión.
            </AppText>
            <Link href="/(auth)/login" asChild>
              <Pressable>
                <AppText variant="title" className="text-base text-brand-primary">
                  Ir a entrar
                </AppText>
              </Pressable>
            </Link>
          </View>
        ) : (
          <>
            <View className="mb-4 gap-3">
              <Field
                label="Tu nombre"
                value={fullName}
                onChangeText={setFullName}
                placeholder="Ej: María Soto"
              />
              <Field
                label="Correo"
                value={email}
                onChangeText={setEmail}
                placeholder="tu@comercio.cl"
                autoCapitalize="none"
                keyboardType="email-address"
              />
              <Field
                label="Contraseña"
                value={password}
                onChangeText={setPassword}
                placeholder="Mínimo 6 caracteres"
                secureTextEntry
              />
            </View>

            {error ? (
              <AppText variant="caption" className="mb-3 text-brand-sos">
                {error}
              </AppText>
            ) : null}

            <AppButton
              label={busy ? 'Creando…' : 'Crear cuenta'}
              onPress={onRegister}
              disabled={
                busy ||
                !fullName.trim() ||
                !email.trim() ||
                password.length < 6 ||
                !isConfigured
              }
            />

            {!isConfigured ? (
              <View className="mt-4">
                <AppText variant="caption" className="mb-3 text-center">
                  Sin Supabase configurado no se puede registrar aún.
                </AppText>
                <AppButton
                  label="Entrar en modo demo"
                  variant="ghost"
                  onPress={() => void signInDemo()}
                />
              </View>
            ) : null}
          </>
        )}

        <View className="mt-8 flex-row justify-center gap-1">
          <AppText variant="body" className="text-brand-muted">
            ¿Ya tienes cuenta?
          </AppText>
          <Link href="/(auth)/login" asChild>
            <Pressable>
              <AppText variant="title" className="text-base text-brand-primary">
                Entrar
              </AppText>
            </Pressable>
          </Link>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

function Field({
  label,
  ...props
}: {
  label: string;
} & ComponentProps<typeof TextInput>) {
  return (
    <View>
      <AppText variant="label" className="mb-2">
        {label}
      </AppText>
      <TextInput
        placeholderTextColor={Brand.colors.muted}
        className="rounded-2xl border border-brand-border bg-brand-card px-4 py-3.5 font-sans text-base text-brand-ink"
        {...props}
      />
    </View>
  );
}
