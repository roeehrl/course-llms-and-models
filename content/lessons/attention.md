# Scaled dot-product attention

**Attention** lets one position read a weighted mix of other positions. The **query** is the vector asking what to read. Each **key** is a vector that can match that question. The **value** is the content that position contributes if it is read.

A **dot product** multiplies matching entries and adds them. For `q = [1, 0]` and `k = [1, 0]`, the dot is `1 * 1 + 0 * 0 = 1`. A larger dot means the key aligns more with the query.

Raw dots grow as the key width `d_k` grows. Attention divides each dot by `sqrt(d_k)`. If `d_k = 4`, the divisor is `2`. Without that scale, large scores **saturate** softmax: one weight goes near 1 and the others near 0.

Softmax turns the scaled scores into weights that sum to 1. The output is the weighted sum of the values. If two weights are equal, each is `0.5`.

With values `[2, 0]` and `[0, 4]`, the first output coordinate is `0.5 * 2 + 0.5 * 0 = 1`.

The common mistake is to skip the square-root scale, or to treat the attention weights as token IDs. The weights mix values. They are not the next token.

The first picture keeps the query and the first key at `[1, 0]`. Move the second key alignment from 0 to 1. After the scale, the larger score gets more weight. Equal scores give equal weights.

The check asks for a dot product, for `sqrt(d_k)`, or for one coordinate of a weighted value mix. Compute the dot first. Divide by the square root only when the question asks for the scaled score.

<!-- visual: attention-scores -->

## The causal mask

**Causal** attention lets position `t` read only positions `0` through `t`. Later positions are the future. During serving, those future tokens do not exist yet.

A **mask** marks forbidden scores before softmax, so those positions get no weight. If training omits the mask, the model can copy the next token from a future position. Training loss can look excellent. Serving then fails, because the future token is not available.

**Multi-head** attention splits the width, runs smaller attentions, concatenates the results, and projects them. A **projection** is a matrix multiply that remixes the vectors. Four square projections of width `d`, with no biases, hold `4 * d * d` weights.

For `d = 8`, one square projection holds `8 * 8 = 64` weights. Four of them hold `4 * 64 = 256` weights. Biases are ignored in that count.

The common mistake is to drop the mask because the training loss improved, or to count only one projection. The mask is part of the training contract for a causal decoder.

The next picture moves the query position. Green cells are allowed keys. Red cells are future positions and must be masked before softmax.

The check asks why a missing mask hurts serving, why scores are divided by `sqrt(d_k)`, or how many weights the four projections hold. Use the causal rule and the `4 * d * d` count.

Sources, reviewed 20 Dec 2026: Vaswani et al., *Attention Is All You Need* (2017), section 3.2. Numeric cases are original.

<!-- visual: causal-mask -->
