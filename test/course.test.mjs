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
  assert.equal(course.version, '0.2.1');
  assert.equal(course.chapters.length, 5);
  assert.equal(course.chapters.flatMap((chapter) => chapter.episodes).length, 12);
  assert.equal(course.visuals.length, 24);
});

test('each lesson is short reading, then a visual, then the check', () => {
  for (const episode of course.chapters.flatMap((chapter) => chapter.episodes)) {
    const readable = episode.blocks.filter((block) => block.type === 'text' || block.type === 'visual');
    assert.equal(readable.filter((block) => block.type === 'visual').length, 2, episode.id);
    assert.equal(readable.at(-1).type, 'visual', episode.id);
    const firstCheck = episode.blocks.findIndex((block) => block.type === 'assessment');
    assert.equal(episode.blocks[firstCheck - 1].type, 'visual', episode.id);
    for (const block of episode.blocks.filter((item) => item.type === 'text')) {
      const words = block.markdown.trim().split(/\s+/);
      assert.ok(words.length <= 90, `${episode.id} ${block.id} has ${words.length} words`);
      for (const paragraph of block.markdown.split(/\n\n+/)) {
        assert.ok(paragraph.trim().split(/\s+/).length <= 40, `${block.id} has a long paragraph`);
      }
    }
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

test('three Python labs remain', () => {
  const labs = course.assessments.filter((item) => item.type === 'code');
  assert.equal(labs.length, 9);
  assert.deepEqual([...new Set(labs.map((item) => item.grading.fixtureRef.split('-')[0]))].sort(), ['decoder', 'recover', 'train']);
});

test('old 56-episode fragments are gone', async () => {
  await assert.rejects(readFile(new URL('../content/foundations.json', import.meta.url)));
});
