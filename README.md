# LLMs and models: a crash course

Private course module for Course Core. Authoring uses the published Course SDK.
The learner app, enrollment, grading and sandbox belong to Core. Do not copy this
content into the public Core or SDK repositories.

This release keeps the 12-episode training and MLOps path. Each episode is a
reading part of several short paragraphs, then an interactive scene, then another
reading part and a second scene. Each reading part defines its terms, works one
numeric example, names the common mistake, and connects the part to the visual
and the check. The check opens after that last visual. Scenes use Core's SVG
player: diagrams, sliders, equations, plots, panes and colour. A scene whose
picture changes only from its controls uses a zero-length timeline, so Play stays
disabled. Three labs ask the learner to train a line, run a tiny decoder step,
and recover a broken run.

```sh
npm ci --ignore-scripts
npm test
npm run verify:math
npm run verify:visuals
npm run build
```

`npm run build` writes `content/course.json` and, under `dist/`:

- `llms-and-models-0.2.3.course.tgz` and its `.sha256` — Course Core install package
- compiled manifest, learner projection and compiled wrapper

## Install into Core

A host needs Course Core new enough to accept SDK 0.6 packages (this package
declares minimum Core 0.1.67), the SVG renderer `course-core-svg-v1` 0.5.5 that
ships with Core 0.1.67, the Docker Python sandbox, and approval of the
course-supplied fixture file `llms-crash-code.json`.

1. Start or open the target Core host. This repository does not start Core.
2. In administration, use **Install a new version** and upload
   `dist/llms-and-models-0.2.3.course.tgz`, or import `content/course.json` through
   `POST /api/workspaces/:workspaceId/releases`.
3. If the package brings hidden cases, set `COURSE_SUPPLIED_CODE_FIXTURES=on` and
   approve `llms-crash-code.json`. Alternatively configure the same file on the
   host as `CODE_FIXTURE_FILES`.
4. Publish the release, then enroll a learner.

Without the sandbox and fixture approval, Core refuses publication of the code
labs (`PUBLISH_EVALUATOR_RUNTIME_UNAVAILABLE` or `PUBLISH_CAPABILITY_MISSING`).
The numeric and choice checks can still compile; the practical gates cannot run.

No teaching verifier or adaptation adapters are required for this release.
