import { resolve } from "node:path"
import tailwindcss from "@tailwindcss/vite"
import react from "@vitejs/plugin-react"
import { defineConfig } from "vite"
import { VitePWA } from "vite-plugin-pwa"

// https://vite.dev/config/
export default defineConfig({
  base: "./",
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      registerType: "autoUpdate",
      includeAssets: ["icons/apple-touch-icon.png"],
      manifest: {
        name: "Amruta Health Tracker",
        short_name: "Health",
        description: "Swipe through every lab and eye metric, with ideal ranges and history.",
        start_url: "./",
        scope: "./",
        display: "standalone",
        orientation: "portrait",
        background_color: "#0B1120",
        theme_color: "#2563EB",
        icons: [
          { src: "icons/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
          { src: "icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
          { src: "icons/icon-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
        ],
      },
      workbox: {
        globPatterns: ["**/*.{js,css,html,png,woff2,svg}"],
        globIgnores: ["reports/**"],
        // Opening a report link is a navigation; without this the SW returns index.html instead of the PDF/image.
        navigateFallbackDenylist: [/\/reports\//],
        runtimeCaching: [
          {
            // Original reports are large: cache each one the first time it is opened, then it works offline.
            urlPattern: ({ url }) => url.pathname.includes("/reports/"),
            handler: "CacheFirst",
            options: {
              cacheName: "original-reports",
              expiration: { maxEntries: 40 },
              cacheableResponse: { statuses: [0, 200] },
              rangeRequests: true,
            },
          },
        ],
      },
    }),
  ],
  resolve: {
    alias: {
      "@": resolve(import.meta.dirname, "./src"),
    },
  },
})
