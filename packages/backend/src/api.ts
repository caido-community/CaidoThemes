import type { SDK } from "caido:plugin";
import { error, ok, parseImportedTheme, validateTheme } from "shared";

import type { ThemeRepository } from "./storage/repository";

export const createThemesApi = (repository: ThemeRepository) => ({
  getThemes: async (_sdk: SDK) => ok(await repository.list()),

  addTheme: async (_sdk: SDK, input: unknown) => {
    const content = parseImportedTheme(input);
    if (content.kind === "Error") {
      return content;
    }

    return ok(await repository.create(content.value));
  },

  updateTheme: async (_sdk: SDK, id: string, input: unknown) => {
    const content = validateTheme(input);
    if (content.kind === "Error") {
      return error(content.error);
    }

    if ((await repository.get(id)) === undefined) {
      return error(`Theme ${id} not found`);
    }

    const theme = { id, ...content.value };
    await repository.save(theme);
    return ok(theme);
  },

  removeTheme: async (_sdk: SDK, id: string) => {
    await repository.remove(id);
    return ok(id);
  },

  resetThemes: async (_sdk: SDK) => {
    await repository.reset();
    return ok(await repository.list());
  },
});

export type ThemesApi = ReturnType<typeof createThemesApi>;
