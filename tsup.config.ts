/// <reference types="node" />

import { defineConfig } from "tsup";
import { copyFile } from "node:fs/promises";

export default defineConfig({
  entry: ["src/server.ts"],
  format: ["esm"],
  target: "esnext",
  outDir: "dist",
  clean: true,
  bundle: true,
  splitting: false,
  sourcemap: true,
  platform: "node",

  outExtension: () => ({
    js: ".js",
  }),

  banner: {
    js: `
      import { createRequire } from "module";
      const require = createRequire(import.meta.url);
    `,
  },

  onSuccess: async () => {
    await copyFile("src/database/schema.sql", "dist/schema.sql");
  },
});