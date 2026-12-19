# Train, break and inspect a line

You will now train a one-feature linear model in ordinary Python. The sandbox gives you `solve(data)`. `data` holds lists `x` and `y`, starting values `w` and `b`, a learning rate `lr`, and a step count `steps`. For each step, compute the mean gradient of

```text
L = (1 / (2n)) * sum_i (w * x_i + b - y_i)^2
```

then write `w = w - lr * dL/dw` and `b = b - lr * dL/db`. Return `w`, `b` and the final loss, each rounded with Python `round(value, 4)`.

On `x = [0, 1]`, `y = [1, 3]`, start `w = 0`, `b = 0`, `lr = 0.1`, one step:

- predictions are `0` and `0`
- residuals are `-1` and `-3`
- `dL/dw = ((-1)*0 + (-3)*1) / 2 = -1.5`
- `dL/db = (-1 + -3) / 2 = -2`
- `w` becomes `0.15`, `b` becomes `0.2`

Do that arithmetic before you trust a loop. A loop that updates `w` from a stale prediction, or that forgets to divide by `n`, will fit a different model.

## Break it on purpose

After the first passing run, change one thing and watch the loss: set `lr` to `0`, set `lr` large enough to diverge, or drop the bias update. Those experiments belong in your own interpreter. The graded task only accepts a correct `solve`. The second family asks you to name the bug in a short description of broken training code.

The sandbox runs standard-library Python only. There is no NumPy, no GPU and no network. That is enough to train this model, and enough to see a wrong update fail hidden cases.

Source notes, reviewed 19 Dec 2026: reverse-mode accumulation of a scalar loss is the method surveyed by Baydin et al. (2018) and introduced for multilayer networks by Rumelhart, Hinton and Williams (1986). The one-feature lab is original.
