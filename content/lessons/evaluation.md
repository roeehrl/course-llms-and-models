# Evaluation is a different dataset

Training loss asks how well the model fit examples it was allowed to learn from. Evaluation asks about examples that were not used for updates.

Train updates parameters. Validation chooses checkpoints and stopping points. Test is opened rarely, after those choices are frozen.

<!-- visual: train-val-gap -->

## Leakage is not the same as shift

Leakage means evaluation information reached training or selection. A duplicated document across the split is leakage.

Distribution shift is different: the split can be clean and later traffic can still differ. Report the count with the rate. `18 / 20` is `0.9`.

Sources, reviewed 20 Dec 2026: Goodfellow, Bengio and Courville (2016), chapter 5; Sculley et al. (2015). The protocols in the checks are original.

<!-- visual: split-roles -->
