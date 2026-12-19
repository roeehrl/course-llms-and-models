# Checkpoints, failure and recovery

A **checkpoint** is a saved training snapshot. Weights are enough to serve. Resume usually also needs optimizer state and a data cursor.

This lab ignores unusable rows: missing weights, a null or non-finite loss, or a step that went backwards. Among usable rows, the lowest validation loss wins. A tie keeps the earlier step.

<!-- visual: checkpoint-scan -->

## Keep the evidence words separate

A metric was **computed**. A file was **submitted**. Storage **accepted** the bytes if the write completed. A later job **credited** that snapshot as the resume point.

None of those words means a person was paid, and none of them means the model is fit to serve. Restore a known good snapshot, not the last file on disk.

Sources, reviewed 20 Dec 2026: Breck et al. (2017). The lab recovery rule is original.

<!-- visual: evidence-states -->
