import { Pressable, type PressableProps } from 'react-native';

import { AppText } from './AppText';

type Variant = 'primary' | 'sos' | 'ghost';

type Props = PressableProps & {
  label: string;
  variant?: Variant;
  className?: string;
};

const styles: Record<Variant, { button: string; label: string }> = {
  primary: {
    button: 'bg-brand-primary active:opacity-90',
    label: 'text-white',
  },
  sos: {
    button: 'bg-brand-sos active:opacity-90',
    label: 'text-white',
  },
  ghost: {
    button: 'bg-transparent border border-brand-border active:bg-brand-surface',
    label: 'text-brand-ink',
  },
};

export function AppButton({
  label,
  variant = 'primary',
  className = '',
  disabled,
  ...props
}: Props) {
  const tone = styles[variant];

  return (
    <Pressable
      accessibilityRole="button"
      disabled={disabled}
      className={`items-center justify-center rounded-xl px-5 py-3.5 ${tone.button} ${
        disabled ? 'opacity-50' : ''
      } ${className}`}
      {...props}
    >
      <AppText variant="title" className={`text-base ${tone.label}`}>
        {label}
      </AppText>
    </Pressable>
  );
}
