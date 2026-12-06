/**
 * ESLint setup for English4Kids.
 *
 * The app is a set of classic <script> files that share one global scope: a
 * top-level `function` or `const` in one file (app.js, the *-data.js files)
 * is used by name in the others. Those names are collected here from the
 * files themselves, so `no-undef` catches a misspelled or missing name (like
 * the TALK_MISSIONS bug) without a hand-kept list going stale.
 */
import fs from 'node:fs';
import js from '@eslint/js';
import globals from 'globals';

// Classic scripts, in the order index.html loads them.
const html = fs.readFileSync(new URL('./index.html', import.meta.url), 'utf8');
const appScripts = [...html.matchAll(/<script src="([\w.-]+\.js)"><\/script>/g)].map(m => m[1]);

// Names declared at the top level of each classic script (column 0).
const TOP_LEVEL = /^(?:async\s+)?(?:function\s*\*?\s*([A-Za-z_$][\w$]*)|(?:const|let|var)\s+([A-Za-z_$][\w$]*))/gm;
const declaredBy = Object.fromEntries(appScripts.map(file => {
  const src = fs.readFileSync(new URL(`./${ file }`, import.meta.url), 'utf8');
  return [file, [...src.matchAll(TOP_LEVEL)].map(m => m[1] || m[2])];
}));

// Functions the modules publish as window.foo = ... and other modules call as foo().
const windowExports = new Set();
for (const file of appScripts) {
  const src = fs.readFileSync(new URL(`./${ file }`, import.meta.url), 'utf8');
  for (const m of src.matchAll(/\bwindow\.([A-Za-z_$][\w$]*)\s*=(?!=)/g)) windowExports.add(m[1]);
}

function sharedGlobalsFor(file) {
  const own = new Set(declaredBy[file] || []);
  const shared = {};
  for (const [other, names] of Object.entries(declaredBy)) {
    if (other === file) continue;
    for (const name of names) if (!own.has(name)) shared[name] = 'readonly';
  }
  for (const name of windowExports) if (!own.has(name)) shared[name] = 'readonly';
  return shared;
}

const correctness = {
  // Keep the checks that find real bugs as errors...
  'no-undef': ['error', { typeof: true }],
  'no-redeclare': 'error',
  'no-dupe-keys': 'error',
  'no-unreachable': 'error',
  // ...and report the rest without failing the build.
  'no-unused-vars': ['warn', { vars: 'local', args: 'none', caughtErrors: 'none' }],
  'no-empty': ['warn', { allowEmptyCatch: true }],
  'no-useless-escape': 'warn',
  'no-misleading-character-class': 'warn',
  'no-prototype-builtins': 'warn',
  'no-cond-assign': 'warn',
  'no-case-declarations': 'warn',
  'no-control-regex': 'warn',
  'no-useless-assignment': 'warn',
  'preserve-caught-error': 'off'
};

export default [
  { ignores: ['node_modules/', 'third_party/', 'test-results/'] },
  js.configs.recommended,
  ...appScripts.map(file => ({
    files: [file],
    languageOptions: {
      ecmaVersion: 2023,
      sourceType: 'script',
      globals: { ...globals.browser, ...sharedGlobalsFor(file) }
    },
    rules: correctness
  })),
  {
    files: ['sw.js'],
    languageOptions: { ecmaVersion: 2023, sourceType: 'script', globals: globals.serviceworker },
    rules: correctness
  },
  {
    files: ['kokoro-worker.js'],
    languageOptions: { ecmaVersion: 2023, sourceType: 'module', globals: globals.worker },
    rules: correctness
  },
  {
    files: ['eslint.config.js', 'tests/**/*.mjs'],
    languageOptions: { ecmaVersion: 2023, sourceType: 'module', globals: globals.node },
    rules: correctness
  },
  {
    // Code passed to page.evaluate() runs in the browser.
    files: ['tests/**/*.mjs'],
    languageOptions: { globals: { ...globals.browser, state: 'readonly', saveProgress: 'readonly' } }
  }
];
