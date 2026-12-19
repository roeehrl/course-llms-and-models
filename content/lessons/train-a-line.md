# Train, break and inspect a line

This lab trains the line from lesson 1, `prediction = w * x + b`, in standard-library Python. `solve(data)` receives lists `x` and `y`, plus starting `w`, `b`, learning rate `lr`, and the step count. A **target** `y` is the number the line should have predicted.

The **residual** is prediction minus target. The loss for the batch is the mean of half each squared residual. Each step uses the **mean** gradient of that loss, then writes both `w` and `b`. Return `w`, `b`, and the final loss, each `round(value, 4)`.

The first picture walks one worked step: `x = [0, 1]`, `y = [1, 3]`, start `w = 0`, `b = 0`, learning rate `0.1`. Step through predictions, residuals, mean gradients, and the write. The code pane highlights the same stage.

<!-- visual: line-train-step -->

## Break one thing and watch

A **learning rate** of zero must leave the start values unchanged, because the write multiplies the gradient by zero. The **bias** `b` shifts the line up or down. If the loop never updates `b`, the intercept cannot move, even when `w` changes.

The mean gradient divides the sum by the number of examples `n`. A summed gradient, without that divide, takes a step about `n` times larger. The loop can still look busy. The returned numbers show the break.

The sandbox has no NumPy, GPU, or network. Hidden cases check the update, not a printed trace. The next picture lets you choose each broken case and read what that run returns.

Sources, reviewed 20 Dec 2026: Baydin et al. (2018); Rumelhart, Hinton and Williams (1986). The one-feature lab is original.

<!-- visual: line-break-cases -->
