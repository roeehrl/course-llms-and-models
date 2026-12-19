# Checkpoints, failure and recovery

A **checkpoint** is a saved training snapshot. The **weights** are the parameters used to make predictions. Weights are enough to serve. Serving does not need the training machinery.

Resuming training usually also needs **optimizer state**. For **Adam**, that state includes moment buffers that remember recent gradients. A **data cursor** says which examples come next. Without those, a resumed run is not the same run.

This lab scans checkpoint rows. A row is **unusable** if weights are missing, a train or validation loss is null, a loss is non-finite, or the step went backwards.

**Non-finite** means a value such as **NaN**, which is not an ordinary number. **Null** means the loss was not recorded.

Among usable rows, the lowest validation loss wins. If step 1 has validation loss `1.4` and step 2 has `1.1`, step 2 wins. If two usable rows tie, keep the earlier step. A later step number is not evidence that the file can be loaded.

The common mistake is to resume from the newest file. If the latest validation loss is NaN and an earlier checkpoint is finite, refuse the NaN row and restore the usable earlier snapshot.

The first picture steps through four saved rows. One row is missing a validation loss and is unusable. Among the usable rows, the lowest validation loss is the earlier good step.

The lab check returns `best_step`, `best_val_loss`, `weights`, and the usable count. The review check asks what recovery should do with a NaN latest file, or what resume needs beyond the weights.

<!-- visual: checkpoint-scan -->

## Keep the evidence words separate

A metric was **computed** when a job produced the number. A file was **submitted** when someone offered it to storage. Storage **accepted** the bytes if the write completed. A later job **credited** that snapshot when it chose the snapshot as the resume point.

Each word supports only its own event. If storage accepted an upload, the bytes were stored. That does not prove the checkpoint is the credited resume point. It does not prove the model is fit to serve. It does not prove anyone was paid.

Suppose step 4 was submitted and storage accepted it, but the credited resume point is still step 2. Recovery should restore step 2. The accepted upload is a storage fact, not a selection fact.

The common mistake is to read "accepted" as "deployed" or "best". Restore a known good snapshot whose validation loss is finite. Do not serve a checkpoint only because the write completed.

The next picture steps through the four evidence words. Read what each word supports before treating a log line as a resume, a deploy, or a payment.

The check asks what an accepted upload proves, or what Adam resume needs besides weights. Accepted means the bytes were stored. Resume usually also needs optimizer state and a data cursor.

Sources, reviewed 20 Dec 2026: Breck et al. (2017). The lab recovery rule is original.

<!-- visual: evidence-states -->
