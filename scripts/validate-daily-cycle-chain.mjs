import { execFileSync } from 'node:child_process';
import { validateDailyCyclePreservation } from './validate-daily-cycle-preservation.mjs';
import reader from '../lib/read-git-blob.cjs';

// Reviewed, live-verified main before these guards. Changing the anchor is a
// separately reviewed migration, never a fallback to HEAD or an absent ref.
const acceptedBaseline = 'aa43cf2782628289bd927c480799ba15b45af4be';
const statePath = 'automation/daily-cycle-state.json';
const sha = value => typeof value === 'string' && /^[a-f0-9]{40}$/.test(value) && !/^0+$/.test(value);
function fail(message) { console.error(`daily-cycle chain validation failed: ${message}`); process.exit(1); }
const git = (...args) => execFileSync('git', args, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim();
const ancestor = (base, head) => { try { git('merge-base', '--is-ancestor', base, head); return true; } catch { return false; } };
const eventName = process.env.GITHUB_EVENT_NAME;
if (!['push', 'schedule', 'workflow_dispatch', 'pull_request'].includes(eventName)) fail('unsupported or missing event');
let head;
if (eventName === 'pull_request') {
  if (!sha(process.argv[2])) fail('explicit canonical review revision required');
  head = process.argv[2];
} else {
  if (process.argv[2]) fail('explicit canonical revision is only supported for pull_request review');
  try { head = git('rev-parse', 'HEAD'); } catch { fail('checked-out revision unavailable'); }
}
if (!sha(head) || !ancestor(acceptedBaseline, head)) fail('reviewed baseline is unavailable or is not an ancestor');
const before = process.env.CUAI_PUSH_BEFORE;
if (eventName === 'push' && (!sha(before) || !ancestor(acceptedBaseline, before) || !ancestor(before, head))) fail('valid pre-push main boundary unavailable');
// Adjacent edges share a state blob. Reuse only immutable exact-revision reads
// in this invocation and keep the existing size-aware reader.
const recent = new Map();
function readState(refPath) {
  if (!recent.has(refPath)) {
    if (recent.size === 3) recent.delete(recent.keys().next().value);
    recent.set(refPath, reader.readGitBlob(refPath));
  }
  return recent.get(refPath);
}
const check = (base, candidate) => {
  try { validateDailyCyclePreservation(statePath, base, candidate, readState); }
  catch (error) { fail(`${base} -> ${candidate}: ${error.message}`); }
};
// Checking every first-parent state revision from the accepted baseline prevents
// an unrelated later push/manual/scheduled run from laundering earlier loss.
let changes;
try { changes = git('rev-list', '--first-parent', '--reverse', `${acceptedBaseline}..${head}`, '--', statePath).split('\n').filter(Boolean); }
catch { fail('state transition history unavailable'); }
let previous = acceptedBaseline;
for (const revision of changes) { check(previous, revision); previous = revision; }
check(previous, head);
if (eventName === 'push') check(before, head);
console.log(`daily-cycle chain passed: ${changes.length} state transitions since reviewed baseline; event=${eventName}`);

