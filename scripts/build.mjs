/**
 * Build dsh-yorha-ui (pure node — no external bundler).
 *
 * The browser half (`exports["./client"]`) MUST be a single self-registering
 * file that calls `window.__ModuleLoader__.load({ id, factory })`. Only the
 * host's shared React module may be loaded through the factory. The DSH
 * Web client loader runs these as classic scripts inside shared combo
 * bundles. The client source and its visual helpers are compiled to CommonJS
 * (`tsconfig.client.json`), then combined and wrapped with the same
 * preamble/footer the reference plugin `dsh-mermaid` and the built-in client
 * modules use.
 *
 * The host half (`exports["."]`) is emitted as plain ESM for the node loader.
 */
import { spawnSync } from 'node:child_process';
import { rm, mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const tsc = join(root, 'node_modules', 'typescript', 'bin', 'tsc');
const { name: NAME } = JSON.parse(await readFile(join(root, 'package.json'), 'utf8'));

if (typeof NAME !== 'string' || NAME.length === 0) {
  throw new Error('package.json must declare a non-empty package name');
}

function runTsc(config) {
  const result = spawnSync(process.execPath, [tsc, '-p', config], { cwd: root, stdio: 'inherit' });
  if (result.status !== 0) {
    console.error(`tsc -p ${config} failed (${result.status})`);
    process.exit(result.status ?? 1);
  }
}

await rm('dist', { recursive: true, force: true });
await rm('.build', { recursive: true, force: true });

// Host half: ESM plugin module for the node loader.
runTsc('tsconfig.esm.json');

// Browser half: CommonJS, then wrap for the DSH client module loader.
runTsc('tsconfig.client.json');

await mkdir('dist', { recursive: true });
// Shared asset bindings are initialized before the renderers that import them.
const clientModules = new Map([
  ['pixel-sprites', 'pixelSpritesModule'],
  ['startup', 'startupModule'],
  ['workspace-decoration', 'workspaceDecorationModule'],
  ['home-scan', 'homeScanModule'],
]);

function inlineClientImports(code) {
  return code.replace(/require\("\.\/([\w-]+)\.js"\)/g,
    (statement, file) => clientModules.get(file) ?? statement);
}

const embedded = [];
for (const [file, binding] of clientModules) {
  const code = await readFile(join(root, '.build', 'client', file + '.js'), 'utf8');
  embedded.push(`const ${binding}=(exports=>{\n${inlineClientImports(code)}\nreturn exports;})({});\n`);
}
const clientCode = await readFile(join(root, '.build', 'client', 'client.js'), 'utf8');
const combined = embedded.join('') + inlineClientImports(clientCode);
const code = combined.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/[^\n]*/g, '');
const ownCode = code.replace(/\brequire\((['"])react\1\)/g, '');
if (/\bimport\b|\brequire\s*\(/.test(ownCode)) {
  throw new Error('client bundle may only load the host React runtime');
}
const banner = `window.__ModuleLoader__.load({id:"${NAME}",factory:(require)=>{var module={exports:{}};var exports=module.exports;`;
const footer = 'return module.exports;}});';
await writeFile(join(root, 'dist', 'client.js'), banner + combined + footer, 'utf8');
await rm(join(root, '.build'), { recursive: true, force: true });

const client = await readFile(join(root, 'dist', 'client.js'), 'utf8');
if (!client.startsWith(`window.__ModuleLoader__.load({id:"${NAME}",`)) {
  throw new Error('dist/client.js does not register the expected ModuleLoader id');
}

console.log('built dist/index.js (host ESM) + dist/client.js (wrapped browser bundle)');
