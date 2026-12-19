# Loss, softmax and one update

A language model emits a vector of **logits**, one score per vocabulary item. Softmax turns those scores into a probability distribution. For logits `z_i`,

```text
p_i = exp(z_i) / sum_j exp(z_j)
```

If every logit is equal, every probability is equal. Two equal logits give `[0.5, 0.5]`. The **negative log-likelihood** of the correct class `c` is `-ln(p_c)`. If the model assigned probability `0.5` to the true class, the loss is `ln(2)`, about `0.693`. If it assigned `0.25`, the loss is `ln(4)`, about `1.386`. Lower probability on the true class means higher loss. Softmax is shift-invariant: adding the same constant to every logit leaves the probabilities unchanged. Subtracting the maximum logit before `exp` is a numerical habit, not a change of the model.

Mean loss over a batch is the average of the per-example losses. Training usually minimizes that mean. A lower training loss is evidence that the optimized number moved. It is not yet evidence that the model is better on unseen data.

## Gradient descent on one weight

The gradient `dL/dw` says how the loss would change for a tiny increase in `w`. Gradient descent with learning rate `eta` writes

```text
w_new = w - eta * dL/dw
```

If `w = 2`, `dL/dw = -6` and `eta = 0.1`, then `w_new = 2 - 0.1 * (-6) = 2.6`. The gradient is a direction signal. The update is a separate write. A learning rate that is too large can overshoot and raise the loss. A learning rate that is too small crawls.

The first check family asks you to compute a probability, a loss, or an updated weight. The second family asks what the computed number does and does not prove.

Source notes, reviewed 19 Dec 2026: softmax and cross-entropy follow Goodfellow, Bengio and Courville (2016), chapters 4 and 6. The scalar update follows the gradient-descent rule taught there. Numeric examples are original and independently checked.
