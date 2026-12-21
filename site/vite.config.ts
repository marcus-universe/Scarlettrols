import adapter from "@sveltejs/adapter-static"
import { sveltekit } from "@sveltejs/kit/vite"
import tailwindcss from "@tailwindcss/vite"
import { defineConfig } from "vite"

// The site is served from the root of its own domain (scarlettrols.marcus-universe.com).
// BASE_PATH="/Scarlettrols" builds for the github.io project path instead.
const base = process.env.BASE_PATH ?? ""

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
