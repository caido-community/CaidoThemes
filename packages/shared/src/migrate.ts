import { findUneditedPreset } from "./presets";
import { error, ok, type Result } from "./result";
import {
  isHexColor,
  THEME_LIMITS,
  ThemeV1Schema,
  ThemeV2Schema,
  type ThemeContent,
  type ThemeV1,
} from "./schemas";
import type { ThemeToken } from "./tokens";

const darkTokens = (colors: [ThemeToken, unknown][]) =>
  Object.fromEntries(
    colors.flatMap(([token, color]) =>
      isHexColor(color) ? [[token, { dark: color }]] : [],
    ),
  );

const UNTITLED = "Untitled theme";

const legacyMetadata = (theme: ThemeV1) => {
  const name = theme.name.trim().slice(0, THEME_LIMITS.name);

  return {
    name: name === "" ? UNTITLED : name,
    description: (theme.description ?? "").slice(0, THEME_LIMITS.description),
    author: (theme.author ?? "").slice(0, THEME_LIMITS.author),
  };
};

const fromV1 = (theme: ThemeV1): ThemeContent => {
  const metadata = legacyMetadata(theme);
  const preset = findUneditedPreset(theme);
  if (preset !== undefined) {
    return { ...preset, ...metadata };
  }

  const { primary, button } = theme;

  return {
    version: 2,
    ...metadata,
    tokens: darkTokens([
      ["--color-surface-page", primary.dark],
      ["--color-surface-subtle", primary.subtle],
      ["--color-surface-raised", primary.light],
      ["--color-fill-primary", button?.primary?.bg],
      ["--color-fg-on-primary", button?.primary?.text],
      ["--color-fill-secondary", button?.secondary?.bg],
      ["--color-fg-on-secondary", button?.secondary?.text],
      ["--color-fill-neutral-subtle", button?.tertiary?.bg],
      ["--color-fg-on-neutral-subtle", button?.tertiary?.text],
    ]),
  };
};

export const migrateTheme = (stored: unknown) => {
  const v2 = ThemeV2Schema.safeParse(stored);
  if (v2.success) {
    return v2.data;
  }

  const v1 = ThemeV1Schema.safeParse(stored);
  if (v1.success) {
    return ThemeV2Schema.safeParse(fromV1(v1.data)).data;
  }

  return undefined;
};

export const LEGACY_IMPORT_ERROR =
  "This theme was made for Caido Themes 1.x and does not work with Caido's new design system. Create it again in the theme editor.";

export const parseImportedTheme = (input: unknown): Result<ThemeContent> => {
  const v2 = ThemeV2Schema.safeParse(input);
  if (v2.success) {
    return ok(v2.data);
  }

  if (ThemeV1Schema.safeParse(input).success) {
    return error(LEGACY_IMPORT_ERROR);
  }

  return error("This is not a valid theme");
};
