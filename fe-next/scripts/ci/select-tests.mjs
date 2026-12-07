#!/usr/bin/env node
// Picks the test files a diff can affect, without vitest's ~100 s transform-everything graph walk.
// Must stay a superset of `vitest --changed <base>`: any doubt selects more, never less.
//
//   node scripts/ci/select-tests.mjs <baseRef> <frontend|backend>
// prints {"all":bool,"reason":string,"files":[paths relative to fe-next]}. "all" means run the whole suite.
import { execFileSync } from 'node:child_process';
import { readFileSync, mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const CODE = /\.(ts|tsx|js|jsx|mjs|cjs)$/;
const EXTS = ['.ts', '.tsx', '.js', '.jsx', '.mjs', '.cjs', '.json'];

const SUITES = {
  frontend: 'vitest.config.ts',
  backend: 'backend/vitest.config.ts',
};

const RUN_ALL = [
  /(^|\/)package(-lock)?\.json$/,
  /(^|\/)vite(st)?\.(config|setup)\.[cm]?[jt]s$/,
  /(^|\/)tsconfig[^/]*\.json$/,
  /(^|\/)__mocks__\//,
  /^scripts\/ci\/select-tests\.mjs$/,
  /^test\//,
];

const SPECIFIERS = [
  /\bfrom\s*['"]([^'"\n]+)['"]/g,
  /\bimport\s*['"]([^'"\n]+)['"]/g,
  // Not `typeof import('x')` or `import('x').Type`: type positions are erased and never load the module.
  /(?<!typeof\s+)\bimport\s*\(\s*['"`]([^'"`$\n]+)['"`]\s*\)(?!\s*\.\s*(?!then\b|catch\b|finally\b)[A-Za-z_$])/g,
  /\brequire\s*\(\s*['"]([^'"\n]+)['"]\s*\)/g,
  /\bvi\.(?:mock|doMock|unmock|doUnmock|importActual|importMock)\s*(?:<[^>]*>)?\s*\(\s*['"]([^'"\n]+)['"]/g,
];

export function parseAliases(configSource, configDir) {
  const out = [];
  const re = /['"]([^'"]+)['"]\s*:\s*path\.resolve\(\s*__dirname\s*,\s*['"]([^'"]+)['"]\s*\)/g;
  for (const [, key, target] of configSource.matchAll(re)) {
    out.push([key, path.posix.normalize(path.posix.join(configDir, target)).replace(/\/$/, '') || '.']);
  }
  // Longest key first, as vite tries the more specific alias before '@'.
  return out.sort((a, b) => b[0].length - a[0].length);
}

// `import type`, `export type` and `import { type A, type B }` are erased before vitest loads the file.
const TYPE_ONLY = [
  /\b(?:import|export)\s+type\s+(?:\{[^}]*\}|\*\s+as\s+[\w$]+|\*|[\w$]+)\s*from\s*['"][^'"\n]+['"]/g,
  /\bimport\s*\{(?:\s*type\s+[\w$]+(?:\s+as\s+[\w$]+)?\s*,?)+\s*\}\s*from\s*['"][^'"\n]+['"]/g,
];

export function extractSpecifiers(source) {
  const code = TYPE_ONLY.reduce((src, re) => src.replace(re, ''), source);
  const found = new Set();
  for (const re of SPECIFIERS) for (const m of code.matchAll(re)) found.add(m[1]);
  return found;
}

function toPath(spec, fromFile, aliases) {
  const bare = spec.split('?')[0];
  if (bare.startsWith('.')) return path.posix.normalize(path.posix.join(path.posix.dirname(fromFile), bare));
  for (const [key, dir] of aliases) {
    if (bare === key) return dir;
    if (bare.startsWith(`${key}/`)) return path.posix.normalize(path.posix.join(dir, bare.slice(key.length + 1)));
  }
  return null;
}

export function resolveSpecifier(spec, fromFile, aliases, files) {
  const raw = toPath(spec, fromFile, aliases);
  if (raw === null) return null;
  const target = raw.replace(/\/+$/, '');
  const stem = target.replace(/\.(m?js|jsx)$/, '');
  const candidates = [target, ...EXTS.map((e) => target + e), ...EXTS.map((e) => `${target}/index${e}`)];
  if (stem !== target) candidates.push(...['.ts', '.tsx'].map((e) => stem + e));
  return candidates.find((c) => files.has(c)) ?? null;
}

// `import(`../translations/${lang}.js`)` is a glob to vite: every file the pattern can name.
export function resolveTemplateImports(source, fromFile, aliases, files) {
  const out = [];
  for (const [, tpl] of source.matchAll(/\bimport\s*\(\s*`([^`]*\$\{[^`]*)`\s*\)/g)) {
    const target = toPath(tpl.replace(/\$\{[^}]*\}/g, '*'), fromFile, aliases);
    if (target === null) continue;
    const escaped = target.replace(/[.+?^${}()|[\]\\]/g, '\\$&').replace(/\*/g, '[^/]*');
    const re = new RegExp(`^${escaped}(\\.[a-z]+)?$`);
    for (const f of files) if (re.test(f)) out.push(f);
  }
  return out;
}

export function selectTests({ changed, tests, files, aliases, read }) {
  if (changed.length === 0) return { all: false, reason: 'no changed files', files: [] };
  for (const c of changed) {
    if (RUN_ALL.some((re) => re.test(c.path))) return { all: true, reason: `run-all trigger ${c.path}`, files: [] };
  }
  // A deleted file still resolves, so a test left importing it is selected (and fails) on the PR.
  const deleted = new Set(changed.filter((c) => c.status === 'D').map((c) => c.path));
  const resolvable = deleted.size ? new Set([...files, ...deleted]) : files;

  const deps = new Map();
  const globbers = new Set();
  const depsOf = (file) => {
    if (!deps.has(file)) {
      const out = [];
      if (CODE.test(file) && !deleted.has(file)) {
        const src = read(file);
        if (src.includes('import.meta.glob')) globbers.add(file);
        for (const spec of extractSpecifiers(src)) {
          const hit = resolveSpecifier(spec, file, aliases, resolvable);
          if (hit) out.push(hit);
        }
        out.push(...resolveTemplateImports(src, file, aliases, resolvable));
      }
      deps.set(file, out);
    }
    return deps.get(file);
  };
  const importers = new Map();
  const seen = new Set();
  const visit = (start) => {
    const stack = [start];
    while (stack.length) {
      const f = stack.pop();
      if (seen.has(f)) continue;
      seen.add(f);
      for (const d of depsOf(f)) {
        if (!importers.has(d)) importers.set(d, new Set());
        importers.get(d).add(f);
        stack.push(d);
      }
    }
  };

  // Like vitest --changed, a setup file's own imports do not select every test; editing the setup file does.
  const changedSet = new Set(changed.map((c) => c.path));
  for (const t of tests) visit(t);

  // import.meta.glob targets aren't resolved, so a glob importer counts as importing everything.
  const affected = new Set();
  const stack = [...changedSet, ...globbers];
  while (stack.length) {
    const f = stack.pop();
    if (affected.has(f)) continue;
    affected.add(f);
    stack.push(...(importers.get(f) ?? []));
  }
  const selected = tests.filter((t) => affected.has(t));
  return { all: false, reason: `${selected.length} of ${tests.length} tests reach the diff`, files: selected };
}

function git(args) {
  return execFileSync('git', args, { cwd: ROOT, encoding: 'utf8', maxBuffer: 64 << 20 });
}

function listTests(config) {
  const out = path.join(mkdtempSync(path.join(tmpdir(), 'select-tests-')), 'list.json');
  execFileSync('npx', ['vitest', 'list', '--config', config, '--filesOnly', `--json=${out}`], {
    cwd: ROOT, stdio: ['ignore', 'ignore', 'inherit'],
  });
  const entries = JSON.parse(readFileSync(out, 'utf8'));
  if (!entries.length) throw new Error(`vitest list found no tests for ${config}`);
  return [...new Set(entries.map((e) => path.relative(ROOT, e.file).split(path.sep).join('/')))];
}

function main() {
  const [base, suiteName] = process.argv.slice(2);
  const config = SUITES[suiteName];
  if (!base || !config) throw new Error('usage: select-tests.mjs <baseRef> <frontend|backend>');

  // `git diff <base>` (no HEAD) also counts uncommitted edits, like vitest --changed does locally.
  const changed = git(['diff', '--name-status', '--no-renames', '--relative', base])
    .split('\n').filter(Boolean)
    .map((line) => { const [status, p] = line.split('\t'); return { status: status[0], path: p }; });
  const files = new Set(git(['ls-files', '--cached', '--others', '--exclude-standard']).split('\n').filter(Boolean));
  const aliases = parseAliases(readFileSync(path.join(ROOT, config), 'utf8'), path.posix.dirname(config));
  if (!aliases.some(([k]) => k === '@')) throw new Error(`no '@' alias parsed from ${config}`);

  const result = selectTests({
    changed,
    tests: listTests(config),
    files,
    aliases,
    read: (f) => readFileSync(path.join(ROOT, f), 'utf8'),
  });
  process.stdout.write(`${JSON.stringify(result)}\n`);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main();
