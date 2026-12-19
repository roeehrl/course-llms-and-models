/** Declarative scenes for course-core-svg-v1 0.5.5. No unpublished renderer features. */

import { toVisualExperience } from '@course-core/visuals/headless';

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

const INK = '#1d2a3a';
const BLUE = '#2f5f8a';
const BLUE_BG = '#d7e6f5';
const GOLD = '#8c6840';
const GOLD_BG = '#f4e4c8';
const GREEN = '#1f7a4d';
const GREEN_BG = '#d7f0e3';
const ORANGE = '#b85c38';
const RED_BG = '#f6d9d2';
const MUTED = '#d5deea';

function rect(id, x, y, width, height, fill, extra = {}) {
  return { id, kind: 'rect', x, y, width, height, fill, ...extra };
}
function text(id, x, y, value, extra = {}) {
  return { id, kind: 'text', x, y, text: value, fontSize: 16, fill: INK, ...extra };
}
function circle(id, x, y, radius, fill, extra = {}) {
  return { id, kind: 'circle', x, y, radius, fill, ...extra };
}
function equation(id, x, y, tex, label, extra = {}) {
  return { id, kind: 'equation', x, y, tex, label, fontSize: 20, fill: INK, ...extra };
}
function numberField(label, initial, min, max, step = 1) {
  return { label, kind: 'number', initial, min, max, step };
}
function enumField(label, initial, options) {
  return { label, kind: 'enum', initial, options };
}

function experience({ id, title, description, fields, nodes, cues, panes, height = 400 }) {
  return toVisualExperience({
    version: 1,
    id,
    title,
    description,
    state: fields,
    controls: Object.keys(fields),
    nodes: [rect(`${id}-bg`, 0, 0, 800, height, '#f3f6fb'), ...nodes],
    layouts: {
      compact: { width: 800, height },
      expanded: { width: 800, height },
      breakpoint: 700,
    },
    timeline: {
      // These scenes change from sliders and step controls, not from time.
      // durationMs 0 disables the player Play control. A positive duration with
      // empty tracks showed Play and advanced a clock while the picture stayed still.
      durationMs: 0,
      tracks: [],
      cues: cues.map((cue) => ({ atMs: 0, text: cue })),
    },
    accessibility: {
      text: description,
      reducedMotion: { atMs: 0, description },
    },
    referenceChecks: [],
    ...(panes ? { panes } : {}),
  });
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
  cues: ['Blue is the input. Gold boxes are parameters. Green is the activation.'],
  height: 390,
  panes: [{
    id: 'affine-formula',
    kind: 'formula',
    title: 'Live prediction',
    tex: '\\mathrm{prediction} = w \\cdot x + b',
    label: 'Prediction equals weight times input plus bias.',
    values: [
      { symbol: 'w', value: S('w') },
      { symbol: 'x', value: S('x') },
      { symbol: 'b', value: S('b') },
    ],
  }],
  nodes: [
    equation('affine-eq', 32, 42, '\\mathrm{prediction} = w \\cdot x + b', 'Prediction equals weight times input plus bias.'),
    rect('box-x', 32, 80, 150, 90, BLUE_BG, { stroke: BLUE, strokeWidth: 2, cornerRadius: 12, label: 'Input x' }),
    rect('box-w', 230, 80, 150, 90, GOLD_BG, { stroke: GOLD, strokeWidth: 2, cornerRadius: 12, label: 'Weight w' }),
    rect('box-b', 428, 80, 150, 90, GOLD_BG, { stroke: GOLD, strokeWidth: 2, cornerRadius: 12, label: 'Bias b' }),
    rect('box-y', 230, 230, 250, 100, GREEN_BG, { stroke: GREEN, strokeWidth: 2, cornerRadius: 12, label: 'Prediction' }),
    text('lab-x', 48, 112, 'input x'),
    text('val-x', 48, 146, concat('', S('x')), { fontSize: 28, weight: 'bold' }),
    text('lab-w', 246, 112, 'weight w'),
    text('val-w', 246, 146, concat('', S('w')), { fontSize: 28, weight: 'bold' }),
    text('lab-b', 444, 112, 'bias b'),
    text('val-b', 444, 146, concat('', S('b')), { fontSize: 28, weight: 'bold' }),
    text('lab-y', 250, 268, 'prediction'),
    text('val-y', 250, 306, concat('', add(mul(S('w'), S('x')), S('b'))), { fontSize: 32, weight: 'bold' }),
    text('affine-note', 32, 360, 'Moving a slider does not write w or b.', { fontSize: 14 }),
  ],
});

const ledger = experience({
  id: 'state-ledger',
  title: 'What each step is allowed to change',
  description: 'Step through receive, forward, loss, gradient and update. Only the last step writes the gold parameter boxes. Earlier steps create activations, a loss, or a gradient.',
  fields: { stage: enumField('Step', 'forward', ['receive', 'forward', 'loss', 'gradient', 'update']) },
  cues: [
    'Receive stores a request. Forward writes activations.',
    'Loss and gradient are numbers about the current parameters.',
    'Only the update writes new parameter values.',
  ],
  height: 360,
  panes: [{
    id: 'ledger-table',
    kind: 'table',
    title: 'State after this step',
    columns: ['Stored thing', 'Changed?'],
    rows: [
      ['request log', op('if', op('eq', S('stage'), 'receive'), 'yes', 'already stored')],
      ['activations', op('if', op('eq', S('stage'), 'forward'), 'yes', op('if', op('eq', S('stage'), 'receive'), 'no', 'yes'))],
      ['loss', op('if', op('eq', S('stage'), 'loss'), 'yes', op('if', op('or', op('eq', S('stage'), 'gradient'), op('eq', S('stage'), 'update')), 'yes', 'no'))],
      ['gradient', op('if', op('eq', S('stage'), 'gradient'), 'yes', op('if', op('eq', S('stage'), 'update'), 'yes', 'no'))],
      ['parameters', op('if', op('eq', S('stage'), 'update'), 'written', 'unchanged')],
    ],
    highlightRow: op('if', op('eq', S('stage'), 'receive'), 0, op('if', op('eq', S('stage'), 'forward'), 1, op('if', op('eq', S('stage'), 'loss'), 2, op('if', op('eq', S('stage'), 'gradient'), 3, 4)))),
  }],
  nodes: [
    text('led-title', 32, 40, 'five steps, one write', { fontSize: 22, weight: 'bold' }),
    ...['receive', 'forward', 'loss', 'gradient', 'update'].map((label, i) => rect(`led-${i}`, 32 + i * 150, 80, 136, 88, label === 'update' ? GOLD_BG : BLUE_BG, {
      stroke: label === 'update' ? GOLD : BLUE, strokeWidth: 2, cornerRadius: 12,
      opacity: op('if', op('eq', S('stage'), label), 1, 0.4),
      label,
    })),
    ...['receive', 'forward', 'loss', 'gradient', 'update'].map((label, i) => text(`led-lab-${i}`, 48 + i * 150, 132, label, { weight: 'bold' })),
    rect('led-param', 32, 210, 280, 90, GOLD_BG, {
      stroke: GOLD, strokeWidth: 2, cornerRadius: 12, label: 'Parameters',
      fill: { kind: 'linear', from: GOLD_BG, to: '#fff4df' },
    }),
    text('led-param-lab', 48, 248, 'parameters w, b'),
    text('led-param-val', 48, 278, op('if', op('eq', S('stage'), 'update'), 'written now', 'still the old values'), { weight: 'bold' }),
    text('led-note', 32, 330, 'A saved response is not an update.', { fontSize: 14 }),
  ],
});

const tensor = experience({
  id: 'tensor-shape',
  title: 'Shape, count and row-major index',
  description: 'Change rows and columns of a matrix. The element count is rows times columns. Entry (1, 2) is highlighted when it exists, and its row-major index is columns plus 2.',
  fields: {
    rows: numberField('Rows', 3, 2, 4),
    cols: numberField('Columns', 4, 2, 5),
  },
  cues: ['Row-major storage walks the last axis first.'],
  height: 400,
  panes: [{
    id: 'tensor-table',
    kind: 'table',
    title: 'Counts for this shape',
    columns: ['Quantity', 'Value'],
    rows: [
      ['elements', mul(S('rows'), S('cols'))],
      ['FP32 bytes', mul(mul(S('rows'), S('cols')), 4)],
      ['index of (1, 2)', add(S('cols'), 2)],
    ],
  }],
  nodes: [
    equation('tensor-eq', 32, 40, 'N = \\mathrm{rows} \\cdot \\mathrm{cols}', 'Element count equals rows times columns.'),
    text('tensor-count', 32, 78, concat('elements = ', mul(S('rows'), S('cols'))), { fontSize: 20, weight: 'bold' }),
    ...Array.from({ length: 4 }, (_, r) => Array.from({ length: 5 }, (_, c) => {
      const visible = op('and', op('lt', r, S('rows')), op('lt', c, S('cols')));
      const highlight = op('and', visible, op('and', op('eq', r, 1), op('eq', c, 2)));
      return rect(`cell-${r}-${c}`, add(32, mul(c, 52)), add(110, mul(r, 42)), 46, 36, BLUE_BG, {
        stroke: BLUE, strokeWidth: 1, visible,
        opacity: op('if', highlight, 1, 0.88),
      });
    })).flat(),
    ...Array.from({ length: 4 }, (_, r) => Array.from({ length: 5 }, (_, c) => text(
      `cell-label-${r}-${c}`,
      add(42, mul(c, 52)),
      add(134, mul(r, 42)),
      `${r},${c}`,
      { fontSize: 12, visible: op('and', op('lt', r, S('rows')), op('lt', c, S('cols'))) },
    ))).flat(),
    text('tensor-note', 32, 370, 'Green cell is entry (1, 2) when that index exists.', { fontSize: 14 }),
  ],
});

const matmul = experience({
  id: 'matmul-layout',
  title: 'Inner axes must match',
  description: 'A has shape 3 by k. B has shape k by 2 only when the inner axes match. Move k for B. When B starts with a different inner size, the product is refused.',
  fields: { k: numberField('B first axis', 4, 2, 6) },
  cues: ['A @ B needs the last axis of A to equal the first axis of B.'],
  height: 340,
  panes: [{
    id: 'mm-formula',
    kind: 'formula',
    title: 'Shape rule',
    tex: '[3, 4] \\cdot [k, 2] \\rightarrow [3, 2]',
    label: 'A three by four matrix times a k by two matrix is legal only when k equals 4.',
    values: [{ symbol: 'k', value: S('k') }],
  }],
  nodes: [
    text('mm-title', 32, 40, 'A is [3, 4]. Can A @ B form?', { fontSize: 22, weight: 'bold' }),
    rect('mm-a', 32, 80, 180, 90, BLUE_BG, { stroke: BLUE, strokeWidth: 2, cornerRadius: 12, label: 'Matrix A' }),
    rect('mm-b', 280, 80, 180, 90, GOLD_BG, { stroke: GOLD, strokeWidth: 2, cornerRadius: 12, label: 'Matrix B' }),
    rect('mm-out', 528, 80, 220, 90, GREEN_BG, { stroke: GREEN, strokeWidth: 2, cornerRadius: 12, label: 'Product' }),
    text('mm-a-lab', 52, 132, 'A shape [3, 4]', { weight: 'bold' }),
    text('mm-b-lab', 300, 132, concat('B shape [', S('k'), ', 2]'), { weight: 'bold' }),
    text('mm-out-lab', 548, 132, op('if', op('eq', S('k'), 4), 'product [3, 2]', 'refused'), { weight: 'bold' }),
    text('mm-note', 32, 220, 'The shared axis is the one that must match. The outer axes become the result shape.', { fontSize: 14 }),
    text('mm-layout', 32, 260, 'Row-major index of (r, c) is r times columns plus c.', { fontSize: 14 }),
    text('mm-warn', 32, 300, op('if', op('eq', S('k'), 4), 'Inner axes 4 and 4 match.', 'Inner axes 4 and the chosen k do not match.'), { fontSize: 16, weight: 'bold' }),
  ],
});

const softmaxFirst = op('if', op('eq', S('gap'), 0), 0.5, op('if', op('eq', S('gap'), 1), 0.269, op('if', op('eq', S('gap'), 2), 0.119, op('if', op('eq', S('gap'), 3), 0.047, 0.018))));
const softmaxSecond = op('if', op('eq', S('gap'), 0), 0.5, op('if', op('eq', S('gap'), 1), 0.731, op('if', op('eq', S('gap'), 2), 0.881, op('if', op('eq', S('gap'), 3), 0.953, 0.982))));

const softmax = experience({
  id: 'softmax-gap',
  title: 'Softmax of two logits',
  description: 'The first logit stays 0. Move the second logit. The bars and the plot show the two softmax probabilities. A larger gap puts more mass on the larger logit. The probabilities still sum to 1.',
  fields: { gap: numberField('Second logit', 0, 0, 4) },
  cues: ['Softmax turns scores into a distribution. Equal logits give equal probabilities.'],
  height: 430,
  panes: [{
    id: 'soft-formula',
    kind: 'formula',
    title: 'Softmax',
    tex: 'p_i = \\frac{\\exp(z_i)}{\\sum_j \\exp(z_j)}',
    label: 'Softmax probability equals exp of a logit divided by the sum of exp of all logits.',
  }],
  nodes: [
    equation('soft-eq', 32, 40, 'p_i = \\frac{e^{z_i}}{\\sum_j e^{z_j}}', 'Softmax probability equals exp of a logit over the sum of exp of the logits.'),
    text('soft-p0', 32, 78, concat('p(first) = ', softmaxFirst)),
    text('soft-p1', 32, 104, concat('p(second) = ', softmaxSecond)),
    rect('bar0', 32, 130, mul(360, softmaxFirst), 28, BLUE),
    rect('bar1', 32, 170, mul(360, softmaxSecond), 28, GREEN),
    {
      id: 'soft-plot',
      kind: 'plot',
      x: 430,
      y: 120,
      width: 320,
      height: 180,
      domainX: [0, 4],
      domainY: [0, 1],
      fill: 'none',
      stroke: GREEN,
      strokeWidth: 3,
      points: [
        { x: 0, y: 0.5 }, { x: 1, y: 0.731 }, { x: 2, y: 0.881 }, { x: 3, y: 0.953 }, { x: 4, y: 0.982 },
      ],
    },
    circle('soft-mark', add(430, mul(S('gap'), 80)), op('sub', 300, mul(softmaxSecond, 180)), 7, ORANGE, { label: 'Current second probability' }),
    text('soft-note', 32, 390, 'Blue bar: first class. Green bar and plot: second class. Positive y is upward.', { fontSize: 14 }),
  ],
});

const update = experience({
  id: 'sgd-step',
  title: 'One gradient-descent write',
  description: 'Start from weight 2 and gradient -6. Move the learning rate. The new weight is 2 minus learning rate times -6. A larger rate moves farther. The gradient itself is not the new weight.',
  fields: { lr: numberField('Learning rate', 0.1, 0, 0.5, 0.05) },
  cues: ['The update writes a new parameter. Backward only produced the gradient.'],
  height: 360,
  panes: [{
    id: 'sgd-formula',
    kind: 'formula',
    title: 'The write',
    tex: 'w_{new} = w - \\eta \\cdot g',
    label: 'New weight equals old weight minus learning rate times gradient.',
    values: [
      { symbol: 'w', value: 2 },
      { symbol: '\\eta', value: S('lr') },
      { symbol: 'g', value: -6 },
    ],
  }],
  nodes: [
    equation('sgd-eq', 32, 42, 'w_{new} = 2 - \\eta \\cdot (-6)', 'New weight equals 2 minus learning rate times negative 6.'),
    text('sgd-grad', 32, 80, 'gradient dL/dw = -6'),
    text('sgd-new', 32, 120, concat('w_new = ', add(2, mul(S('lr'), 6))), { fontSize: 28, weight: 'bold' }),
    rect('sgd-track', 32, 180, 500, 16, MUTED, { cornerRadius: 8 }),
    circle('sgd-old', 32, 188, 10, GOLD, { label: 'Old weight 2' }),
    circle('sgd-now', add(32, mul(S('lr'), 400)), 188, 12, GREEN, { label: 'Updated weight' }),
    text('sgd-note', 32, 240, 'Gold mark: old weight. Green mark: the write.', { fontSize: 14 }),
    text('sgd-foot', 32, 280, 'A rate of 0 leaves the weight where it started.', { fontSize: 14 }),
  ],
});

const lineStep = experience({
  id: 'line-train-step',
  title: 'One worked training step on a line',
  description: 'The example uses x = [0, 1], y = [1, 3], start w = 0, b = 0 and learning rate 0.1. Step through predictions, residuals, mean gradients and the write. The code pane highlights the same step.',
  fields: { stage: enumField('Stage', 'predict', ['predict', 'residual', 'gradient', 'write']) },
  cues: ['Predictions start at 0. Residuals are -1 and -3.', 'Mean gradients are -1.5 and -2. The write stores 0.15 and 0.2.'],
  height: 380,
  panes: [{
    id: 'line-code',
    kind: 'code',
    title: 'One step of the lab',
    language: 'python',
    lines: [
      'pred = [w * xi + b for xi in x]',
      'resid = [p - yi for p, yi in zip(pred, y)]',
      'dw = sum(r * xi for r, xi in zip(resid, x)) / n',
      'db = sum(resid) / n',
      'w = w - lr * dw',
      'b = b - lr * db',
    ],
    highlightLine: op('if', op('eq', S('stage'), 'predict'), 1, op('if', op('eq', S('stage'), 'residual'), 2, op('if', op('eq', S('stage'), 'gradient'), 3, 5))),
  }],
  nodes: [
    text('ln-title', 32, 40, 'worked step, n = 2, lr = 0.1', { fontSize: 22, weight: 'bold' }),
    ...['predict', 'residual', 'gradient', 'write'].map((label, i) => rect(`ln-${i}`, 32 + i * 185, 80, 170, 80, i === 3 ? GOLD_BG : GREEN_BG, {
      stroke: i === 3 ? GOLD : GREEN, strokeWidth: 2, cornerRadius: 12,
      opacity: op('if', op('eq', S('stage'), label), 1, 0.4), label,
    })),
    ...['predict', 'residual', 'gradient', 'write'].map((label, i) => text(`ln-lab-${i}`, 48 + i * 185, 128, label, { weight: 'bold' })),
    text('ln-body', 32, 210, op('if', op('eq', S('stage'), 'predict'), 'predictions 0 and 0', op('if', op('eq', S('stage'), 'residual'), 'residuals -1 and -3', op('if', op('eq', S('stage'), 'gradient'), 'dL/dw = -1.5, dL/db = -2', 'w = 0.15, b = 0.2'))), { fontSize: 22, weight: 'bold' }),
    text('ln-note', 32, 260, 'The mean divides by n. A sum without that divide is a larger step.', { fontSize: 14 }),
    text('ln-foot', 32, 300, 'This picture is the arithmetic the lab must reproduce.', { fontSize: 14 }),
  ],
});

const lineBreak = experience({
  id: 'line-break-cases',
  title: 'Three ways a line trainer fails',
  description: 'Choose a broken case. A zero learning rate leaves the start values. A missing bias update cannot shift the intercept. A summed gradient multiplies the step by n.',
  fields: { bug: enumField('Broken case', 'zero-lr', ['zero-lr', 'frozen-bias', 'sum-grad']) },
  cues: ['Change one thing. The rest of the loop can still look busy.'],
  height: 320,
  panes: [{
    id: 'break-table',
    kind: 'table',
    title: 'What the broken run returns',
    columns: ['Case', 'What stays wrong'],
    rows: [
      ['lr = 0', 'w and b stay at the start values'],
      ['no bias write', 'the intercept cannot move'],
      ['sum, not mean', 'the step is about n times larger'],
    ],
    highlightRow: op('if', op('eq', S('bug'), 'zero-lr'), 0, op('if', op('eq', S('bug'), 'frozen-bias'), 1, 2)),
  }],
  nodes: [
    text('br-title', 32, 40, 'inspect one broken contract', { fontSize: 22, weight: 'bold' }),
    rect('br-card', 32, 80, 720, 140, RED_BG, {
      stroke: ORANGE, strokeWidth: 2, cornerRadius: 12, label: 'Broken case',
    }),
    text('br-body', 52, 140, op('if', op('eq', S('bug'), 'zero-lr'), 'lr = 0: parameters do not move', op('if', op('eq', S('bug'), 'frozen-bias'), 'bias frozen: the line cannot shift', 'sum of gradients: step jumps by about n')), { fontSize: 22, weight: 'bold' }),
    text('br-note', 32, 260, 'The graded task still accepts only a correct solve.', { fontSize: 14 }),
  ],
});

const tokens = experience({
  id: 'token-shift',
  title: 'Next-token pairs in a short sequence',
  description: 'Set the sequence length. Next-token training shifts by one, so a sequence of n tokens provides n minus 1 targets. Generation would append tokens; this picture only counts training pairs.',
  fields: { n: numberField('Sequence length', 5, 2, 8) },
  cues: ['Each box is a token. The last token has no later target inside this sequence.'],
  height: 340,
  panes: [{
    id: 'tok-formula',
    kind: 'formula',
    title: 'Shifted targets',
    tex: '\\mathrm{targets} = n - 1',
    label: 'A sequence of n tokens provides n minus 1 next-token targets.',
    values: [{ symbol: 'n', value: S('n') }],
  }],
  nodes: [
    text('tok-title', 32, 40, 'shifted next-token targets', { fontSize: 22, weight: 'bold' }),
    text('tok-count', 32, 80, concat('targets = ', add(S('n'), -1)), { fontSize: 24, weight: 'bold' }),
    ...Array.from({ length: 8 }, (_, i) => rect(`tok-${i}`, add(32, mul(i, 70)), 120, 56, 56, BLUE_BG, {
      stroke: BLUE, strokeWidth: 2, cornerRadius: 8, visible: op('lt', i, S('n')),
    })),
    ...Array.from({ length: 8 }, (_, i) => text(`tok-id-${i}`, add(50, mul(i, 70)), 154, String(i), {
      visible: op('lt', i, S('n')), weight: 'bold',
    })),
    text('tok-note', 32, 220, 'A batch of B sequences of length T and vocab V emits B times T times V logits.', { fontSize: 14 }),
    text('tok-foot', 32, 260, 'The last box is an input. It is not a target inside this sequence.', { fontSize: 14 }),
  ],
});

const decode = experience({
  id: 'decode-not-train',
  title: 'Decode changes context, not weights',
  description: 'Raise the temperature. The bars flatten, so sampling can pick a less likely token. The gold weight boxes stay fixed. Greedy decode would still pick the current maximum.',
  fields: { temp: numberField('Temperature', 1, 1, 3) },
  cues: ['Temperature rescales logits for decoding. It is not a training update.'],
  height: 360,
  panes: [{
    id: 'dec-table',
    kind: 'table',
    title: 'What this step changes',
    columns: ['Thing', 'Changed by decode?'],
    rows: [
      ['logits after temperature', 'yes, for this request'],
      ['chosen next token', 'yes, context grows'],
      ['stored weights', 'no'],
    ],
  }],
  nodes: [
    text('dn-title', 32, 40, 'same weights, flatter sample', { fontSize: 22, weight: 'bold' }),
    rect('dn-w', 32, 80, 200, 80, GOLD_BG, { stroke: GOLD, strokeWidth: 2, cornerRadius: 12, label: 'Weights stay fixed' }),
    text('dn-w-lab', 48, 128, 'weights fixed', { weight: 'bold' }),
    rect('dn-bar0', 280, 90, op('if', op('eq', S('temp'), 1), 280, op('if', op('eq', S('temp'), 2), 200, 160)), 28, BLUE),
    rect('dn-bar1', 280, 140, op('if', op('eq', S('temp'), 1), 80, op('if', op('eq', S('temp'), 2), 140, 160)), 28, GREEN),
    text('dn-note', 32, 210, 'Blue is the current favourite. Green is the runner-up. Higher temperature closes the gap.', { fontSize: 14 }),
    text('dn-foot', 32, 250, 'Appending the chosen token grows the request. It does not train the model.', { fontSize: 14 }),
    text('dn-ppl', 32, 290, 'Perplexity exp(mean NLL) is not accuracy.', { fontSize: 14 }),
  ],
});

const attention = experience({
  id: 'attention-scores',
  title: 'Two-key attention scores',
  description: 'The query is [1, 0]. The first key stays [1, 0]. Move the second key alignment from 0 to 1. The dots are 1 and the alignment. After dividing by sqrt(2), the larger score gets more weight.',
  fields: { align: numberField('Second key alignment', 0, 0, 1, 0.25) },
  cues: ['Attention reads a weighted mix of values. The scale sqrt(d_k) is part of the score.'],
  height: 380,
  panes: [{
    id: 'att-formula',
    kind: 'formula',
    title: 'Scaled score',
    tex: 's_i = \\frac{q \\cdot k_i}{\\sqrt{d_k}}',
    label: 'Score i equals the query-key dot divided by the square root of key width.',
  }],
  nodes: [
    equation('att-eq', 32, 40, 's_i = \\frac{q \\cdot k_i}{\\sqrt{d_k}}', 'Score equals query-key dot over square root of key width.'),
    text('att-dot1', 32, 80, 'dot with key 1 = 1'),
    text('att-dot2', 32, 108, concat('dot with key 2 = ', S('align'))),
    text('att-s1', 32, 144, concat('score 1 = ', op('div', 1, Math.SQRT2))),
    text('att-s2', 32, 172, concat('score 2 = ', op('div', S('align'), Math.SQRT2))),
    rect('att-bar1', 32, 210, 280, 28, BLUE),
    rect('att-bar2', 32, 254, mul(280, S('align')), 28, GREEN),
    text('att-note', 32, 320, 'Bar length follows the raw dot, before softmax. Equal dots would give equal weights.', { fontSize: 14 }),
  ],
});

const causal = experience({
  id: 'causal-mask',
  title: 'A causal mask hides the future',
  description: 'Move the query position. Green cells are allowed keys. Red cells are future positions and must be masked before softmax. A missing mask lets training copy the next token.',
  fields: { t: numberField('Query position', 1, 0, 3) },
  cues: ['Position t may read 0 through t. Later columns stay forbidden.'],
  height: 360,
  panes: [{
    id: 'mask-table',
    kind: 'table',
    title: 'Allowed keys for this query',
    columns: ['Query t', 'May read'],
    rows: [
      [0, '0'],
      [1, '0 .. 1'],
      [2, '0 .. 2'],
      [3, '0 .. 3'],
    ],
    highlightRow: S('t'),
  }],
  nodes: [
    text('cm-title', 32, 40, 'rows are queries, columns are keys', { fontSize: 22, weight: 'bold' }),
    ...Array.from({ length: 4 }, (_, r) => Array.from({ length: 4 }, (_, c) => rect(
      `cm-${r}-${c}`,
      80 + c * 70,
      80 + r * 50,
      60,
      40,
      c <= r ? GREEN_BG : RED_BG,
      {
        stroke: c <= r ? GREEN : ORANGE,
        strokeWidth: 2,
        cornerRadius: 8,
        opacity: op('if', op('eq', r, S('t')), 1, 0.45),
      },
    ))).flat(),
    text('cm-note', 32, 310, 'Green: allowed. Red: future. Serving never sees the red cells.', { fontSize: 14 }),
  ],
});

const decoder = experience({
  id: 'decoder-step',
  title: 'A decoder step, left to right',
  description: 'Step through prompt tokens, attention mix, logits and the greedy next ID. This is inference. No box writes a weight.',
  fields: { stage: enumField('Stage', 'prompt', ['prompt', 'attention', 'logits', 'next']) },
  cues: ['Prompt, then attention, then logits, then the chosen next ID.'],
  height: 340,
  panes: [{
    id: 'dec-code',
    kind: 'code',
    title: 'Forward contract',
    language: 'python',
    lines: [
      'q = last_embedding @ w_query',
      'scores = dots / sqrt(d_k)',
      'mix = softmax(scores) @ values',
      'logits = mix @ w_out',
      'next_id = argmin of the maxima',
    ],
    highlightLine: op('if', op('eq', S('stage'), 'prompt'), 1, op('if', op('eq', S('stage'), 'attention'), 2, op('if', op('eq', S('stage'), 'logits'), 4, 5))),
  }],
  nodes: [
    text('dec-title', 32, 40, 'prompt to next token, weights fixed', { fontSize: 22, weight: 'bold' }),
    ...['prompt', 'attention', 'logits', 'next'].map((label, i) => rect(`dec-${i}`, 32 + i * 185, 90, 170, 90, GREEN_BG, {
      stroke: GREEN, strokeWidth: 2, cornerRadius: 12,
      opacity: op('if', op('eq', S('stage'), label), 1, 0.35), label,
    })),
    ...['prompt', 'attention', 'logits', 'next id'].map((label, i) => text(`dec-lab-${i}`, 48 + i * 185, 142, label, { weight: 'bold' })),
    text('dec-note', 32, 230, 'A generate path that edits weights is training, not this picture.', { fontSize: 14 }),
    text('dec-foot', 32, 270, 'Ties on the maximum logit keep the smallest index.', { fontSize: 14 }),
  ],
});

const decoderContract = experience({
  id: 'decoder-contract',
  title: 'Three contracts the lab checks',
  description: 'Choose a broken contract. Missing scale, a read past the prompt, or a weight write during generate each describe a different program from the graded forward step.',
  fields: { bug: enumField('Broken contract', 'scale', ['scale', 'future', 'write']) },
  cues: ['The forward step must keep the scale, the causal bound, and fixed weights.'],
  height: 320,
  panes: [{
    id: 'dc-table',
    kind: 'table',
    title: 'First broken contract',
    columns: ['Symptom', 'What failed'],
    rows: [
      ['raw dots', 'missing divide by sqrt(d_k)'],
      ['read past the prompt', 'causal bound dropped'],
      ['weights change in generate', 'inference wrote parameters'],
    ],
    highlightRow: op('if', op('eq', S('bug'), 'scale'), 0, op('if', op('eq', S('bug'), 'future'), 1, 2)),
  }],
  nodes: [
    text('dc-title', 32, 40, 'name the first broken contract', { fontSize: 22, weight: 'bold' }),
    rect('dc-card', 32, 80, 720, 140, RED_BG, { stroke: ORANGE, strokeWidth: 2, cornerRadius: 12, label: 'Broken decoder contract' }),
    text('dc-body', 52, 150, op('if', op('eq', S('bug'), 'scale'), 'scores skipped sqrt(d_k)', op('if', op('eq', S('bug'), 'future'), 'attention read a future token', 'generate wrote the weights')), { fontSize: 22, weight: 'bold' }),
    text('dc-note', 32, 260, 'A failed finite-difference check means the claimed gradient is wrong.', { fontSize: 14 }),
  ],
});

const evaluation = experience({
  id: 'train-val-gap',
  title: 'Training loss against validation loss',
  description: 'Move the epoch. Training loss keeps falling. After epoch 3, validation loss rises. That widening gap is the usual overfitting signal. The checkpoint to keep is the validation minimum, not the last epoch.',
  fields: { epoch: numberField('Epoch', 3, 1, 6) },
  cues: ['Validation chooses the checkpoint. The last training step is not automatically the best model.'],
  height: 400,
  panes: [{
    id: 'ev-table',
    kind: 'table',
    title: 'Loss at the chosen epoch',
    columns: ['Epoch', 'Train', 'Validation'],
    rows: [
      [1, 1.6, 1.7],
      [2, 1.2, 1.3],
      [3, 0.9, 1.05],
      [4, 0.6, 1.15],
      [5, 0.4, 1.35],
      [6, 0.25, 1.55],
    ],
    highlightRow: add(S('epoch'), -1),
  }],
  nodes: [
    text('ev-title', 32, 36, 'loss by epoch', { fontSize: 22, weight: 'bold' }),
    {
      id: 'ev-train', kind: 'plot', x: 60, y: 60, width: 640, height: 200,
      domainX: [1, 6], domainY: [0, 2], fill: 'none', stroke: BLUE, strokeWidth: 3,
      points: [{ x: 1, y: 1.6 }, { x: 2, y: 1.2 }, { x: 3, y: 0.9 }, { x: 4, y: 0.6 }, { x: 5, y: 0.4 }, { x: 6, y: 0.25 }],
    },
    {
      id: 'ev-val', kind: 'plot', x: 60, y: 60, width: 640, height: 200,
      domainX: [1, 6], domainY: [0, 2], fill: 'none', stroke: ORANGE, strokeWidth: 3,
      points: [{ x: 1, y: 1.7 }, { x: 2, y: 1.3 }, { x: 3, y: 1.05 }, { x: 4, y: 1.15 }, { x: 5, y: 1.35 }, { x: 6, y: 1.55 }],
    },
    circle('ev-mark', add(60, mul(op('div', add(S('epoch'), -1), 5), 640)), op('if', op('eq', S('epoch'), 1), 90, op('if', op('eq', S('epoch'), 2), 130, op('if', op('eq', S('epoch'), 3), 155, op('if', op('eq', S('epoch'), 4), 145, op('if', op('eq', S('epoch'), 5), 125, 105))))), 8, INK, { label: 'Selected epoch on the validation curve' }),
    text('ev-legend', 32, 300, 'Blue: training loss. Orange: validation loss. Positive y is plotted upward.', { fontSize: 14 }),
    text('ev-now', 32, 332, concat('epoch ', S('epoch'), ' — keep the validation minimum, epoch 3'), { fontSize: 16, weight: 'bold' }),
    text('ev-foot', 32, 368, 'Using the test set to pick this epoch would leak the test answers.', { fontSize: 14 }),
  ],
});

const splits = experience({
  id: 'split-roles',
  title: 'Train, validation and test do different jobs',
  description: 'Step through the three splits. Train updates parameters. Validation chooses the checkpoint. Test is opened after those choices are frozen. Using test to pick a checkpoint leaks the answers.',
  fields: { split: enumField('Split', 'validation', ['train', 'validation', 'test']) },
  cues: ['Selection uses validation. Test reports a frozen candidate.'],
  height: 340,
  panes: [{
    id: 'sp-table',
    kind: 'table',
    title: 'Allowed use',
    columns: ['Split', 'May update?', 'May choose?'],
    rows: [
      ['train', 'yes', 'no'],
      ['validation', 'no', 'yes'],
      ['test', 'no', 'no'],
    ],
    highlightRow: op('if', op('eq', S('split'), 'train'), 0, op('if', op('eq', S('split'), 'validation'), 1, 2)),
  }],
  nodes: [
    text('sp-title', 32, 40, 'three splits, three jobs', { fontSize: 22, weight: 'bold' }),
    ...['train', 'validation', 'test'].map((label, i) => rect(`sp-${i}`, 32 + i * 250, 80, 230, 110, i === 2 ? GOLD_BG : BLUE_BG, {
      stroke: BLUE, strokeWidth: 2, cornerRadius: 12,
      opacity: op('if', op('eq', S('split'), label), 1, 0.4), label,
    })),
    ...['train: update', 'validation: choose', 'test: report once'].map((label, i) => text(`sp-lab-${i}`, 48 + i * 250, 142, label, { weight: 'bold' })),
    text('sp-note', 32, 240, 'A duplicated document across the split is leakage, not shift.', { fontSize: 14 }),
    text('sp-foot', 32, 280, 'Report the count with the rate. 18 / 20 is 0.9.', { fontSize: 14 }),
  ],
});

const checkpoints = experience({
  id: 'checkpoint-scan',
  title: 'Scan a run for a usable checkpoint',
  description: 'Step through four saved rows. Row 3 has a missing validation loss and is unusable. Among usable rows, the lowest validation loss is step 2. Recovery restores that snapshot, not the last file.',
  fields: { row: numberField('Checkpoint row', 1, 1, 4) },
  cues: ['A later step number is not evidence that the checkpoint can be loaded.'],
  height: 360,
  panes: [{
    id: 'ck-table',
    kind: 'table',
    title: 'Run log',
    columns: ['Step', 'Val loss', 'Usable'],
    rows: [
      [1, 1.4, 'yes'],
      [2, 1.1, 'yes'],
      [3, 'missing', 'no'],
      [4, 1.3, 'yes'],
    ],
    highlightRow: add(S('row'), -1),
  }],
  nodes: [
    text('ck-title', 32, 40, 'usable rows and the restore choice', { fontSize: 22, weight: 'bold' }),
    ...[1, 2, 3, 4].map((step) => rect(`ck-${step}`, 32 + (step - 1) * 185, 80, 170, 110, step === 3 ? RED_BG : GREEN_BG, {
      stroke: BLUE, strokeWidth: 2, cornerRadius: 12,
      opacity: op('if', op('eq', S('row'), step), 1, 0.45),
      label: `Checkpoint step ${step}`,
    })),
    text('ck-lab-1', 48, 140, 'step 1  val 1.4'),
    text('ck-lab-2', 233, 140, 'step 2  val 1.1'),
    text('ck-lab-3', 418, 140, 'step 3  val missing'),
    text('ck-lab-4', 603, 140, 'step 4  val 1.3'),
    text('ck-choice', 32, 240, 'restore step 2, val 1.1, usable rows = 3', { fontSize: 18, weight: 'bold' }),
    text('ck-note', 32, 290, 'The highlighted row is the one you are inspecting. It is not automatically the restore point.', { fontSize: 14 }),
  ],
});

const evidence = experience({
  id: 'evidence-states',
  title: 'Computed, submitted, accepted, credited',
  description: 'Step through four evidence words. Computed is a metric. Submitted is a file offered to storage. Accepted means the write completed. Credited means a later job chose that snapshot as the resume point.',
  fields: { word: enumField('Evidence word', 'accepted', ['computed', 'submitted', 'accepted', 'credited']) },
  cues: ['A successful upload is not a credited resume point, and neither word means paid.'],
  height: 320,
  panes: [{
    id: 'evd-table',
    kind: 'table',
    title: 'What the word supports',
    columns: ['Word', 'Supports'],
    rows: [
      ['computed', 'a metric exists'],
      ['submitted', 'a file was offered'],
      ['accepted', 'storage finished the write'],
      ['credited', 'a later job chose it'],
    ],
    highlightRow: op('if', op('eq', S('word'), 'computed'), 0, op('if', op('eq', S('word'), 'submitted'), 1, op('if', op('eq', S('word'), 'accepted'), 2, 3))),
  }],
  nodes: [
    text('ew-title', 32, 40, 'four words, four records', { fontSize: 22, weight: 'bold' }),
    ...['computed', 'submitted', 'accepted', 'credited'].map((label, i) => rect(`ew-${i}`, 32 + i * 185, 80, 170, 90, i === 3 ? GOLD_BG : BLUE_BG, {
      stroke: BLUE, strokeWidth: 2, cornerRadius: 12,
      opacity: op('if', op('eq', S('word'), label), 1, 0.4), label,
    })),
    ...['computed', 'submitted', 'accepted', 'credited'].map((label, i) => text(`ew-lab-${i}`, 48 + i * 185, 132, label, { weight: 'bold' })),
    text('ew-note', 32, 220, 'None of these words means a person was paid.', { fontSize: 14 }),
    text('ew-foot', 32, 260, 'None of them means the model is fit to serve.', { fontSize: 14 }),
  ],
});

const distributed = experience({
  id: 'data-parallel-split',
  title: 'Split a global batch across ranks',
  description: 'The global batch stays 32. Change the data-parallel rank count among 1, 2, 4 and 8. Each rank sees 32 divided by the rank count. Forgetting to average the summed gradients scales the step by the rank count.',
  fields: { ranks: numberField('Data-parallel ranks', 4, 1, 8) },
  cues: ['Data parallel copies the model. Each rank reads a shard, then the gradients are averaged.'],
  height: 360,
  panes: [{
    id: 'dp-formula',
    kind: 'formula',
    title: 'Even split',
    tex: '\\mathrm{per\\ rank} = 32 / R',
    label: 'Examples per rank equal 32 divided by the data-parallel rank count.',
    values: [{ symbol: 'R', value: S('ranks') }],
  }],
  nodes: [
    text('dp-title', 32, 40, 'global batch 32, even data-parallel split', { fontSize: 22, weight: 'bold' }),
    text('dp-each', 32, 84, concat('examples per rank = ', op('div', 32, S('ranks'))), { fontSize: 24, weight: 'bold' }),
    ...Array.from({ length: 8 }, (_, i) => rect(`rank-${i}`, add(32, mul(i, 90)), 130, 78, 90, BLUE_BG, {
      stroke: BLUE, strokeWidth: 2, cornerRadius: 10,
      visible: op('and', op('lt', i, S('ranks')), op('eq', op('mod', 32, S('ranks')), 0)),
      label: `Rank ${i}`,
    })),
    text('dp-note', 32, 260, 'This picture only draws an even split. Rank counts that do not divide 32 hide the cards.', { fontSize: 14 }),
    text('dp-warn', 32, 300, 'A gradient sum without the divide-by-ranks is a larger step.', { fontSize: 14 }),
  ],
});

const parallel = experience({
  id: 'parallel-kinds',
  title: 'Four plans that are easy to mix up',
  description: 'Choose a plan. Data parallel copies the model. Tensor parallel splits one matrix. Pipeline parallel puts different layers on different ranks. ZeRO shards memory on top of data parallel.',
  fields: { plan: enumField('Plan', 'data', ['data', 'tensor', 'pipeline', 'zero']) },
  cues: ['Name the communication pattern before you name the plan.'],
  height: 340,
  panes: [{
    id: 'pk-table',
    kind: 'table',
    title: 'What each rank holds',
    columns: ['Plan', 'Each rank holds'],
    rows: [
      ['data', 'a full model copy'],
      ['tensor', 'a slice of one matrix'],
      ['pipeline', 'a subset of layers'],
      ['ZeRO', 'a shard of state'],
    ],
    highlightRow: op('if', op('eq', S('plan'), 'data'), 0, op('if', op('eq', S('plan'), 'tensor'), 1, op('if', op('eq', S('plan'), 'pipeline'), 2, 3))),
  }],
  nodes: [
    text('pk-title', 32, 40, 'do not mix the splits', { fontSize: 22, weight: 'bold' }),
    rect('pk-card', 32, 80, 720, 140, BLUE_BG, {
      stroke: BLUE, strokeWidth: 2, cornerRadius: 12, label: 'Selected parallel plan',
    }),
    text('pk-body', 52, 150, op('if', op('eq', S('plan'), 'data'), 'full copies, then all-reduce gradients', op('if', op('eq', S('plan'), 'tensor'), 'one matrix split across ranks', op('if', op('eq', S('plan'), 'pipeline'), 'different layers on different ranks', 'memory shard on top of data parallel'))), { fontSize: 20, weight: 'bold' }),
    text('pk-note', 32, 260, 'FP32 Adam stores about 16 bytes per parameter before activations.', { fontSize: 14 }),
    text('pk-foot', 32, 300, 'Tokens per step equal batch times sequence length, for fixed-length batches.', { fontSize: 14 }),
  ],
});

const serving = experience({
  id: 'kv-cache',
  title: 'KV-cache payload grows with sequence length',
  description: 'Use 2 layers, 2 heads, head width 8 and FP16. Move the sequence length. Payload bytes equal 64 times the sequence length. The plot shows that linear growth.',
  fields: { seq: numberField('Sequence length', 4, 1, 16) },
  cues: ['Prefill fills the cache. Decode reads a cache that grows by one position per new token.'],
  height: 400,
  panes: [{
    id: 'kv-formula',
    kind: 'formula',
    title: 'Payload',
    tex: '2 \\cdot 2 \\cdot s \\cdot 2 \\cdot 8 \\cdot 2 = 64s',
    label: 'For this shape, payload bytes equal 64 times sequence length.',
    values: [{ symbol: 's', value: S('seq') }],
  }],
  nodes: [
    equation('kv-eq', 32, 40, '\\mathrm{bytes} = L \\cdot 2 \\cdot s \\cdot h \\cdot d \\cdot b', 'Payload bytes equal layers times 2 times sequence times heads times head width times bytes.'),
    text('kv-bytes', 32, 80, concat('payload bytes = ', mul(64, S('seq'))), { fontSize: 26, weight: 'bold' }),
    rect('kv-bar', 32, 110, mul(20, S('seq')), 28, BLUE, { cornerRadius: 8 }),
    {
      id: 'kv-plot', kind: 'plot', x: 60, y: 160, width: 640, height: 160,
      domainX: [1, 16], domainY: [0, 1024], fill: 'none', stroke: GREEN, strokeWidth: 3, area: true,
      points: Array.from({ length: 16 }, (_, i) => ({ x: i + 1, y: 64 * (i + 1) })),
    },
    circle('kv-mark', add(60, mul(op('div', add(S('seq'), -1), 15), 640)), op('sub', 320, mul(op('div', mul(64, S('seq')), 1024), 160)), 7, ORANGE, { label: 'Current payload' }),
    text('kv-note', 32, 360, 'Decode can slow down as this cache grows, even when the weights stay fixed.', { fontSize: 14 }),
  ],
});

const phases = experience({
  id: 'prefill-decode',
  title: 'Prefill fills the cache, decode reads it',
  description: 'Step through prefill and decode. Prefill reads the prompt and writes keys and values. Decode produces one new token at a time and reads the growing cache. A checkpoint reload is a deploy, not training.',
  fields: { phase: enumField('Phase', 'prefill', ['prefill', 'decode', 'reload']) },
  cues: ['Name the phase before you name the bottleneck.'],
  height: 340,
  panes: [{
    id: 'ph-table',
    kind: 'table',
    title: 'What this phase does',
    columns: ['Phase', 'Cache', 'Weights'],
    rows: [
      ['prefill', 'filled from the prompt', 'fixed'],
      ['decode', 'read, then grows by one', 'fixed'],
      ['reload', 'rebuilt after deploy', 'replaced, not trained'],
    ],
    highlightRow: op('if', op('eq', S('phase'), 'prefill'), 0, op('if', op('eq', S('phase'), 'decode'), 1, 2)),
  }],
  nodes: [
    text('ph-title', 32, 40, 'serving phases', { fontSize: 22, weight: 'bold' }),
    ...['prefill', 'decode', 'reload'].map((label, i) => rect(`ph-${i}`, 32 + i * 250, 80, 230, 110, label === 'reload' ? GOLD_BG : GREEN_BG, {
      stroke: GREEN, strokeWidth: 2, cornerRadius: 12,
      opacity: op('if', op('eq', S('phase'), label), 1, 0.4), label,
    })),
    ...['prefill: fill cache', 'decode: one token', 'reload: deploy'].map((label, i) => text(`ph-lab-${i}`, 48 + i * 250, 142, label, { weight: 'bold' })),
    text('ph-note', 32, 240, 'A rising error rate after a reload is a serving incident until a training write is shown.', { fontSize: 14 }),
    text('ph-foot', 32, 280, 'Decode cost grows with cache length.', { fontSize: 14 }),
  ],
});

const mlops = experience({
  id: 'mlops-loop-map',
  title: 'The MLOps loop as seven stages',
  description: 'Step through data, experiment, checkpoint, evaluate, deploy, monitor and roll back. A later stage does not rewrite the evidence from an earlier one. A successful upload is not a successful deploy.',
  fields: { stage: numberField('Stage', 0, 0, 6) },
  cues: ['Fail closed: if monitoring shows the new replica is worse, restore the previous checkpoint.'],
  height: 360,
  panes: [{
    id: 'ml-table',
    kind: 'table',
    title: 'Stage job',
    columns: ['Stage', 'Question'],
    rows: [
      ['data', 'which tokenizer and corpus?'],
      ['experiment', 'which code, seed and metric?'],
      ['checkpoint', 'can this snapshot resume?'],
      ['evaluate', 'did the frozen split hold?'],
      ['deploy', 'which checkpoint is live?'],
      ['monitor', 'did quality and errors hold?'],
      ['rollback', 'is the previous checkpoint restored?'],
    ],
    highlightRow: S('stage'),
  }],
  nodes: [
    text('ml-title', 32, 36, 'data to rollback', { fontSize: 22, weight: 'bold' }),
    ...['data', 'experiment', 'checkpoint', 'evaluate', 'deploy', 'monitor', 'rollback'].map((label, i) => rect(`ml-${i}`, 24 + (i % 4) * 190, 70 + Math.floor(i / 4) * 110, 170, 84, i === 6 ? GOLD_BG : BLUE_BG, {
      stroke: BLUE, strokeWidth: 2, cornerRadius: 12,
      opacity: op('if', op('eq', S('stage'), i), 1, 0.4),
      label,
    })),
    ...['data', 'experiment', 'checkpoint', 'evaluate', 'deploy', 'monitor', 'rollback'].map((label, i) => text(`ml-lab-${i}`, 40 + (i % 4) * 190, 118 + Math.floor(i / 4) * 110, label, { weight: 'bold' })),
    text('ml-note', 32, 320, 'Keep computed, submitted, accepted and credited as separate facts.', { fontSize: 14 }),
  ],
});

const incident = experience({
  id: 'incident-facts',
  title: 'Incident table: facts and one hypothesis',
  description: 'Step through the invented incident rows. Error rates and validation NLL are measured. The tokenizer claim stays a hypothesis until hashes are compared. Fail closed rolls back the worse replica.',
  fields: { row: numberField('Incident row', 0, 0, 3) },
  cues: ['Write measured facts first. A cause is a hypothesis until it is checked.'],
  height: 340,
  panes: [{
    id: 'inc-table',
    kind: 'table',
    title: 'Invented incident, not a real outage',
    columns: ['Record', 'Value', 'Kind'],
    rows: [
      ['group B errors', '6.1%', 'measured'],
      ['group A errors', '0.5%', 'measured'],
      ['NLL increase', '0.13', 'computed'],
      ['tokenizer claim', 'unchecked', 'hypothesis'],
    ],
    highlightRow: S('row'),
  }],
  nodes: [
    text('in-title', 32, 40, 'facts first', { fontSize: 22, weight: 'bold' }),
    rect('in-b', 32, 80, 220, 100, RED_BG, { stroke: ORANGE, strokeWidth: 2, cornerRadius: 12, label: 'Group B error rate' }),
    rect('in-a', 280, 80, 220, 100, GREEN_BG, { stroke: GREEN, strokeWidth: 2, cornerRadius: 12, label: 'Group A error rate' }),
    rect('in-h', 528, 80, 220, 100, GOLD_BG, { stroke: GOLD, strokeWidth: 2, cornerRadius: 12, label: 'Hypothesis card' }),
    text('in-b-lab', 48, 125, 'B: 6.1%', { fontSize: 22, weight: 'bold' }),
    text('in-a-lab', 296, 125, 'A: 0.5%', { fontSize: 22, weight: 'bold' }),
    text('in-h-lab', 544, 125, 'cause: unchecked', { fontSize: 18, weight: 'bold' }),
    text('in-note', 32, 230, 'Difference: 5.6 percentage points. Rollback restores the previous checkpoint.', { fontSize: 14 }),
    text('in-foot', 32, 270, 'Finishing this path is practice, not a certificate.', { fontSize: 14 }),
  ],
});

export const VISUALS = [
  affine, ledger, tensor, matmul, softmax, update, lineStep, lineBreak, tokens, decode,
  attention, causal, decoder, decoderContract, evaluation, splits, checkpoints, evidence,
  distributed, parallel, serving, phases, mlops, incident,
];

export const VISUAL_BY_EPISODE = {
  'parameterized-model': ['affine-forward', 'state-ledger'],
  tensors: ['tensor-shape', 'matmul-layout'],
  'loss-and-update': ['softmax-gap', 'sgd-step'],
  'train-a-line': ['line-train-step', 'line-break-cases'],
  tokens: ['token-shift', 'decode-not-train'],
  attention: ['attention-scores', 'causal-mask'],
  'tiny-decoder': ['decoder-step', 'decoder-contract'],
  evaluation: ['train-val-gap', 'split-roles'],
  checkpoints: ['checkpoint-scan', 'evidence-states'],
  distributed: ['data-parallel-split', 'parallel-kinds'],
  serving: ['kv-cache', 'prefill-decode'],
  'mlops-loop': ['mlops-loop-map', 'incident-facts'],
};
