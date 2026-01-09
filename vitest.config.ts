import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    environment: "node",
    setupFiles: ["tests/setup.ts"],
    threads: false,
    sequence: { concurrent: false },
    hookTimeout: 60000,
    testTimeout: 60000,
  },
});
