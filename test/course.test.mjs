import assert from 'node:assert/strict';
import test from 'node:test';
import { readFile } from 'node:fs/promises';
import { compileCourse, verifyCompiledCourse } from '@course-core/sdk/compiler';
import { publicationIssues, validateCourse } from '@course-core/sdk';
import { assembleCourse } from '../scripts/assemble.mjs';

const course = await assembleCourse();

test('crash course validates, publishes and compiles', () => {
  const valid = validateCourse(course);
  assert.equal(valid.valid, true, JSON.stringify(valid.issues ?? [], null, 2));
  assert.deepEqual(publicationIssues(course), []);
  const compiled = compileCourse(course);
  assert.equal(verifyCompiledCourse(compiled), true);
  assert.equal(course.chapters.length, 5);
  assert.equal(course.chapters.flatMap((chapter) => chapter.episodes).length, 12);
  assert.equal(course.visuals.length, 12);
  for (const episode of course.chapters.flatMap((chapter) => chapter.episodes)) {
    assert.equal(episode.blocks.filter((block) => block.type === 'visual').length, 1);
  }
});

test('learner projection omits prompts and keys', () => {
  const compiled = compileCourse(course);
  for (const item of compiled.learner.assessments) {
    assert.deepEqual(Object.keys(item).sort(), ['id', 'objectiveIds', 'type']);
  }
});

test('every gate has a produced-answer family and two families', () => {
  const byId = new Map(course.assessments.map((item) => [item.id, item]));
  for (const gate of course.gates) {
    const items = gate.assessmentIds.map((id) => byId.get(id));
    assert.equal(new Set(items.map((item) => item.familyId)).size, 2);
    assert.ok(items.some((item) => item.type !== 'choice'));
    assert.equal(gate.requireAllObjectives, true);
  }
});

test('old 56-episode fragments are gone', async () => {
  await assert.rejects(readFile(new URL('../content/foundations.json', import.meta.url)));
});
