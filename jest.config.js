const esmOnlyPackages = ['magic-string']
const esmOnlyPattern = esmOnlyPackages.join('|')

module.exports = {
  setupFiles: ['<rootDir>/jest.module-hooks.setup.js'],
  testMatch: ['<rootDir>/__tests__/**/*.test.[jt]s?(x)'],
  moduleNameMapper: {
    '^@/(.*)$': '<rootDir>/src/$1'
  },
  transform: {
    '^.+\\.(ts|tsx)$': [
      '@swc/jest',
      {
        jsc: {
          parser: { syntax: 'typescript', tsx: true },
          transform: { react: { runtime: 'automatic' } }
        },
        module: { type: 'commonjs' }
      }
    ],
    [`/node_modules/(${esmOnlyPattern})/.+\\.m?js$`]: [
      '@swc/jest',
      { module: { type: 'commonjs' } }
    ]
  },
  transformIgnorePatterns: [
    `^(?!.*/node_modules/(${esmOnlyPattern})/).*/node_modules/`
  ]
}
