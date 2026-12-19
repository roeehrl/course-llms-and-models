# Loss, softmax and one update

A language model first emits **logits**: raw scores, one per class, before they become probabilities. **Softmax** turns those scores into probabilities that are positive and sum to 1. Equal logits give equal probabilities. Adding the same constant to every logit leaves softmax unchanged.

The training loss for the true class is `-ln(p)`, where `p` is the probability softmax gave that class and `ln` is the natural log. Lower probability on the true class means higher loss. The loss is the score the update will try to reduce.

The first picture keeps the first logit at 0 and lets you move the second logit. The bars and the plot show the two softmax probabilities. A larger gap puts more mass on the larger logit, and the two probabilities still sum to 1.

<!-- visual: softmax-gap -->

## One gradient-descent write

The **gradient** `dL/dw` is a direction signal. It says how the loss `L` would change if the weight `w` moved a little. It is not itself the new weight. Computing the gradient is a separate step from writing the parameter.

**Gradient descent** then writes `w_new = w - eta * dL/dw`. The positive number `eta` is the **learning rate**: how far the write moves. If the gradient is negative, subtracting it increases `w`.

A lower training loss says that optimized number moved. It does not yet say the model is better on unseen data.

The next picture starts from weight 2 and gradient -6. Move the learning rate. The new weight is `2 - eta * (-6)`. A larger rate moves farther, and the gradient itself stays -6.

Sources, reviewed 20 Dec 2026: Goodfellow, Bengio and Courville (2016), chapters 4 and 6. Numeric examples are original.

<!-- visual: sgd-step -->
