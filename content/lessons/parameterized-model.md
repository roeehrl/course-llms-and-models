# A model is a parameterized program

A trained model is a program whose behaviour comes from **parameters**. Parameters are stored numbers, such as a weight `w` and a bias `b`. The program reads them. It does not invent them while it answers a request.

**Inference** means running that program to get a prediction. The values computed on the way to the prediction are **activations**. Ordinary inference leaves the parameters unchanged, so the next request uses the same numbers.

The first picture is one linear prediction, `prediction = w * x + b`. Move the sliders. The green box is the activation. Moving a slider is inference arithmetic. It does not train the model.

<!-- visual: affine-forward -->

## What an update actually writes

**Loss** is a number that scores how wrong a prediction is. For one example this course uses `L = (prediction - y)^2 / 2`, where `y` is the target. A larger miss gives a larger loss, which is why training needs the score.

A **gradient** says how that loss would change if a parameter moved a little. The update then **writes** new parameter values. A log, a cache, or a saved response is not that write. Fine-tuning uses the same write, starting from parameters someone already learned.

The next picture steps through receive, forward, loss, gradient, and update. Only the update writes the gold parameter boxes. Earlier steps can create a loss or a gradient and still leave `w` and `b` unchanged.

Sources, reviewed 20 Dec 2026: Goodfellow, Bengio and Courville, *Deep Learning* (2016). The state ledger is original teaching.

<!-- visual: state-ledger -->
