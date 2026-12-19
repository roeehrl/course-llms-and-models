# A model is a parameterized program

A trained model is a program. Its behaviour is fixed by **parameters**: numbers the program reads and does not invent.

Inputs come from outside. **Activations** are the values computed on the way to a prediction. Ordinary inference leaves the parameters unchanged.

<!-- visual: affine-forward -->

## What an update actually writes

Training computes how the loss would change, then **writes** new parameter values. A request log, a cache, or a saved response is not that write.

Fine-tuning is the same update rule, started from parameters someone already learned.

Sources, reviewed 20 Dec 2026: Goodfellow, Bengio and Courville, *Deep Learning* (2016). The state ledger is original teaching.

<!-- visual: state-ledger -->
