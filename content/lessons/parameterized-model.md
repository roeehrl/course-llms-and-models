# A model is a parameterized program

A trained model is a program. Its answers are fixed by **parameters**: stored numbers the program reads and does not invent. In the smallest useful model those numbers are a weight `w` and a bias `b`.

**Inference** means running that program on an input and returning a prediction. The values computed on the way are **activations**. The prediction is one activation. The input comes from outside. The parameters stay in memory.

The linear rule is `prediction = w * x + b`. With `w = 2`, `x = 3` and `b = 1`, the prediction is `2 * 3 + 1 = 7`. That arithmetic is inference. Nothing about `w` or `b` moved.

A common mistake is to treat any saved output as learning. A request log can grow during inference. The parameters can stay exactly where they were. Learning would require a later write to those parameters.

The first picture shows this rule. The blue box is the input `x`. The gold boxes are the parameters `w` and `b`. The green box is the prediction. Move the sliders and watch the green number change.

The check then asks for a prediction from new numbers, using the same rule. Substitute the given `w`, `x` and `b`. It also asks what a serving trace proves when the weights were not written. Inference ran. The parameters did not change.

<!-- visual: affine-forward -->

## What an update actually writes

**Loss** is a number that scores how wrong a prediction is. The **target** `y` is the number the model should have produced. The **residual** is prediction minus target. This course uses `L = (prediction - y)^2 / 2`.

Take prediction `5` and target `7`. The residual is `5 - 7 = -2`. The squared residual is `4`. The loss is `4 / 2 = 2`. A larger miss gives a larger loss. Computing the loss does not change `w` or `b`.

A **gradient** says how the loss would change if one parameter moved a little. It is a direction signal, not the new parameter. Training then **writes** new parameter values. **Fine-tuning** is that same write, started from parameters someone already learned.

The common mistake is to stop at `gradient_ready`. A job can compute the gradient and exit before any optimizer write. The sensitivities were computed. The parameters were not written. A saved response is the same kind of non-write.

The next picture steps through receive, forward, loss, gradient, and update. Only the update writes the gold parameter boxes. Earlier steps can store a loss or a gradient and still show the old `w` and `b`.

The check asks you to compute a loss from a prediction and a target, and to say what changed when a job exits after the gradient and before the write. Use the residual, then the squared residual divided by 2.

Sources, reviewed 20 Dec 2026: Goodfellow, Bengio and Courville, *Deep Learning* (2016). The state ledger is original teaching.

<!-- visual: state-ledger -->
