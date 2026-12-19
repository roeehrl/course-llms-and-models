# Evaluation is a different dataset

Training loss answers one question: how well did the model fit the examples it was allowed to learn from? Evaluation asks how it behaves on examples that were not used for updates. The usual split is **train**, **validation** and **test**. Train updates parameters. Validation chooses checkpoints, learning rates and stopping points. Test is opened rarely, after those choices are frozen. Using the test set to pick a checkpoint leaks the test answers into the selection. The reported test number is then too optimistic.

Accuracy on a classification set is `correct / n`. Mean loss is the average per-example loss. Report the count with the rate. `18 / 20` is `0.9`. `18` alone is not a rate. If a validation set has 40 examples and mean NLL `1.2`, that mean is a computed statistic of those 40 examples. It is not a guarantee about the next 40.

## Leakage and shift

Leakage happens when information from evaluation examples reaches training or selection. Duplicate documents that straddle the split, a tokenizer fitted on the whole corpus including test, or a feature that encodes the label, all leak. Distribution shift is different: the split can be clean and the later traffic can still differ from the training mix. A clean held-out score does not prove production quality.

Overfitting is a gap: training loss keeps falling while validation loss rises or stalls. The remedy is not to hide the validation curve. Stop, restore an earlier checkpoint, or change capacity, data or regularization, then measure again.

The numeric family asks for an accuracy, a mean, or a held-out count after a stated filter. The second family asks whether a described protocol leaked or used the wrong split.

Source notes, reviewed 19 Dec 2026: train/validation/test discipline and overfitting follow Goodfellow, Bengio and Courville (2016), chapter 5. Production leakage and feedback loops are discussed by Sculley et al. (2015). The protocols in the checks are original.
