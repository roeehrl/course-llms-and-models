# Train, break and inspect a line

This lab trains the line `prediction = w * x + b` in standard-library Python. `solve(data)` receives lists `x` and `y`, the starting `w` and `b`, the learning rate `lr`, and the number of steps. A **target** `y` is the value the line should have predicted.

The **residual** for one example is prediction minus target. The batch loss is `L = (1 / (2n)) * sum (w * x_i + b - y_i)^2`, where `n` is the number of examples.

The `1/2` matches the loss from lesson 1. The divide by `n` makes the loss a mean.

Each step computes the **mean gradient** of that loss for `w` and for `b`, then writes `w = w - lr * dL/dw` and `b = b - lr * dL/db`. Return `w`, `b`, and the final loss, each rounded with `round(value, 4)`.

Work one start. Let `x = [0, 1]`, `y = [1, 3]`, `w = 0`, `b = 0`. Both predictions are 0. The residuals are `-1` and `-3`. The mean gradients of this loss are `-1.5` for `w` and `-2` for `b`.

With learning rate `0.1`, the write stores `w = 0.15` and `b = 0.2`. The common mistake is to update from a single example and call that the batch step, or to forget to update `b`.

The first picture walks that worked step: predictions, residuals, mean gradients, and the write. The code pane highlights the same stage. Step through it before you write the loop.

The check is the lab itself. Hidden cases change the data and the step count. They grade the returned `w`, `b`, and loss, not a printed trace. The sandbox has no NumPy, GPU, or network.

<!-- visual: line-train-step -->

## Break one thing and watch

A learning rate of `0` must leave the start values unchanged. The write multiplies the gradient by `lr`, so `lr = 0` adds nothing. The returned loss is the loss at those starting values, not an error and not a reset to `w = 1`.

The **bias** `b` shifts the whole line up or down. The **intercept** is the prediction when `x = 0`, which is `b` in this model.

If the loop updates `w` and never updates `b`, the intercept stays at its start value. The line can tilt. It cannot shift.

The mean gradient divides the summed per-example gradients by `n`. If `n = 4` and the code applies the sum, the step is about 4 times larger than the mean-gradient step. The loop can still print a falling loss and be the wrong rule.

The common mistake is to treat a busy loop as a correct loop. Check three things: a zero learning rate changes nothing, both `w` and `b` are written, and the gradient is a mean.

The next picture lets you choose each broken case. Read what that run returns: unchanged start values, a frozen bias, or a step scaled by `n`.

The review check describes one of those breaks. Name the failed contract. The code check still expects the correct mean-gradient update, including the zero learning rate case.

Sources, reviewed 20 Dec 2026: Baydin et al. (2018); Rumelhart, Hinton and Williams (1986). The one-feature lab is original.

<!-- visual: line-break-cases -->
