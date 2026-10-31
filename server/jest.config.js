module.exports = {
  testEnvironment: 'node',
  testMatch: ['**/tests/**/*.test.js'],
  // Use the __mocks__ directory for sanitize-html instead of babel transforms
  moduleNameMapper: {
    '^sanitize-html$': '<rootDir>/__mocks__/sanitize-html.js',
  },
  testTimeout: 60000,
};
