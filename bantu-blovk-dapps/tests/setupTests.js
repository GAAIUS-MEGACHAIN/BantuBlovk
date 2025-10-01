// Add jest-dom matchers for testing-library
import '@testing-library/jest-dom';
// Polyfill fetch for Jest using cross-fetch (CJS compatible)
const fetch = require('cross-fetch');
if (!globalThis.fetch) {
  globalThis.fetch = fetch;
}
