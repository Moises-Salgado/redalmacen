import { Brand } from './theme';

const Colors = {
  light: {
    text: Brand.colors.ink,
    background: Brand.colors.surface,
    tint: Brand.colors.primary,
    tabIconDefault: Brand.colors.muted,
    tabIconSelected: Brand.colors.primary,
  },
  dark: {
    text: Brand.colors.white,
    background: Brand.colors.ink,
    tint: Brand.colors.secondary,
    tabIconDefault: Brand.colors.muted,
    tabIconSelected: Brand.colors.secondary,
  },
};

export default Colors;
