import adapter from '@sveltejs/adapter-static';
import { sveltekit } from '@sveltejs/kit/vite';
import { defineConfig } from 'vite';

export default defineConfig({
	plugins: [
		sveltekit({
			compilerOptions: {
				// Force runes mode (Svelte 5). Can be removed in Svelte 6.
				runes: ({ filename }) =>
					filename.split(/[/\\]/).includes('node_modules') ? undefined : true
			},
			// Pure SPA: no server-side logic (no +*.server.ts / +server.ts). The Rust
			// backend embeds this and serves the fallback for every unmatched path, so
			// client-side routing + a hard refresh both work. Output to dist/ to match
			// the family convention (the backend's STATIC_DIR / Dockerfile expect it).
			adapter: adapter({
				pages: 'dist',
				assets: 'dist',
				// Name the SPA fallback index.html (not 200.html): in pure-SPA mode
				// adapter-static emits ONLY the fallback, and the Rust backend serves
				// index.html for "/" and every unmatched path (rust-axum embed model).
				fallback: 'index.html',
				precompress: false,
				strict: true
			})
		})
	],
	server: {
		// Dev: proxy the backend so the SPA is same-origin in dev as in prod.
		// The backend listens on 3007 (DASHBOARD_BIND default).
		proxy: {
			'/api': 'http://localhost:3007',
			'/status': 'http://localhost:3007'
		}
	}
});
