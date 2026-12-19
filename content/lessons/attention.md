# Scaled dot-product attention

Attention lets one position read a weighted mix of values. Scores are dots divided by `sqrt(d_k)`. Softmax turns scores into weights. The output is the weighted sum of values.

If two scores are equal, the two weights are equal. Dividing by `sqrt(d_k)` keeps scores from growing with width and saturating softmax.

<!-- visual: attention-scores -->

## The causal mask

Causal attention lets position `t` read only `0 .. t`. A missing mask lets training copy the next token. Serving, which cannot see the future, then fails.

Multi-head attention splits width, runs smaller attentions, concatenates, and projects. Four square projections of width `d`, without biases, hold `4 * d * d` weights.

Sources, reviewed 20 Dec 2026: Vaswani et al., *Attention Is All You Need* (2017), section 3.2. Numeric cases are original.

<!-- visual: causal-mask -->
