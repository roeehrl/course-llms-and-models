# Train, break and inspect a line

This lab trains `prediction = w * x + b` in standard-library Python. `solve(data)` receives `x`, `y`, `w`, `b`, `lr` and `steps`.

Each step uses the **mean** gradient of half the mean squared residual, then writes both `w` and `b`. Return `w`, `b` and the final loss, each `round(value, 4)`.

<!-- visual: line-train-step -->

## Break one thing and watch

A zero learning rate must leave the start values unchanged. A missing bias update cannot shift the line. A summed gradient, without the divide by `n`, takes a larger step.

The sandbox has no NumPy, GPU or network. Hidden cases check the update, not a printed trace.

Sources, reviewed 20 Dec 2026: Baydin et al. (2018); Rumelhart, Hinton and Williams (1986). The one-feature lab is original.

<!-- visual: line-break-cases -->
