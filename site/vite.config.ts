import adapter from "@sveltejs/adapter-static"
import { sveltekit } from "@sveltejs/kit/vite"
import tailwindcss from "@tailwindcss/vite"
import { defineConfig } from "vite"

// GitHub Pages serves the project under /Scarlettrols. BASE_PATH="" builds for the domain root.
const base = process.env.BASE_PATH ?? "/Scarlettrols"

export default defineConfig({
  plugins: [
    tailwindcss(),
    sveltekit({
      adapter: adapter({ strict: true, fallback: "404.html" }),
      paths: { base: base as "" | `/${string}` },
      prerender: { handleHttpError: "fail", handleMissingId: "fail" },
    }),
  ],
})
