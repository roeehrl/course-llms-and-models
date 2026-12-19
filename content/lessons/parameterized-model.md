# A model is a parameterized program

A trained model is not a database of answers. It is a program whose behaviour is fixed by **parameters**: numbers the program reads and never invents on its own. Inputs come from outside. Parameters stay in memory. **Activations** are the intermediate values the program computes on the way to a prediction. During ordinary inference the parameters do not change. Training is the separate process that changes them.

Start with the smallest useful program. One input `x`, one weight `w`, one bias `b`:

```text
prediction = w * x + b
```

With `w = 1.5`, `x = 4` and `b = -1`, the prediction is `1.5 * 4 - 1 = 5`. That arithmetic is inference. Nothing about `w` or `b` moved. If the target is `y = 7`, the residual is `5 - 7 = -2`. A common scalar loss is half the squared residual, `L = (prediction - y)^2 / 2`. Here `L = 2`. The loss is a number the training loop will later try to reduce. Computing it is not yet an update.

Keep a state ledger. After inference you still have the same `w` and `b`. The prediction, residual and loss are new activations. A request log can grow. A cache can grow. Neither of those events is learning. Learning requires a target-dependent objective and an actual change to trainable parameters.

## What does and does not count as training

Training adds three later steps: compute how the loss would change if each parameter changed, use that sensitivity to choose new parameter values, then write the new values back. Fine-tuning is training that starts from parameters someone already learned. It is not a different kind of mathematics.

A serving trace such as `request_received`, `tokens_created`, `forward_done`, `response_saved` supports execution and a saved output. It does not support a weight update. Adding `gradient_ready` supports gradient computation. It still does not support an optimizer step. Ask which stored numbers changed, and why.

The checks for this episode ask you to compute a prediction or a loss on new numbers, and to say which state actually changed. Recognition of the word “training” is not enough: you have to produce the number or the distinction yourself.

Source notes, reviewed 19 Dec 2026: the split between a parameterized predictor and a learning rule is the classical supervised-learning setup in Goodfellow, Bengio and Courville, *Deep Learning* (2016). The four-step ledger used here is original teaching, not a quotation from that book.
