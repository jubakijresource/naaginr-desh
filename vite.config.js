import { defineConfig } from 'vite';

// Relative base so the built game works from any GitHub Pages project subpath
// (https://<user>.github.io/<repo>/) and survives a repo rename.
export default defineConfig({
  base: './',
});
