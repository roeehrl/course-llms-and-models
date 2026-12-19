# Evaluation is a different dataset

**Training loss** asks how well the model fit examples it was allowed to learn from. **Evaluation** asks about examples that were not used for updates. A lower training loss can come from memorizing the training rows.

The **train** split is the set used to update parameters. The **validation** split is held out from those updates and used to choose a checkpoint or a stopping point.

A **checkpoint** is a saved snapshot of the model. The **test** split is opened rarely, after those choices are frozen.

If training loss falls from `1.4` to `0.6` while validation loss rises from `1.5` to `1.9`, the model is fitting the training rows better and the held-out rows worse. That widening gap is the usual **overfitting** signal.

The common mistake is to keep the last epoch because its training loss is lowest. The checkpoint to keep is the one with the best validation loss, not the last training step.

The first picture moves the epoch. Training loss keeps falling. After epoch 3, validation loss rises. Read the two curves. The validation minimum is the checkpoint candidate.

An epoch is one pass through the training examples. A later epoch can have a lower training loss and a worse validation loss. Those two numbers answer different questions.

The check asks you to name that gap, to compute a held-out accuracy or mean loss, or to say what leaked when test scores chose the model. Evaluation uses data the updates did not see.

<!-- visual: train-val-gap -->

## Leakage is not the same as shift

**Accuracy** is the fraction of held-out examples the model gets right. If 18 of 20 examples are correct, accuracy is `18 / 20 = 0.9`. The **mean loss** of held-out losses `1`, `2` and `3` is `(1 + 2 + 3) / 3 = 2`.

**Leakage** means evaluation information reached training or selection. The same document in train and in validation is leakage. Choosing the checkpoint with the best test accuracy, then reporting that same test accuracy, is also leakage. Selection must use validation. Test reports a frozen candidate.

**Distribution shift** is different. The split can be clean, and later traffic can still differ from the measured data. Leakage is a protocol bug. Shift is a change in the data the model later sees.

If a validation set has 40 examples and 5 are removed as leaked duplicates, `40 - 5 = 35` examples remain. Report that count with any rate. A rate without its count hides how small the set became.

The common mistake is to call every bad score "shift", or to repair a leaked test score by reporting it anyway. First ask whether evaluation content reached training or selection.

The next picture steps through the three splits. Train updates parameters. Validation chooses the checkpoint. Test is opened after those choices are frozen.

The check asks for an accuracy, a mean loss, a remaining count, or which protocol failed. Compute the fraction. Keep leakage and shift as different problems.

Sources, reviewed 20 Dec 2026: Goodfellow, Bengio and Courville (2016), chapter 5; Sculley et al. (2015). The protocols in the checks are original.

<!-- visual: split-roles -->
