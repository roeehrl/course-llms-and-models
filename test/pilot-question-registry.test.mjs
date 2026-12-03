import assert from 'node:assert/strict';
import test from 'node:test';
import { readFile } from 'node:fs/promises';
import { instantiateNumericalRecipe } from '@course-core/sdk';
import { pilotQuestionRegistry } from '../scripts/pilot-question-registry.mjs';

test('deterministic pilot registry covers each lesson and repeat Foundation checks', async () => {
  const registry = await pilotQuestionRegistry();
  assert.deepEqual(await pilotQuestionRegistry(), registry);
  const { adaptation } = JSON.parse(await readFile(new URL('../content/recovery-runtime.json', import.meta.url)));
  const canonical = registry.profiles.map(profile => profile.canonicalAssessmentId);
  assert.equal(new Set(canonical).size, 112);
  for (const target of adaptation.targets) {
    assert.equal(registry.profiles.filter(profile => profile.episodeId === target.episodeId).length, 2);
  }
  const first = registry.profiles.filter(profile => profile.episodeId === 'fnd-e01-01');
  const bank = first.find(profile => profile.bank).bank;
  assert.equal(new Set(bank.map(item => item.id)).size, 6);
  assert.equal(new Set(bank.map(item => item.assessment.prompt)).size, 6);
  for (const { assessment } of bank) {
    assert.equal(assessment.familyId, 'fnd-family-artifact-boundary');
    assert.deepEqual(assessment.objectiveIds, ['fnd-o01-01']);
    assert.equal(assessment.options.filter(option => option.id === assessment.grading.correctOptionId).length, 1);
  }
  const recipe = adaptation.numericalRecipes.find(recipe => recipe.id === first.find(profile => profile.templateId).templateId);
  const prompts = new Set();
  for (let x = 2; x <= 6; x++) {
    const check = await instantiateNumericalRecipe(recipe, { x, dw: 1, db: 2 });
    assert.equal(check.value, -x - 2);
    prompts.add(check.prompt);
  }
  assert.equal(prompts.size, 5);
});
