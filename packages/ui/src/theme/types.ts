export type ThemeStyleProps = {
  background: string;
  foreground: string;
  card: string;
  'card-foreground': string;
  popover: string;
  'popover-foreground': string;
  primary: string;
  'primary-foreground': string;
  secondary: string;
  'secondary-foreground': string;
  muted: string;
  'muted-foreground': string;
  accent: string;
  'accent-foreground': string;
  destructive: string;
  border: string;
  input: string;
  ring: string;
  'chart-1': string;
  'chart-2': string;
  'chart-3': string;
  'chart-4': string;
  'chart-5': string;
  sidebar: string;
  'sidebar-foreground': string;
  'sidebar-primary': string;
  'sidebar-primary-foreground': string;
  'sidebar-accent': string;
  'sidebar-accent-foreground': string;
  'sidebar-border': string;
  'sidebar-ring': string;
  'font-sans'?: string;
  'font-serif'?: string;
  'font-mono'?: string;
  radius?: string;
  'shadow-color'?: string;
  'shadow-opacity'?: string;
  'shadow-blur'?: string;
  'shadow-spread'?: string;
  'shadow-offset-x'?: string;
  'shadow-offset-y'?: string;
  'letter-spacing'?: string;
  spacing?: string;
  // Extra keys that be long in a captured preset and should be tolerated.
  [key: string]: string | undefined;
};

export type ThemeMetadata = {
  badge?: string;
};

export type ThemeStyles = {
  light: ThemeStyleProps;
  dark: Partial<ThemeStyleProps>;
  css?: Record<string, Record<string, string>>;
  meta?: ThemeMetadata;
};

export type ThemeEditorState = {
  styles: ThemeStyles;
};

export type ThemePreset = {
  light?: Partial<ThemeStyleProps>;
  dark?: Partial<ThemeStyleProps>;
  css?: Record<string, Record<string, string>>;
  meta?: ThemeMetadata;
};

/** A shadcn.com color theme (registry:theme) entry. */
export type ThemeDef = {
  name: string;
  title: string;
  type?: string;
  cssVars: {
    light: Record<string, string>;
    dark: Record<string, string>;
  };
};

/** A shadcn.com component-appearance style (registry:style) entry. */
export type StyleDef = {
  name: string;
  title: string;
  description?: string;
};
