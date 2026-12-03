// Build the release approval input for a pilot with only the built-in
// deterministic numeric and choice/numeric bank adapters installed.
import assert from 'node:assert/strict';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

const root = new URL('../', import.meta.url);
const read = async path => JSON.parse(await readFile(new URL(path, root), 'utf8'));

export async function pilotQuestionRegistry() {
  const base = await read('runtime/recovery-registry.json');
  const supported = new Set(['bounded-numeric-v1', 'authored-bank-v1']);
  const profiles = base.profiles.filter(profile => supported.has(profile.adapterId));
  const transfer = profiles.find(profile => profile.canonicalAssessmentId === 'fnd-a01-01-transfer');
  const original = transfer.bank[0];
  for (const item of await read('content/foundations-transfer-retries.json')) {
    const assessment = { ...original.assessment, ...item };
    assert(assessment.options.some(option => option.id === assessment.grading.correctOptionId));
    transfer.bank.push({ id: 'bank-' + assessment.id, sourceRefs: original.sourceRefs, assessment });
  }
  const used = new Set(profiles.map(profile => profile.verifierId));
  return { ...base, profiles, verifiers: base.verifiers.filter(verifier => used.has(verifier.id)) };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  await mkdir(new URL('dist/', root), { recursive: true });
  await writeFile(new URL('dist/pilot-question-registry.json', root), JSON.stringify(await pilotQuestionRegistry(), null, 2) + '\n');
}
