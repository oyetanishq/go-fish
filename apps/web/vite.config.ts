import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { VitePWA } from "vite-plugin-pwa";
import { resolve } from "path";

// https://vite.dev/config/
export default defineConfig({
	plugins: [
		react(),
		tailwindcss(),
		VitePWA({
			// New versions wait until the player accepts them, see components/app-notice.tsx
			registerType: "prompt",
			workbox: { globPatterns: ["**/*.{js,css,html,svg,png,woff2}"] },
			manifest: {
				id: "/",
				name: "Go Fish",
				short_name: "Go Fish",
				description: "Practise Literature, the team version of Go Fish.",
				start_url: "/",
				display: "standalone",
				background_color: "#f2efe6",
				theme_color: "#f2efe6",
				categories: ["games", "education"],
				icons: [
					{ src: "/pwa-192.png", sizes: "192x192", type: "image/png" },
					{ src: "/pwa-512.png", sizes: "512x512", type: "image/png" },
					{ src: "/pwa-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
				],
			},
		}),
	],
	resolve: {
		alias: {
			"@": resolve(__dirname, "src"),
		},
	},
});
