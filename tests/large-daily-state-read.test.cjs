'use strict';
const test = require('node:test'), assert = require('node:assert/strict');
const fs = require('node:fs'), os = require('node:os'), path = require('node:path');
const { execFileSync, spawnSync } = require('node:child_process');
const root = path.resolve(__dirname, '..'), statePath = 'automation/daily-cycle-state.json';
const preservation = path.join(root, 'scripts/validate-daily-cycle-preservation.mjs');

test('exact Git history blobs over 1 MiB still validate without allowing history changes', t => {
  const cwd = fs.mkdtempSync(path.join(os.tmpdir(), 'cuai-oversized-state-'));
  t.after(() => fs.rmSync(cwd, { recursive: true, force: true }));
  const git = (...args) => execFileSync('git', args, { cwd, encoding: 'utf8' }).trim();
  git('init', '-q');
  git('config', 'user.name', 'Private test');
  git('config', 'user.email', 'private@example.invalid');
  git('config', 'commit.gpgsign', 'false');
  git('config', 'core.hooksPath', path.join(cwd,'no-hooks'));
  fs.mkdirSync(path.join(cwd, 'automation'));
  const original = JSON.parse(fs.readFileSync(path.join(root, statePath)));
  assert.ok(original.history.length);
  const save = (value, n) => {
    const bytes = Buffer.from(JSON.stringify(value) + ' '.repeat(1024*1024+n));
    fs.writeFileSync(path.join(cwd,statePath), bytes);
    git('add', statePath); git('commit', '-qm', 'private state fixture');
    const sha = git('rev-parse', 'HEAD');
    assert.equal(Number(git('cat-file','-s',`${sha}:${statePath}`)), bytes.length);
    assert.ok(bytes.length > 1024*1024);
    return sha;
  };
  const base = save(original, 0), good = save(original, 1);
  const check = (a,b) => spawnSync(process.execPath, [preservation,statePath,a,b], {cwd,encoding:'utf8'});
  const accepted = check(base,good);
  assert.equal(accepted.status, 0, accepted.stderr);
  assert.match(accepted.stdout, /base history entries are unchanged/);
  original.history[0].fixtureUnauthorizedChange = true;
  const bad = save(original, 2), rejected=check(good,bad);
  assert.equal(rejected.status, 1);
  assert.match(rejected.stderr, /candidate mutated existing history entry/);
});
