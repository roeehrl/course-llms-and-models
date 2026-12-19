# Loss, softmax and one update

A language model first emits **logits**: raw scores, one per class, before they become probabilities. A larger logit means the model currently prefers that class. Logits can be negative. They do not have to sum to 1.

**Softmax** turns logits into probabilities. It exponentiates each score, then divides by the sum of those exponentials. The results are positive and sum to 1. If two logits are equal, each class gets probability `0.5`.

Softmax is shift-invariant. Adding `3` to every logit leaves the probabilities unchanged. Subtracting the largest logit before the exponential is a numerical habit, not a change of answer.

The loss for the true class is `-ln(p)`, where `p` is the probability of that class and `ln` is the natural log. If `p = 0.5`, then `-ln(0.5)` is about `0.693`. If `p` falls to `0.25`, the loss rises to about `1.386`.

The common mistake is to treat the largest logit as already a probability, or to think a constant added to every logit changes the ranking. Softmax cares about gaps between logits, not about their absolute level.

The first picture keeps the first logit at 0 and lets you move the second logit. The bars and the plot show the two probabilities. A larger gap puts more mass on the larger logit. The two bars still sum to 1.

The check asks for an equal-logit probability, a `-ln(p)` value, or what a constant shift does to softmax. Equal scores split the mass evenly. A lower true-class probability raises the loss.

<!-- visual: softmax-gap -->

## One gradient-descent write

The **gradient** `dL/dw` says how the loss `L` would change if the weight `w` moved a little. A negative gradient means a small increase in `w` would lower the loss. The gradient is not itself the new weight.

**Gradient descent** writes `w_new = w - eta * dL/dw`. The positive number `eta` is the **learning rate**. It sets how far the write moves. A larger rate moves farther. A zero rate leaves `w` unchanged.

Work the rule with `w = 2`, `dL/dw = -6` and `eta = 0.1`. Then `w_new = 2 - 0.1 * (-6) = 2.6`. Subtracting a negative number increases `w`. If the gradient had been positive, the same rule would decrease `w`.

An **epoch** is one pass through the training examples. Training loss can fall for three epochs. That fact says the optimized training number decreased. It does not prove the model is better on unseen data, or ready to serve.

The common mistake is to treat the gradient as the update, or to read a falling training loss as a serving result. The next picture starts from weight 2 and gradient -6. Move the learning rate and watch the new weight.

The check asks what a falling training loss proves, which way `w` moves when the gradient is negative, or for the numeric `w_new`. Apply the subtraction rule. Do not replace `w` by the learning rate.

Sources, reviewed 20 Dec 2026: Goodfellow, Bengio and Courville (2016), chapters 4 and 6. Numeric examples are original.

<!-- visual: sgd-step -->
