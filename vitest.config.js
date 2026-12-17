// Unit tests (tests/unit/*.test.js): small, fast checks of the site's own logic and content,
// without a browser. Run with:  npm run test:unit
import { defineConfig } from 'vitest/config'

export default defineConfig({
  test: {
    include: ['tests/unit/**/*.test.js'],
    environment: 'node'
  }
})
