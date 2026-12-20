import { execSync } from 'node:child_process';
import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import zlib from 'node:zlib';
import { build } from 'vite';

/* Bundle size benchmark: bundles the README "Examples" code (a todo list custom
 * element) like a real production application would (vite, production mode, esbuild
 * minification, tree-shaking), then reports the raw, gzip and brotli sizes.
 *
 * Reproducible by design:
 * - the library is rebuilt from the sources (`yarn fb:build`) before bundling, unless
 *   `SKIP_LIB_BUILD=1`,
 * - the bundling settings are fixed below (no config file is read),
 * - the example resolves `@pico-html/core` from the built `dist` (the published
 *   artifact) and `@xstd/signal` from `node_modules`.
 *
 * Usage: yarn fb:bench:bundle-size [--json]
 */

const benchmarksDirectory = path.dirname(fileURLToPath(import.meta.url));
const repositoryRoot = path.resolve(benchmarksDirectory, '..');
const outputDirectory = path.join(benchmarksDirectory, '.out');
const distEntry = path.join(repositoryRoot, 'dist', 'src', 'index.js');

/** @typedef {{ name: string, entry: string, treeshake: boolean, countModules?: boolean }} BundleVariant */

/** @type {readonly BundleVariant[]} */
const VARIANTS = [
  {
    name: 'todo-list (README example)',
    entry: 'todo-list-example.ts',
    treeshake: true,
    countModules: true,
  },
  { name: 'signal only (floor)', entry: 'signal-example.ts', treeshake: true },
];

/** Number of published library modules, used to report the tree-shaking effectiveness. */
const distModuleCount = collectJavaScriptFiles(path.join(repositoryRoot, 'dist', 'src')).length;

const jsonMode = process.argv.includes('--json');

if (process.env.SKIP_LIB_BUILD !== '1') {
  execSync('yarn fb:build', { cwd: repositoryRoot, stdio: jsonMode ? 'pipe' : 'inherit' });
}

/** @type {{ version: string }} */
const vitePackage = JSON.parse(
  readFileSync(path.join(repositoryRoot, 'node_modules', 'vite', 'package.json'), 'utf8'),
);

/**
 * @typedef {object} BundleVariantResult
 * @property {string} name
 * @property {number} rawBytes
 * @property {number} gzipBytes
 * @property {number} brotliBytes
 */

/**
 * @param {string} directory
 * @returns {readonly string[]}
 */
function collectJavaScriptFiles(directory) {
  const files = [];

  for (const entry of readdirSync(directory, { withFileTypes: true })) {
    const entryPath = path.join(directory, entry.name);

    if (entry.isDirectory()) {
      files.push(...collectJavaScriptFiles(entryPath));
    } else if (entry.name.endsWith('.js')) {
      files.push(entryPath);
    }
  }

  return files;
}

/**
 * @param {BundleVariant} variant
 * @returns {Promise<BundleVariantResult>}
 */
async function bundleVariant(variant) {
  const variantOutputDirectory = path.join(
    outputDirectory,
    variant.name.replace(/[^a-z0-9]+/gi, '-').toLowerCase(),
  );

  await build({
    configFile: false,
    root: benchmarksDirectory,
    mode: 'production',
    logLevel: 'error',
    resolve: {
      alias: [{ find: /^@pico-html\/core$/, replacement: distEntry }],
    },
    build: {
      outDir: variantOutputDirectory,
      emptyOutDir: true,
      sourcemap: variant.countModules === true,
      minify: 'oxc',
      target: 'baseline-widely-available',
      rollupOptions: {
        input: path.join(benchmarksDirectory, variant.entry),
        treeshake: variant.treeshake,
        output: {
          entryFileNames: 'bundle.js',
          chunkFileNames: 'chunks/[name].js',
          assetFileNames: 'assets/[name]',
        },
      },
    },
  });

  let rawBytes = 0;
  let gzipBytes = 0;
  let brotliBytes = 0;

  for (const file of collectJavaScriptFiles(variantOutputDirectory)) {
    const content = readFileSync(file);

    rawBytes += content.length;
    gzipBytes += zlib.gzipSync(content, { level: 9 }).length;
    brotliBytes += zlib.brotliCompressSync(content, {
      params: { [zlib.constants.BROTLI_PARAM_QUALITY]: 11 },
    }).length;
  }

  if (rawBytes === 0) {
    throw new Error(`The bundle of "${variant.name}" is empty.`);
  }

  let includedModuleCount;
  if (variant.countModules === true) {
    const map = JSON.parse(
      readFileSync(path.join(variantOutputDirectory, 'bundle.js.map'), 'utf8'),
    );
    includedModuleCount = new Set(
      /** @type {readonly string[]} */ (map.sources).filter((source) =>
        source.replaceAll('\\', '/').includes('/dist/src/'),
      ),
    ).size;
  }

  return { name: variant.name, rawBytes, gzipBytes, brotliBytes, includedModuleCount };
}

/**
 * @param {number} bytes
 * @returns {string}
 */
function formatBytes(bytes) {
  return `${(bytes / 1000).toFixed(2)} kB`;
}

/** @type {BundleVariantResult[]} */
const results = [];

for (const variant of VARIANTS) {
  results.push(await bundleVariant(variant));
}

if (process.argv.includes('--json')) {
  console.log(
    JSON.stringify(
      {
        node: process.version,
        vite: vitePackage.version,
        variants: results,
      },
      null,
      2,
    ),
  );
} else {
  console.log(
    `node ${process.version} | vite ${vitePackage.version} | oxc minify | target baseline-widely-available`,
  );
  console.log('');
  console.log(
    ['variant'.padEnd(30), 'raw'.padStart(10), 'gzip'.padStart(10), 'brotli'.padStart(10)].join(
      '  ',
    ),
  );

  for (const result of results) {
    const moduleNote =
      result.includedModuleCount === undefined
        ? ''
        : `  (${result.includedModuleCount}/${distModuleCount} lib modules included)`;

    console.log(
      [
        result.name.padEnd(30),
        formatBytes(result.rawBytes).padStart(10),
        formatBytes(result.gzipBytes).padStart(10),
        formatBytes(result.brotliBytes).padStart(10),
      ].join('  ') + moduleNote,
    );
  }
}
