import { svelte } from "@sveltejs/vite-plugin-svelte"
import { fileURLToPath } from "node:url"
import { defineConfig } from "vitest/config"

export default defineConfig({
  plugins: [svelte()],
  resolve: {
    conditions: ["browser"],
    alias: {
      "$app/state": fileURLToPath(new URL("./tests/mocks/app-state.ts", import.meta.url)),
      "$app/paths": fileURLToPath(new URL("./tests/mocks/app-paths.ts", import.meta.url)),
    },
  },
  test: {
    environment: "jsdom",
    include: ["tests/**/*.test.ts"],
    setupFiles: ["./tests/setup.ts"],
    css: false,
  },
})
