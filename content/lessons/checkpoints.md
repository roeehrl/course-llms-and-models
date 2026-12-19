# Checkpoints, failure and recovery

A **checkpoint** is a saved training snapshot. The **weights** are enough to serve predictions. Resuming training usually also needs **optimizer state**, such as Adam's moment buffers, and a **data cursor** for the next examples. Without those, a resumed run is not the same run.

This lab ignores unusable rows: missing weights, a null or non-finite loss, or a step that went backwards. **Non-finite** means a value such as NaN, which is not an ordinary number. Among usable rows, the lowest validation loss wins. A tie keeps the earlier step.

Recovery restores that usable snapshot, not the last file on disk.

The first picture steps through four saved rows. One row has a missing validation loss and is unusable. Among the usable rows, the lowest validation loss is the earlier good step.

<!-- visual: checkpoint-scan -->

## Keep the evidence words separate

A metric was **computed**. A file was **submitted**. Storage **accepted** the bytes if the write completed. A later job **credited** that snapshot as the resume point. Each word supports only its own event. A later word is not implied by an earlier one.

None of those words means a person was paid, and none of them means the model is fit to serve. An upload that storage accepted can still be the wrong snapshot. Restore a known good checkpoint whose validation loss is finite.

The next picture steps through the four evidence words. Read what each word supports before treating a log line as a deploy or a payment.

Sources, reviewed 20 Dec 2026: Breck et al. (2017). The lab recovery rule is original.

<!-- visual: evidence-states -->
