import { describe, expect, it } from "vitest";

import {
  LEGACY_IMPORT_ERROR,
  migrateTheme,
  parseImportedTheme,
} from "./migrate";
import { PRESETS } from "./presets";

const legacyTheme = {
  name: "My theme",
  description: "Mine",
  author: "me",
  primary: { dark: "#101010", light: "#303030", subtle: "#202020" },
  button: {
    primary: { bg: "#aa0000", text: "#ffffff" },
    secondary: { bg: null, text: null },
    tertiary: { bg: "#444444", text: "" },
  },
};

describe("migrateTheme", () => {
  it("returns a v2 theme unchanged", () => {
    const theme = {
      version: 2,
      name: "Current",
      description: "",
      author: "",
      tokens: { "--color-surface-page": { light: "#ffffff", dark: "#000000" } },
    };

    expect(migrateTheme(theme)).toEqual(theme);
  });

  it("maps every legacy color to the dark appearance of its token", () => {
    expect(migrateTheme(legacyTheme)).toEqual({
      version: 2,
      name: "My theme",
      description: "Mine",
      author: "me",
      tokens: {
        "--color-surface-page": { dark: "#101010" },
        "--color-surface-subtle": { dark: "#202020" },
        "--color-surface-raised": { dark: "#303030" },
        "--color-fill-primary": { dark: "#aa0000" },
        "--color-fg-on-primary": { dark: "#ffffff" },
        "--color-fill-neutral-subtle": { dark: "#444444" },
      },
    });
  });

  it("drops legacy colors that are not hex colors", () => {
    const theme = {
      ...legacyTheme,
      primary: { dark: "red; } body { display: none", light: "", subtle: null },
      button: undefined,
    };

    expect(migrateTheme(theme)?.tokens).toEqual({});
  });

  it("fills a missing legacy description and author", () => {
    const theme = { ...legacyTheme, description: null, author: undefined };

    expect(migrateTheme(theme)).toMatchObject({ description: "", author: "" });
  });

  it("replaces an unedited legacy preset with its curated version", () => {
    const legacyOcean = {
      name: "Ocean Blue",
      description: "For when you want your screen to look like a fish tank",
      author: "bebiks",
      primary: { dark: "#1a2b3c", light: "#3a5a7a", subtle: "#2c4a6a" },
      button: {
        primary: { bg: null, text: null },
        secondary: { bg: null, text: null },
        tertiary: { bg: null, text: null },
      },
    };

    expect(migrateTheme(legacyOcean)).toEqual(
      PRESETS.find((preset) => preset.name === "Ocean Blue"),
    );
  });

  it("keeps the colors of an edited legacy preset", () => {
    const editedOcean = {
      name: "Ocean Blue",
      primary: { dark: "#000033", light: "#3a5a7a", subtle: "#2c4a6a" },
    };

    expect(migrateTheme(editedOcean)?.tokens).toMatchObject({
      "--color-surface-page": { dark: "#000033" },
    });
  });

  it("rejects data that matches no version", () => {
    expect(migrateTheme({ name: "No colors" })).toBeUndefined();
    expect(migrateTheme("not a theme")).toBeUndefined();
  });

  it("rejects a v2 theme with a color that is not hex", () => {
    const theme = {
      version: 2,
      name: "Injected",
      description: "",
      author: "",
      tokens: { "--color-surface-page": { dark: "red; } * { color: red" } },
    };

    expect(migrateTheme(theme)).toBeUndefined();
  });

  it("rejects a v2 theme with a token outside the allowlist", () => {
    const theme = {
      version: 2,
      name: "Palette",
      description: "",
      author: "",
      tokens: { "--palette-neutral-dark-1": { dark: "#000000" } },
    };

    expect(migrateTheme(theme)).toBeUndefined();
  });

  it("keeps the description and author a user edited on a legacy preset", () => {
    const editedOcean = {
      name: "Ocean Blue",
      description: "My own description",
      author: "me",
      primary: { dark: "#1a2b3c", light: "#3a5a7a", subtle: "#2c4a6a" },
    };

    expect(migrateTheme(editedOcean)).toEqual({
      ...PRESETS.find((preset) => preset.name === "Ocean Blue"),
      description: "My own description",
      author: "me",
    });
  });

  it("shortens legacy fields that are longer than the new limits", () => {
    const theme = migrateTheme({
      ...legacyTheme,
      name: "n".repeat(60),
      description: "d".repeat(400),
      author: "a".repeat(60),
    });

    expect(theme).toMatchObject({
      name: "n".repeat(50),
      description: "d".repeat(300),
      author: "a".repeat(50),
    });
  });

  it("names a legacy theme that has no name", () => {
    expect(migrateTheme({ ...legacyTheme, name: "  " })).toMatchObject({
      name: "Untitled theme",
    });
  });
});

describe("parseImportedTheme", () => {
  it("accepts a v2 theme", () => {
    const theme = {
      version: 2,
      name: "Current",
      description: "",
      author: "",
      tokens: { "--color-surface-page": { dark: "#000000" } },
    };

    expect(parseImportedTheme(theme)).toEqual({ kind: "Success", value: theme });
  });

  it("rejects a 1.x theme instead of converting it", () => {
    expect(parseImportedTheme(legacyTheme)).toEqual({
      kind: "Error",
      error: LEGACY_IMPORT_ERROR,
    });
  });

  it("rejects an unedited 1.x preset", () => {
    const legacyOcean = {
      name: "Ocean Blue",
      primary: { dark: "#1a2b3c", light: "#3a5a7a", subtle: "#2c4a6a" },
    };

    expect(parseImportedTheme(legacyOcean)).toMatchObject({ kind: "Error" });
  });

  it("rejects data that is not a theme", () => {
    for (const input of [undefined, "text", { name: "No colors" }]) {
      expect(parseImportedTheme(input)).toEqual({
        kind: "Error",
        error: "This is not a valid theme",
      });
    }
  });

  it("rejects a v2 theme with a color that is not hex", () => {
    const theme = {
      version: 2,
      name: "Injected",
      description: "",
      author: "",
      tokens: { "--color-surface-page": { dark: "red; } * { color: red" } },
    };

    expect(parseImportedTheme(theme)).toMatchObject({ kind: "Error" });
  });
});
