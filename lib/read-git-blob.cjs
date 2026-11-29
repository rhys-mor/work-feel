'use strict';
const { execFileSync } = require('node:child_process');

// Resolve to an immutable blob before using its exact byte size as the
// stdout allowance. Bulk history must not depend on the default 1 MiB cap.
// Keep byte-for-byte reads and fail closed on Git errors or partial data.
function readGitBlob(refPath, { cwd } = {}) {
  const opts = { cwd, stdio: ['ignore', 'pipe', 'pipe'] };
  const blob = execFileSync('git', ['rev-parse', '--verify', '--end-of-options', refPath], { ...opts, encoding: 'utf8' }).trim();
  if (!/^[0-9a-f]{40}$/.test(blob)) throw Error('git-blob-id-invalid');
  const type = execFileSync('git', ['cat-file', '-t', blob], { ...opts, encoding: 'utf8' }).trim();
  if (type !== 'blob') throw Error('git-object-is-not-blob');
  const rawSize = execFileSync('git', ['cat-file', '-s', blob], { ...opts, encoding: 'utf8' }).trim();
  const size = Number(rawSize);
  if (!/^\d+$/.test(rawSize) || !Number.isSafeInteger(size + 1)) throw Error('git-blob-size-invalid');
  const bytes = execFileSync('git', ['cat-file', 'blob', blob], { ...opts, maxBuffer: Math.max(1024 * 1024, size + 1) });
  if (bytes.length !== size) throw Error('git-blob-length-mismatch');
  return bytes;
}
module.exports = { readGitBlob };
