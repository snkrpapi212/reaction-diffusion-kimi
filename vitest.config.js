import { defineConfig } from 'vitest/config';

/**
 * Vitest configuration for Gray-Scott Reaction-Diffusion simulator.
 */
export default defineConfig({
  test: {
    globals: true,
    environment: 'jsdom',
    include: ['tests/**/*.test.js']
  }
});
