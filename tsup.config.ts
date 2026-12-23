/// <reference types="node" />

import { defineConfig } from "tsup";
import { copyFile } from "node:fs/promises";

export default defineConfig({
  entry: ["src/server.ts"],
  format: ["esm"],
  target: "node22",
  platform: "node",
  outDir: "dist",
  clean: true,
  splitting: false,
  sourcemap: true,
  outExtension: () => ({
    js: ".js",
  }),
  onSuccess: async () => {
    await copyFile("src/database/schema.sql", "dist/schema.sql");
  },
});