import { assembleCourse } from '../scripts/assemble.mjs';
import { fromVisualExperience, evaluateScene, renderSvg, renderPanes, sceneFeatures } from '@course-core/visuals/headless';

const course = await assembleCourse();
if (course.visuals.length !== 24) throw new Error(`Expected 24 visuals, found ${course.visuals.length}`);
const richer = new Set();
for (const visual of course.visuals) {
  const scene = fromVisualExperience(visual);
  const features = sceneFeatures(scene);
  const unsupported = features.filter((feature) => !['gradient', 'path_draw', 'clip', 'mask', 'equation', 'symbol', 'spring', 'stagger', 'layout_set', 'panes', 'invariants', 'goldens', 'image', 'radial_gradient', 'equation_environments', 'morph', 'color_animation', 'camera'].includes(feature));
  if (unsupported.length) throw new Error(`${visual.id} needs unknown features ${unsupported.join(',')}`);
  for (const feature of features) richer.add(feature);
  const frame = evaluateScene(scene);
  const svg = renderSvg(frame, { idPrefix: visual.id, title: visual.accessibility.description });
  if (!svg.includes('<svg')) throw new Error(`${visual.id} did not render SVG`);
  if (scene.panes?.length) {
    const panes = renderPanes(frame, { idPrefix: visual.id });
    if (!panes.includes(visual.id) && !panes.includes('<')) throw new Error(`${visual.id} panes did not render`);
  }
  if (!visual.accessibility.description.trim()) throw new Error(`${visual.id} lacks a text alternative`);
  const timeline = scene.timeline;
  const animated = timeline.tracks.length > 0
    || (timeline.staggers?.length ?? 0) > 0
    || (timeline.colorTracks?.length ?? 0) > 0
    || (timeline.cameraTracks?.length ?? 0) > 0;
  if (timeline.durationMs > 0 && !animated) {
    throw new Error(`${visual.id} shows Play but has no timeline animation`);
  }
  if (timeline.durationMs > 0) {
    const start = renderSvg(evaluateScene(scene, { timeMs: 0 }), { idPrefix: `${visual.id}-t0`, title: visual.accessibility.description });
    const end = renderSvg(evaluateScene(scene, { timeMs: timeline.durationMs }), { idPrefix: `${visual.id}-t1`, title: visual.accessibility.description });
    if (start === end) throw new Error(`${visual.id} Play timeline does not change the picture`);
  }
  if (!animated && timeline.durationMs !== 0) {
    throw new Error(`${visual.id} is static but still offers Play`);
  }
}
for (const needed of ['equation', 'panes', 'gradient']) {
  if (![...course.visuals].some((visual) => sceneFeatures(fromVisualExperience(visual)).includes(needed))) {
    throw new Error(`No scene uses ${needed}`);
  }
}
if (![...course.visuals].some((visual) => fromVisualExperience(visual).nodes.some((node) => node.kind === 'plot'))) {
  throw new Error('No scene uses a plot');
}
process.stdout.write(`rendered ${course.visuals.length} declarative scenes\n`);
