import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  // Relative, so that the build works under https://<owner>.github.io/<repository>/.
  base: './',
  plugins: [react()],
  test: { environment: 'jsdom' },
});
