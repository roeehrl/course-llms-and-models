import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { compileCourse, verifyCompiledCourse, packCoursePackage, verifyCoursePackage } from '@course-core/sdk/compiler';
import { publicationIssues, validateCourse } from '@course-core/sdk';
import { assembleCourse, COURSE_ID, COURSE_VERSION } from './assemble.mjs';

const root = new URL('../', import.meta.url);
const course = await assembleCourse();
const valid = validateCourse(course);
if (!valid.valid) {
  console.error(valid.issues);
  process.exit(1);
}
const refusals = publicationIssues(course);
if (refusals.length) {
  console.error(refusals);
  process.exit(1);
}
const compiled = compileCourse(course);
if (!verifyCompiledCourse(compiled)) throw new Error('Compiled course failed verification');
for (const item of compiled.learner.assessments) {
  if ('grading' in item || 'prompt' in item || 'options' in item) throw new Error('Learner projection leaked a key');
}

await mkdir(new URL('dist/', root), { recursive: true });
await writeFile(new URL('content/course.json', root), `${JSON.stringify(course, null, 2)}\n`);
await writeFile(new URL('dist/course.manifest.json', root), `${JSON.stringify(compiled.server, null, 2)}\n`);
await writeFile(new URL('dist/course.learner.json', root), `${JSON.stringify(compiled.learner, null, 2)}\n`);
await writeFile(new URL('dist/course.compiled.json', root), `${JSON.stringify(compiled, null, 2)}\n`);

const fixtures = await readFile(new URL('content/code-fixtures.json', root));
const packed = packCoursePackage({
  manifest: course,
  hostRequirements: [{ name: 'llms-crash-code.json', bytes: fixtures }],
  source: { repository: 'https://github.com/roeehrl/course-llms-and-models' },
  minimumCoreVersion: '0.1.67',
});
verifyCoursePackage(packed);
const packageName = `${COURSE_ID}-${COURSE_VERSION}.course.tgz`;
await writeFile(new URL(`dist/${packageName}`, root), packed);
const digest = createHash('sha256').update(packed).digest('hex');
await writeFile(new URL(`dist/${packageName}.sha256`, root), `${digest}  ${packageName}\n`);
process.stdout.write(JSON.stringify({
  courseId: COURSE_ID,
  version: COURSE_VERSION,
  digest: compiled.digest,
  package: `dist/${packageName}`,
  sha256: digest,
  chapters: course.chapters.length,
  episodes: course.chapters.flatMap((chapter) => chapter.episodes).length,
  assessments: course.assessments.length,
}, null, 2) + '\n');
