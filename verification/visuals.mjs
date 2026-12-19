import { assembleCourse } from '../scripts/assemble.mjs';
import { fromVisualExperience, evaluateScene, renderSvg, sceneFeatures } from '@course-core/visuals/headless';

const course = await assembleCourse();
if (course.visuals.length !== 12) throw new Error(`Expected 12 visuals, found ${course.visuals.length}`);
for (const visual of course.visuals) {
  const scene = fromVisualExperience(visual);
  const features = sceneFeatures(scene);
  const unsupported = features.filter((feature) => !['gradient', 'path_draw', 'clip', 'mask', 'equation', 'symbol', 'spring', 'stagger', 'layout_set', 'panes', 'invariants', 'goldens', 'image', 'radial_gradient', 'equation_environments', 'morph', 'color_animation', 'camera'].includes(feature));
  if (unsupported.length) throw new Error(`${visual.id} needs unknown features ${unsupported.join(',')}`);
  const svg = renderSvg(evaluateScene(scene), { idPrefix: visual.id, title: visual.accessibility.description });
  if (!svg.includes('<svg')) throw new Error(`${visual.id} did not render SVG`);
  if (!visual.accessibility.description.trim()) throw new Error(`${visual.id} lacks a text alternative`);
}
process.stdout.write(`rendered ${course.visuals.length} declarative scenes\n`);
