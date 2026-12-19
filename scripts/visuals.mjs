/** Declarative scenes for course-core-svg-v1 0.5.5. No unpublished renderer features. */

export const SVG_EXTENSION = {
  id: 'course-core-svg-v1',
  version: '0.5.5',
  integrity: 'sha256-2a5128c0487de810758f99e5340bbb064701c77aa51a2101b9ee05323623637d',
  execution: 'declarative',
  entrypoint: 'renderers/svg-v1.js',
  platforms: ['web'],
  capabilities: ['visual.render'],
  accessibility: {
    keyboard: true,
    reducedMotion: true,
    textAlternative: 'Each scene has slider or step controls, a full text description, and a still frame when reduced motion is preferred.',
  },
};

const S = (id) => ({ state: id });
const op = (name, ...args) => ({ op: name, args });
const add = (...args) => op('add', ...args);
const mul = (...args) => op('mul', ...args);
const concat = (...args) => op('concat', ...args);
const round = (value) => op('round', value);

function rect(id, x, y, width, height, fill, extra = {}) {
  return { id, kind: 'rect', x, y, width, height, fill, ...extra };
}
function text(id, x, y, value, extra = {}) {
  return { id, kind: 'text', x, y, text: value, fontSize: 16, fill: '#1d2a3a', ...extra };
}
function circle(id, x, y, radius, fill, extra = {}) {
  return { id, kind: 'circle', x, y, radius, fill, ...extra };
}

function experience({ id, title, description, fields, nodes, cues }) {
  const state = Object.fromEntries(Object.entries(fields).map(([key, field]) => [key, field.initial]));
  const layouts = {
    compact: { width: 640, height: 360 },
    expanded: { width: 800, height: 380 },
    breakpoint: 700,
  };
  const timeline = {
    durationMs: 1000,
    tracks: [],
    cues: cues.map((cue, index) => ({ atMs: index === 0 ? 0 : 1000, text: cue })),
  };
  const accessibility = {
    text: description,
    reducedMotion: { atMs: 0, description },
  };
  return {
    id,
    rendererId: 'course-core-svg-v1',
    platforms: ['web'],
    state,
    scene: {
      version: 1,
      id,
      title,
      description,
      state: fields,
      controls: Object.keys(fields),
      nodes: [rect(`${id}-bg`, 0, 0, 800, 380, '#f4f7fb'), ...nodes],
      layouts,
      timeline,
      accessibility,
      referenceChecks: [],
    },
    layouts: { compact: layouts.compact, expanded: layouts.expanded },
    timeline: {
      durationMs: 1000,
      seekable: true,
      cues: cues.map((_, index) => ({ atMs: index === 0 ? 0 : 1000, event: `cue-${index}` })),
    },
    accessibility: {
      description,
      reducedMotion: { atMs: 0, description },
    },
    referenceChecks: [],
  };
}

function numberField(label, initial, min, max, step = 1) {
  return { label, kind: 'number', initial, min, max, step };
}

const affine = experience({
  id: 'affine-forward',
  title: 'One parameterized prediction',
  description: 'Move the input, weight and bias. The picture shows prediction = w times x plus b. Changing a slider is inference arithmetic. It does not train the model.',
  fields: {
    x: numberField('Input x', 4, -4, 8, 0.5),
    w: numberField('Weight w', 1.5, -3, 3, 0.5),
    b: numberField('Bias b', -1, -3, 3, 0.5),
  },
  cues: ['The prediction is the activation. The weight and bias stay parameters until a training update writes them.'],
  nodes: [
    text('affine-title', 32, 40, 'prediction = w * x + b', { fontSize: 22, weight: 'bold' }),
    rect('box-x', 32, 80, 150, 90, '#dbe7f5', { stroke: '#4d6d8c', strokeWidth: 2, cornerRadius: 12 }),
    rect('box-w', 230, 80, 150, 90, '#f3e2c8', { stroke: '#8c6840', strokeWidth: 2, cornerRadius: 12 }),
    rect('box-b', 428, 80, 150, 90, '#f3e2c8', { stroke: '#8c6840', strokeWidth: 2, cornerRadius: 12 }),
    rect('box-y', 230, 220, 250, 100, '#d9efe4', { stroke: '#2f7d57', strokeWidth: 2, cornerRadius: 12 }),
    text('lab-x', 48, 112, 'input x'),
    text('val-x', 48, 146, concat('', S('x')), { fontSize: 28, weight: 'bold' }),
    text('lab-w', 246, 112, 'weight w'),
    text('val-w', 246, 146, concat('', S('w')), { fontSize: 28, weight: 'bold' }),
    text('lab-b', 444, 112, 'bias b'),
    text('val-b', 444, 146, concat('', S('b')), { fontSize: 28, weight: 'bold' }),
    text('lab-y', 250, 258, 'prediction'),
    text('val-y', 250, 296, concat('', add(mul(S('w'), S('x')), S('b'))), { fontSize: 32, weight: 'bold' }),
    text('affine-note', 32, 350, 'Blue is an input. Gold boxes are parameters. Green is an activation.', { fontSize: 14 }),
  ],
});

const tensor = experience({
  id: 'tensor-shape',
  title: 'Shape, count and row-major index',
  description: 'Change rows and columns of a matrix. The element count is rows times columns. The highlighted cell is at row 1, column 2 when those indices exist, and its row-major index is 1 times columns plus 2.',
  fields: {
    rows: numberField('Rows', 3, 2, 4),
    cols: numberField('Columns', 4, 2, 5),
  },
  cues: ['Row-major storage walks the last axis first. Entry (1, 2) sits at index cols + 2.'],
  nodes: [
    text('tensor-title', 32, 40, 'A dense matrix, counted and indexed', { fontSize: 22, weight: 'bold' }),
    text('tensor-count', 32, 80, concat('elements = ', mul(S('rows'), S('cols'))), { fontSize: 20 }),
    text('tensor-bytes', 32, 112, concat('FP32 payload bytes = ', mul(mul(S('rows'), S('cols')), 4)), { fontSize: 20 }),
    text('tensor-index', 32, 144, concat('index of (1, 2) = ', add(S('cols'), 2)), { fontSize: 20 }),
    ...Array.from({ length: 4 }, (_, r) => Array.from({ length: 5 }, (_, c) => {
      const visible = op('and', op('lt', r, S('rows')), op('lt', c, S('cols')));
      const highlight = op('and', visible, op('and', op('eq', r, 1), op('eq', c, 2)));
      return rect(`cell-${r}-${c}`, add(32, mul(c, 52)), add(180, mul(r, 42)), 46, 36, '#dbe7f5', {
        stroke: '#4d6d8c',
        strokeWidth: 1,
        visible,
        opacity: op('if', highlight, 1, 0.85),
      });
    })).flat(),
    ...Array.from({ length: 4 }, (_, r) => Array.from({ length: 5 }, (_, c) => text(
      `cell-label-${r}-${c}`,
      add(42, mul(c, 52)),
      add(204, mul(r, 42)),
      `${r},${c}`,
      { fontSize: 12, visible: op('and', op('lt', r, S('rows')), op('lt', c, S('cols'))) },
    ))).flat(),
  ],
});

const softmaxFirst = op('if', op('eq', S('gap'), 0), 0.5, op('if', op('eq', S('gap'), 1), 0.269, op('if', op('eq', S('gap'), 2), 0.119, op('if', op('eq', S('gap'), 3), 0.047, 0.018))));
const softmaxSecond = op('if', op('eq', S('gap'), 0), 0.5, op('if', op('eq', S('gap'), 1), 0.731, op('if', op('eq', S('gap'), 2), 0.881, op('if', op('eq', S('gap'), 3), 0.953, 0.982))));

const softmax = experience({
  id: 'softmax-gap',
  title: 'Softmax of two logits',
  description: 'The first logit stays 0. Move the second logit. The bars show the two softmax probabilities. A larger gap puts more mass on the larger logit. The probabilities still sum to 1.',
  fields: { gap: numberField('Second logit', 0, 0, 4) },
  cues: ['Softmax turns scores into a distribution. Equal logits give equal probabilities.'],
  nodes: [
    text('soft-title', 32, 40, 'logits [0, second] after softmax', { fontSize: 22, weight: 'bold' }),
    text('soft-p0', 32, 90, concat('p(first) = ', softmaxFirst)),
    text('soft-p1', 32, 122, concat('p(second) = ', softmaxSecond)),
    rect('bar0', 32, 170, mul(400, softmaxFirst), 36, '#4d6d8c'),
    rect('bar1', 32, 230, mul(400, softmaxSecond), 36, '#2f7d57'),
    text('soft-note', 32, 300, 'The first bar is the class whose logit stayed 0.', { fontSize: 14 }),
  ],
});

const update = experience({
  id: 'sgd-step',
  title: 'One gradient-descent write',
  description: 'Start from weight 2 and gradient -6. Move the learning rate. The new weight is 2 minus learning rate times -6. A larger rate moves farther. The gradient itself is not the new weight.',
  fields: { lr: numberField('Learning rate', 0.1, 0, 0.5, 0.05) },
  cues: ['The update writes a new parameter. Backward only produced the gradient.'],
  nodes: [
    text('sgd-title', 32, 40, 'w_new = 2 - lr * (-6)', { fontSize: 22, weight: 'bold' }),
    text('sgd-grad', 32, 90, 'gradient dL/dw = -6'),
    text('sgd-new', 32, 140, concat('w_new = ', add(2, mul(S('lr'), 6))), { fontSize: 28, weight: 'bold' }),
    rect('sgd-track', 32, 200, 500, 16, '#d5deea', { cornerRadius: 8 }),
    circle('sgd-old', 32, 208, 10, '#8c6840', { label: 'Old weight 2' }),
    circle('sgd-now', add(32, mul(S('lr'), 400)), 208, 12, '#2f7d57', { label: 'Updated weight' }),
    text('sgd-note', 32, 260, 'The gold mark is the old weight. The green mark is the write.', { fontSize: 14 }),
  ],
});

const tokens = experience({
  id: 'token-shift',
  title: 'Next-token pairs in a short sequence',
  description: 'Set the sequence length. Next-token training shifts by one, so a sequence of n tokens provides n minus 1 targets. Generation would append tokens; this picture only counts training pairs.',
  fields: { n: numberField('Sequence length', 5, 2, 8) },
  cues: ['Each box is a token. Each arrow is one next-token target.'],
  nodes: [
    text('tok-title', 32, 40, 'shifted next-token targets', { fontSize: 22, weight: 'bold' }),
    text('tok-count', 32, 80, concat('targets = ', add(S('n'), -1)), { fontSize: 24, weight: 'bold' }),
    ...Array.from({ length: 8 }, (_, i) => rect(`tok-${i}`, add(32, mul(i, 70)), 140, 56, 56, '#dbe7f5', {
      stroke: '#4d6d8c', strokeWidth: 2, cornerRadius: 8, visible: op('lt', i, S('n')),
    })),
    ...Array.from({ length: 8 }, (_, i) => text(`tok-id-${i}`, add(50, mul(i, 70)), 174, String(i), {
      visible: op('lt', i, S('n')), weight: 'bold',
    })),
    text('tok-note', 32, 240, 'The last token has no later target inside this sequence.', { fontSize: 14 }),
  ],
});

const attention = experience({
  id: 'attention-scores',
  title: 'Two-key attention scores',
  description: 'The query is [1, 0]. The first key stays [1, 0]. Move the second key alignment from 0 to 1. The dots are 1 and the alignment. After dividing by sqrt(2), the larger score gets more weight.',
  fields: { align: numberField('Second key alignment', 0, 0, 1, 0.25) },
  cues: ['Attention reads a weighted mix of values. The scale sqrt(d_k) is part of the score.'],
  nodes: [
    text('att-title', 32, 40, 'scores = dots / sqrt(2)', { fontSize: 22, weight: 'bold' }),
    text('att-dot1', 32, 90, 'dot with key 1 = 1'),
    text('att-dot2', 32, 122, concat('dot with key 2 = ', S('align'))),
    text('att-s1', 32, 164, concat('score 1 = ', op('div', 1, Math.SQRT2))),
    text('att-s2', 32, 196, concat('score 2 = ', op('div', S('align'), Math.SQRT2))),
    rect('att-bar1', 32, 230, 280, 28, '#4d6d8c'),
    rect('att-bar2', 32, 274, mul(280, S('align')), 28, '#2f7d57'),
    text('att-note', 32, 330, 'Bar length follows the raw dot, before softmax. Equal dots would give equal weights.', { fontSize: 14 }),
  ],
});

const decoder = experience({
  id: 'decoder-step',
  title: 'A decoder step, left to right',
  description: 'Step through prompt tokens, attention mix, logits and the greedy next ID. This is inference. No box writes a weight.',
  fields: { stage: numberField('Stage', 0, 0, 3) },
  cues: ['0 prompt, 1 attention, 2 logits, 3 chosen next ID.'],
  nodes: [
    text('dec-title', 32, 40, 'prompt to next token, weights fixed', { fontSize: 22, weight: 'bold' }),
    ...['prompt', 'attention', 'logits', 'next id'].map((label, i) => rect(`dec-${i}`, add(32, mul(i, 180)), 100, 160, 90, '#dbe7f5', {
      stroke: '#4d6d8c', strokeWidth: 2, cornerRadius: 12,
      opacity: op('if', op('lte', i, S('stage')), 1, 0.35),
    })),
    ...['prompt', 'attention', 'logits', 'next id'].map((label, i) => text(`dec-lab-${i}`, add(52, mul(i, 180)), 152, label, {
      weight: 'bold', opacity: op('if', op('lte', i, S('stage')), 1, 0.45),
    })),
    text('dec-note', 32, 240, concat('visible stages: ', add(S('stage'), 1)), { fontSize: 18 }),
    text('dec-foot', 32, 290, 'A generate path that edits weights is training, not this picture.', { fontSize: 14 }),
  ],
});

const evaluation = experience({
  id: 'train-val-gap',
  title: 'Training loss against validation loss',
  description: 'Move the epoch. Training loss keeps falling. After epoch 3, validation loss rises. That widening gap is the usual overfitting signal. The checkpoint to keep is the validation minimum, not the last epoch.',
  fields: { epoch: numberField('Epoch', 3, 1, 6) },
  cues: ['Validation chooses the checkpoint. The last training step is not automatically the best model.'],
  nodes: [
    text('ev-title', 32, 40, 'loss by epoch', { fontSize: 22, weight: 'bold' }),
    {
      id: 'ev-train',
      kind: 'plot',
      x: 60,
      y: 70,
      width: 640,
      height: 200,
      domainX: [1, 6],
      domainY: [0, 2],
      fill: 'none',
      stroke: '#4d6d8c',
      strokeWidth: 3,
      points: [
        { x: 1, y: 1.6 }, { x: 2, y: 1.2 }, { x: 3, y: 0.9 },
        { x: 4, y: 0.6 }, { x: 5, y: 0.4 }, { x: 6, y: 0.25 },
      ],
    },
    {
      id: 'ev-val',
      kind: 'plot',
      x: 60,
      y: 70,
      width: 640,
      height: 200,
      domainX: [1, 6],
      domainY: [0, 2],
      fill: 'none',
      stroke: '#b85c38',
      strokeWidth: 3,
      points: [
        { x: 1, y: 1.7 }, { x: 2, y: 1.3 }, { x: 3, y: 1.05 },
        { x: 4, y: 1.15 }, { x: 5, y: 1.35 }, { x: 6, y: 1.55 },
      ],
    },
    circle('ev-mark', add(60, mul(op('div', add(S('epoch'), -1), 5), 640)), 180, 8, '#1d2a3a', { label: 'Selected epoch' }),
    text('ev-legend', 32, 310, 'Blue: training loss. Orange: validation loss. Positive y is plotted upward.', { fontSize: 14 }),
    text('ev-now', 32, 340, concat('epoch ', S('epoch')), { fontSize: 16, weight: 'bold' }),
  ],
});

const checkpoints = experience({
  id: 'checkpoint-scan',
  title: 'Scan a run for a usable checkpoint',
  description: 'Step through four saved rows. Row 3 has a missing validation loss and is unusable. Among usable rows, the lowest validation loss is step 2. Recovery restores that snapshot, not the last file.',
  fields: { row: numberField('Checkpoint row', 1, 1, 4) },
  cues: ['A later step number is not evidence that the checkpoint can be loaded.'],
  nodes: [
    text('ck-title', 32, 40, 'usable rows and the restore choice', { fontSize: 22, weight: 'bold' }),
    ...[1, 2, 3, 4].map((step) => rect(`ck-${step}`, add(32, mul(step - 1, 180)), 90, 160, 120, step === 3 ? '#f3d6d0' : '#d9efe4', {
      stroke: '#4d6d8c', strokeWidth: 2, cornerRadius: 12,
      opacity: op('if', op('eq', S('row'), step), 1, 0.45),
    })),
    text('ck-lab-1', 48, 140, 'step 1  val 1.4'),
    text('ck-lab-2', 228, 140, 'step 2  val 1.1'),
    text('ck-lab-3', 408, 140, 'step 3  val missing'),
    text('ck-lab-4', 588, 140, 'step 4  val 1.3'),
    text('ck-choice', 32, 250, 'restore step 2, val 1.1, usable rows = 3', { fontSize: 18, weight: 'bold' }),
    text('ck-note', 32, 300, 'The highlighted row is the one you are inspecting. It is not automatically the restore point.', { fontSize: 14 }),
  ],
});

const distributed = experience({
  id: 'data-parallel-split',
  title: 'Split a global batch across ranks',
  description: 'The global batch stays 32. Change the data-parallel rank count among 1, 2, 4 and 8. Each rank sees 32 divided by the rank count. Forgetting to average the summed gradients scales the step by the rank count.',
  fields: { ranks: numberField('Data-parallel ranks', 4, 1, 8) },
  cues: ['Data parallel copies the model. Each rank reads a shard, then the gradients are averaged.'],
  nodes: [
    text('dp-title', 32, 40, 'global batch 32, even data-parallel split', { fontSize: 22, weight: 'bold' }),
    text('dp-each', 32, 90, concat('examples per rank = ', op('div', 32, S('ranks'))), { fontSize: 24, weight: 'bold' }),
    ...Array.from({ length: 8 }, (_, i) => rect(`rank-${i}`, add(32, mul(i, 90)), 150, 78, 90, '#dbe7f5', {
      stroke: '#4d6d8c', strokeWidth: 2, cornerRadius: 10,
      visible: op('and', op('lt', i, S('ranks')), op('eq', op('mod', 32, S('ranks')), 0)),
    })),
    text('dp-note', 32, 280, 'This picture only draws an even split. Rank counts that do not divide 32 hide the cards.', { fontSize: 14 }),
    text('dp-warn', 32, 320, 'A gradient sum without the divide-by-ranks is a larger step, not a new parallel plan.', { fontSize: 14 }),
  ],
});

const serving = experience({
  id: 'kv-cache',
  title: 'KV-cache payload grows with sequence length',
  description: 'Use 2 layers, 2 heads, head width 8 and FP16. Move the sequence length. Payload bytes equal 2 times 2 times sequence times 2 times 8 times 2, which is 64 times the sequence length.',
  fields: { seq: numberField('Sequence length', 4, 1, 16) },
  cues: ['Prefill fills the cache. Decode reads a cache that grows by one position per new token.'],
  nodes: [
    text('kv-title', 32, 40, 'KV-cache payload, not allocator overhead', { fontSize: 22, weight: 'bold' }),
    text('kv-bytes', 32, 90, concat('payload bytes = ', mul(64, S('seq'))), { fontSize: 26, weight: 'bold' }),
    rect('kv-bar', 32, 140, mul(20, S('seq')), 40, '#4d6d8c', { cornerRadius: 8 }),
    text('kv-formula', 32, 220, 'layers * 2 * sequence * heads * head_dim * bytes', { fontSize: 16 }),
    text('kv-note', 32, 270, 'Decode can slow down as this bar grows, even when the weights stay fixed.', { fontSize: 14 }),
  ],
});

const mlops = experience({
  id: 'mlops-loop-map',
  title: 'The MLOps loop as seven stages',
  description: 'Step through data, experiment, checkpoint, evaluate, deploy, monitor and roll back. A later stage does not rewrite the evidence from an earlier one. A successful upload is not a successful deploy.',
  fields: { stage: numberField('Stage', 0, 0, 6) },
  cues: ['Fail closed: if monitoring shows the new replica is worse, restore the previous checkpoint.'],
  nodes: [
    text('ml-title', 32, 36, 'data to rollback', { fontSize: 22, weight: 'bold' }),
    ...['data', 'experiment', 'checkpoint', 'evaluate', 'deploy', 'monitor', 'rollback'].map((label, i) => rect(`ml-${i}`, add(24, mul(i % 4, 190)), add(70, mul(Math.floor(i / 4), 110)), 170, 84, '#dbe7f5', {
      stroke: '#4d6d8c', strokeWidth: 2, cornerRadius: 12,
      opacity: op('if', op('eq', S('stage'), i), 1, 0.4),
    })),
    ...['data', 'experiment', 'checkpoint', 'evaluate', 'deploy', 'monitor', 'rollback'].map((label, i) => text(`ml-lab-${i}`, add(40, mul(i % 4, 190)), add(118, mul(Math.floor(i / 4), 110)), label, {
      weight: 'bold',
    })),
    text('ml-note', 32, 330, 'Keep computed, submitted, accepted and credited as separate facts.', { fontSize: 14 }),
  ],
});

export const VISUALS = [
  affine, tensor, softmax, update, tokens, attention, decoder, evaluation, checkpoints, distributed, serving, mlops,
];

export const VISUAL_BY_EPISODE = {
  'parameterized-model': 'affine-forward',
  tensors: 'tensor-shape',
  'loss-and-update': 'softmax-gap',
  'train-a-line': 'sgd-step',
  tokens: 'token-shift',
  attention: 'attention-scores',
  'tiny-decoder': 'decoder-step',
  evaluation: 'train-val-gap',
  checkpoints: 'checkpoint-scan',
  distributed: 'data-parallel-split',
  serving: 'kv-cache',
  'mlops-loop': 'mlops-loop-map',
};
