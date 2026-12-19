# Evaluation is a different dataset

**Training loss** asks how well the model fit examples it was allowed to learn from. **Evaluation** asks about examples that were not used for updates. A lower training loss can come from memorizing the training rows. It is not yet evidence about new data.

The **train** split updates parameters. The **validation** split chooses checkpoints and stopping points. The **test** split is opened rarely, after those choices are frozen. Using test scores to pick the checkpoint spends the test answers on selection.

The first picture moves the epoch. Training loss keeps falling. After epoch 3, validation loss rises. That widening gap is the usual **overfitting** signal: training fit improves while held-out loss gets worse. Keep the checkpoint at the validation minimum, not the last epoch.

<!-- visual: train-val-gap -->

## Leakage is not the same as shift

**Leakage** means evaluation information reached training or selection. The same document in train and validation is leakage, because the model can be scored on text it already saw. Choosing a checkpoint by test accuracy, then reporting that same accuracy, is also leakage.

**Distribution shift** is different. The split can be clean, and later traffic can still differ from the data you measured. Report the count with the rate. Accuracy is correct examples divided by the held-out count, so `18 / 20` is `0.9`.

After removing 5 leaked duplicates from 40 validation examples, 35 remain.

The next picture steps through the three splits. Train updates parameters. Validation chooses the checkpoint. Test is opened after those choices are frozen.

Sources, reviewed 20 Dec 2026: Goodfellow, Bengio and Courville (2016), chapter 5; Sculley et al. (2015). The protocols in the checks are original.

<!-- visual: split-roles -->
