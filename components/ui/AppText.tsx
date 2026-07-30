import { Text, type TextProps } from 'react-native';

type Props = TextProps & {
  variant?: 'display' | 'title' | 'body' | 'caption' | 'label';
  className?: string;
};

const variantClass: Record<NonNullable<Props['variant']>, string> = {
  display: 'font-display text-3xl text-brand-ink',
  title: 'font-sans-bold text-xl text-brand-ink',
  body: 'font-sans text-base text-brand-ink',
  caption: 'font-sans text-sm text-brand-muted',
  label: 'font-sans-medium text-xs uppercase tracking-wide text-brand-muted',
};

export function AppText({
  variant = 'body',
  className = '',
  ...props
}: Props) {
  return (
    <Text className={`${variantClass[variant]} ${className}`} {...props} />
  );
}
