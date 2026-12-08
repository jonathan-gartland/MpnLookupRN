// Mutation testing: Stryker changes the app code in small ways ("mutants") and
// reruns Jest. A mutant that no test notices ("survived") points at a gap in the tests.
// Run with `pnpm test:mutation`; the HTML report lands in reports/mutation/.
/** @type {import('@stryker-mutator/api/core').PartialStrykerOptions} */
export default {
  packageManager: 'pnpm',
  testRunner: 'jest',
  jest: {
    projectType: 'custom',
    configFile: 'jest.config.js',
    enableFindRelatedTests: true,
  },
  mutate: [
    'src/util/**/*.ts',
    'src/components/**/*.tsx',
  ],
  // Don't copy generated native projects into the sandbox (Pods hold files copyfile can't handle)
  ignorePatterns: ['/ios', '/android'],
  plugins: ['@stryker-mutator/jest-runner', './scripts/stryker-ignore-styles.mjs'],
  ignorers: ['styles'],
  // Only strip type checks from TS: Stryker's Babel 8 can't load babel-preset-expo for .js files
  disableTypeChecks: '{src,__tests__}/**/*.{ts,tsx}',
  coverageAnalysis: 'perTest',
  reporters: ['html', 'json', 'clear-text', 'progress'],
  htmlReporter: { fileName: 'reports/mutation/mutation.html' },
  jsonReporter: { fileName: 'reports/mutation/mutation.json' },
  tempDirName: '.stryker-tmp',
  // Report-only for now: record a baseline before failing builds on a score.
  thresholds: { high: 80, low: 60, break: null },
};
