# Loss, softmax and one update

A language model emits **logits**. Softmax turns those scores into probabilities that sum to 1. Equal logits give equal probabilities.

The loss of the true class is `-ln(p)`. Lower probability on the true class means higher loss. Adding the same constant to every logit leaves softmax unchanged.

<!-- visual: softmax-gap -->

## One gradient-descent write

The gradient is a direction signal. Gradient descent then writes `w_new = w - eta * dL/dw`.

A lower training loss says the optimized number moved. It does not yet say the model is better on unseen data.

Sources, reviewed 20 Dec 2026: Goodfellow, Bengio and Courville (2016), chapters 4 and 6. Numeric examples are original.

<!-- visual: sgd-step -->
