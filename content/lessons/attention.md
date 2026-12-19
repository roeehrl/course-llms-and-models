# Scaled dot-product attention

Attention lets one position read a weighted mix of values from other positions. For one query vector `q`, a stack of key vectors `K` and value vectors `V`, Vaswani et al. (2017) define

```text
scores_i = (q · k_i) / sqrt(d_k)
weights = softmax(scores)
output = sum_i weights_i * v_i
```

`d_k` is the key width. Dividing by `sqrt(d_k)` keeps the scores from growing with width and saturating the softmax. If two scores are equal, the two weights are equal, and the output is the average of the two values.

Work a fully numeric case. Let `q = [1, 0]`, `k1 = [1, 0]`, `k2 = [0, 1]`, `d_k = 2`. The dots are `1` and `0`. The scores are `1/sqrt(2)` and `0`, about `0.707` and `0`. Softmax of those two scores puts more weight on the first key. You do not need the exact weights for every check; some checks ask only for a score, a weight in an equal-score case, or an output coordinate.

Causal attention adds a mask: position `t` may read positions `0 .. t` and must not read the future. A mask is usually a large negative added to forbidden scores before softmax, so their weights become essentially zero. Forgetting the mask lets a training model copy the answer from the next token. The training loss then looks excellent and the served model, which cannot see the future, fails.

## Multi-head attention, briefly

Multi-head attention runs several smaller attentions in parallel, concatenates their outputs, and multiplies by an output projection. The split is a reshape, not a new kind of mathematics. Parameter count for the four projections of a width-`d` block is `4 * d * d` if each projection is square and biases are omitted.

The numeric family asks for a dot product, a scaled score, an equal-weight mix, or a projection parameter count. The second family asks what a missing scale or a missing causal mask would do.

Source notes, reviewed 19 Dec 2026: the score, scale and softmax-weight definition is from Vaswani et al., *Attention Is All You Need* (2017), section 3.2. The numeric cases are original.
