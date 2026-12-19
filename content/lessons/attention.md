# Scaled dot-product attention

**Attention** lets one position read a weighted mix of other positions. The **query** is the vector asking the question. Each **key** is a vector that can match that question. The **value** is the content that position contributes if it is read.

A **dot product** multiplies matching entries and adds them. Attention divides each query-key dot by `sqrt(d_k)`, where `d_k` is the key width. That scale keeps scores from growing with width and saturating softmax.

Softmax then turns the scores into weights that sum to 1. The output is the weighted sum of the values.

The first picture keeps the query and the first key at `[1, 0]`. Move the second key alignment. After the scale, the larger score gets more weight. If the two scores are equal, the two weights are equal.

<!-- visual: attention-scores -->

## The causal mask

**Causal** attention lets position `t` read only positions `0` through `t`. Later positions are the future. A **mask** marks those future scores so softmax gives them no weight.

Training that omits the mask can copy the next token from a position serving will not yet have. Serving then fails, even if the training loss looked excellent.

**Multi-head** attention splits the width, runs smaller attentions, concatenates the results, and projects them back. Four square projections of width `d`, with no biases, hold `4 * d * d` weights. For `d = 8`, that count is 256.

The next picture moves the query position. Green cells are allowed keys. Red cells are future positions and must be masked before softmax.

Sources, reviewed 20 Dec 2026: Vaswani et al., *Attention Is All You Need* (2017), section 3.2. Numeric cases are original.

<!-- visual: causal-mask -->
