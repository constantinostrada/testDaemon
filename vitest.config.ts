import { fileURLToPath } from 'url';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    environment: 'node',
    include: ['tests/**/*.test.ts', 'src/**/*.test.ts'],
  },
  resolve: {
    alias: [
      {
        find: /^@\/domain\/(.*)$/,
        replacement: fileURLToPath(new URL('./src/domain/$1', import.meta.url)),
      },
      {
        find: /^@\/application\/(.*)$/,
        replacement: fileURLToPath(
          new URL('./src/application/$1', import.meta.url)
        ),
      },
      {
        find: /^@\/infrastructure\/(.*)$/,
        replacement: fileURLToPath(
          new URL('./src/infrastructure/$1', import.meta.url)
        ),
      },
      {
        find: /^@\/interfaces\/(.*)$/,
        replacement: fileURLToPath(
          new URL('./src/interfaces/$1', import.meta.url)
        ),
      },
      {
        find: /^@\/(.*)$/,
        replacement: fileURLToPath(new URL('./src/$1', import.meta.url)),
      },
    ],
  },
});
