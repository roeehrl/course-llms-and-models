import { createHash } from 'node:crypto';
import { readFile, readdir, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { SVG_EXTENSION, VISUALS, VISUAL_BY_EPISODE } from './visuals.mjs';

const root = new URL('../', import.meta.url);
const readJson = async (rel) => JSON.parse(await readFile(new URL(rel, root), 'utf8'));
const readText = async (rel) => readFile(new URL(rel, root), 'utf8');

export const COURSE_ID = 'llms-and-models';
export const COURSE_VERSION = '0.2.0';

const PATH = [
  { chapterId: 'compute', chapterTitle: 'Compute the model', episodeId: 'parameterized-model', title: 'A model is a parameterized program', lesson: 'parameterized-model', sources: ['goodfellow-2016'], families: ['pm-compute', 'pm-state'] },
  { chapterId: 'compute', chapterTitle: 'Compute the model', episodeId: 'tensors', title: 'Tensors are shaped buffers', lesson: 'tensors', sources: ['goodfellow-2016', 'micikevicius-2018'], families: ['tn-count', 'tn-layout'] },
  { chapterId: 'learn', chapterTitle: 'Learn from error', episodeId: 'loss-and-update', title: 'Loss, softmax and one update', lesson: 'loss-and-update', sources: ['goodfellow-2016'], families: ['lu-compute', 'lu-mean'] },
  { chapterId: 'learn', chapterTitle: 'Learn from error', episodeId: 'train-a-line', title: 'Train, break and inspect a line', lesson: 'train-a-line', sources: ['baydin-2018', 'rumelhart-1986'], families: ['tl-implement', 'tl-review'] },
  { chapterId: 'sequences', chapterTitle: 'Sequences and attention', episodeId: 'tokens', title: 'Tokens, IDs and next-token loss', lesson: 'tokens', sources: ['goodfellow-2016', 'vaswani-2017'], families: ['tk-count', 'tk-state'] },
  { chapterId: 'sequences', chapterTitle: 'Sequences and attention', episodeId: 'attention', title: 'Scaled dot-product attention', lesson: 'attention', sources: ['vaswani-2017'], families: ['at-compute', 'at-mask'] },
  { chapterId: 'sequences', chapterTitle: 'Sequences and attention', episodeId: 'tiny-decoder', title: 'A tiny next-token model you can run', lesson: 'tiny-decoder', sources: ['vaswani-2017', 'goodfellow-2016'], families: ['td-implement', 'td-review'] },
  { chapterId: 'measure', chapterTitle: 'Measure and recover', episodeId: 'evaluation', title: 'Evaluation is a different dataset', lesson: 'evaluation', sources: ['goodfellow-2016', 'sculley-2015'], families: ['ev-compute', 'ev-split'] },
  { chapterId: 'measure', chapterTitle: 'Measure and recover', episodeId: 'checkpoints', title: 'Checkpoints, failure and recovery', lesson: 'checkpoints', sources: ['breck-2017'], families: ['ck-implement', 'ck-act'] },
  { chapterId: 'run', chapterTitle: 'Run the system', episodeId: 'distributed', title: 'Distributed training basics', lesson: 'distributed', sources: ['shoeybi-2019', 'rajbhandari-2020', 'micikevicius-2018'], families: ['ds-count', 'ds-kind'] },
  { chapterId: 'run', chapterTitle: 'Run the system', episodeId: 'serving', title: 'Serving, caches and decode', lesson: 'serving', sources: ['pope-2022'], families: ['sv-count', 'sv-phase'] },
  { chapterId: 'run', chapterTitle: 'Run the system', episodeId: 'mlops-loop', title: 'The MLOps loop', lesson: 'mlops-loop', sources: ['sculley-2015', 'breck-2017', 'hoffmann-2022'], families: ['mo-count', 'mo-fact'] },
];

function splitLesson(markdown) {
  const parts = markdown.trim().split(/\n(?=## )/);
  if (parts.length < 2) throw new Error('Each lesson needs a second section starting with ##');
  return parts.map((part) => part.trim());
}

export async function assembleCourse() {
  const sources = await readJson('content/sources.json');
  const items = await readJson('content/items.json');
  const fixtures = await readFile(new URL('content/code-fixtures.json', root));
  const integrity = `sha256-${createHash('sha256').update(fixtures).digest('hex')}`;
  const byFamily = new Map();
  for (const item of items) {
    const list = byFamily.get(item.familyId) ?? [];
    list.push(item);
    byFamily.set(item.familyId, list);
  }

  const chapters = [];
  const objectives = [];
  const gates = [];
  for (const [index, step] of PATH.entries()) {
    const markdown = await readText(`content/lessons/${step.lesson}.md`);
    const [first, second] = splitLesson(markdown);
    const familyItems = step.families.flatMap((family) => {
      const list = byFamily.get(family);
      if (!list || list.length < 3) throw new Error(`Family ${family} needs three variants`);
      return list;
    });
    const shown = step.families.map((family) => byFamily.get(family)[0].id);
    const episode = {
      id: step.episodeId,
      title: step.title,
      objectiveIds: [step.episodeId],
      gateId: `${step.episodeId}-gate`,
      blocks: [
        { id: `${step.episodeId}-text-1`, type: 'text', markdown: first, sourceRefs: step.sources },
        { id: `${step.episodeId}-visual`, type: 'visual', visualId: VISUAL_BY_EPISODE[step.episodeId] },
        { id: `${step.episodeId}-text-2`, type: 'text', markdown: second, sourceRefs: step.sources },
        { id: `${step.episodeId}-check-1`, type: 'assessment', assessmentId: shown[0] },
        { id: `${step.episodeId}-check-2`, type: 'assessment', assessmentId: shown[1] },
      ],
    };
    const last = chapters.at(-1);
    if (!last || last.id !== step.chapterId) chapters.push({ id: step.chapterId, title: step.chapterTitle, episodes: [episode] });
    else last.episodes.push(episode);
    objectives.push({
      id: step.episodeId,
      description: step.title,
      prerequisites: index === 0 ? [] : [PATH[index - 1].episodeId],
      critical: true,
      placeable: false,
    });
    gates.push({
      id: `${step.episodeId}-gate`,
      objectiveIds: [step.episodeId],
      assessmentIds: familyItems.map((item) => item.id),
      minimumIndependentFamilies: 2,
      requireAllObjectives: true,
    });
  }

  return {
    schemaVersion: 1,
    id: COURSE_ID,
    version: COURSE_VERSION,
    title: 'LLMs and models: a crash course',
    summary: 'A short engineer path from tensors and one training step through transformers, evaluation, checkpoints, distributed training, serving and the MLOps loop. Practicals train, break and recover a small model in standard-library Python. Finishing is practice, not a certificate.',
    locale: 'en',
    platforms: ['web'],
    objectives,
    chapters,
    assessments: items,
    gates,
    extensions: [SVG_EXTENSION, {
      id: 'llms-crash-code',
      version: '1.0.0',
      integrity,
      execution: 'server',
      entrypoint: 'fixtures/llms-crash-code.json',
      platforms: ['web'],
      capabilities: ['assessment.evaluate'],
      accessibility: {
        keyboard: true,
        reducedMotion: true,
        textAlternative: 'Type Python code in a text editor; results are reported as text.',
      },
    }],
    visuals: VISUALS,
    media: [],
    sources,
    policy: {
      mode: 'bounded',
      window: { calendarDays: 21, timeZone: 'UTC', anchor: 'enrollment_started', pauseRule: 'never' },
      work: { additionalEpisodes: 6, additionalMinutes: 180, remediationCyclesPerConcept: 3 },
      extensions: { enabled: true, calendarDays: 7, maxGrants: 2, maxDaysPerGrant: 7, learnerAcceptanceRequired: true },
      existingMaterialAccess: 'read_only',
    },
  };
}

export async function writeCourse() {
  const course = await assembleCourse();
  await writeFile(new URL('content/course.json', root), `${JSON.stringify(course, null, 2)}\n`);
  return course;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const lessons = await readdir(new URL('content/lessons/', root));
  if (lessons.filter((name) => name.endsWith('.md')).length !== PATH.length) {
    throw new Error('Lesson file count does not match the crash-course path');
  }
  const course = await writeCourse();
  process.stdout.write(`Wrote ${course.chapters.length} chapters, ${course.chapters.flatMap((c) => c.episodes).length} episodes\n`);
}
