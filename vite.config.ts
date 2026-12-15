import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { localDesignPlugin } from "./scripts/local-design-plugin";
import {
  privateReferenceIncludes,
  privateReferencePlugin,
} from "./scripts/private-reference-plugin";

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    localDesignPlugin(),
    privateReferencePlugin(),
    privateReferenceIncludes(),
  ],
  server: {
    host: "127.0.0.1",
    port: 5173,
    strictPort: true,
    // Workspace edits may arrive without native file events; keep local review current.
    watch: { usePolling: true, interval: 500 },
    fs: {
      // Keep Vite's default exclusions and prevent its static / @fs routes
      // from bypassing the allowlisted private-reference middleware.
      deny: [
        ".env",
        ".env.*",
        "*.{crt,pem}",
        "**/.git/**",
        "**/local-references/**",
      ],
    },
  },
  // Relative asset paths: the static build runs from any folder or host.
  // Every page is index.html with query-string routes.
  base: "./",
});
