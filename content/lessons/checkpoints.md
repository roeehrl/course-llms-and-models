# Checkpoints, failure and recovery

A **checkpoint** is a saved snapshot of training state: usually parameters, optimizer state, step number, and enough random-generator or data-loader state to resume without silently skipping or repeating a batch. Saving only the weights is enough for inference. It is not always enough to resume training, because Adam’s moments and the data cursor also affect the next update.

This lab gives you a run log. `data["checkpoints"]` is a list of objects with `step`, `train_loss`, `val_loss` and `weights`. Some rows are unusable: a missing weight list, a null or non-finite loss, or a step that went backwards. `solve` must ignore unusable rows and return:

- `best_step`: the usable step with the lowest validation loss; if two share that loss, the earlier step
- `best_val_loss`: that validation loss
- `weights`: those weights
- `usable`: how many rows were usable

That is the recovery rule this course uses. It is a policy, not a law of nature. A production system might also require a matching data version and optimizer state. The point is to make the rule explicit, apply it, and refuse a checkpoint that cannot be loaded.

## Break and recover

A run can fail after a good checkpoint: a NaN loss, a diverging learning rate, a full disk, a killed worker. Recovery means loading a known good snapshot and continuing, not hoping the last file on disk is good. If the last file is the diverged state, restoring it repeats the failure.

Distinguish the evidence states. A metric was **computed**. A checkpoint was **submitted** to storage. Storage **accepted** it if the write completed. A later job **credited** that checkpoint as the resume point. None of those words means a person was paid, and none of them means the model is fit to serve.

The second family asks which recovery action is justified by a given log.

Source notes, reviewed 19 Dec 2026: checkpoint and resume practice is production ML engineering; the readiness rubric in Breck et al. (2017) treats monitoring and rollback as first-class. The lab rule is original.
