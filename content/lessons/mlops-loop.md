# The MLOps loop: data, experiments, deploy, watch, fail

A model that trained once is not a system. The loop that large teams actually run is:

1. Version the **data** and the tokenizer. A silent tokenizer change is a new model even if the weights file name did not change.
2. Record the **experiment**: code revision, data version, hyperparameters, seed, and the metric that selected the checkpoint.
3. Save **checkpoints** with a recovery rule you have tested.
4. **Evaluate** on a frozen split, then decide whether the candidate may be served.
5. **Deploy** a named checkpoint to named replicas.
6. **Monitor** request rate, latency, error rate, and a quality signal that is not only the training loss.
7. **Fail closed**: if the new replica is worse, roll back to the previous checkpoint. Do not leave a broken deploy in place while you debate the cause.

Sculley et al. (2015) describe the hidden debt around this loop: undeclared consumers, data dependencies, and feedback loops. Breck et al. (2017) turn production readiness into tests: data tests, model tests, infrastructure tests and monitoring tests. A crash course cannot replace those tests. It can stop you from skipping the loop.

## Incidents keep facts separate from guesses

Write the measured facts first. Example: at 14:02 UTC the error rate on replica group B rose from 0.4% to 6.1%; replica group A, still on the previous checkpoint, stayed at 0.5%; the new checkpoint’s validation NLL had been 1.31 against 1.18 for the previous one. Those are computed or logged numbers. “The tokenizer must have changed” is a hypothesis until someone compares the tokenizer hashes. “Users are unhappy” is not a metric.

Also keep work states separate. A job **computed** a gradient. A worker **submitted** a checkpoint. Storage **accepted** the bytes. The controller **credited** that checkpoint as current. A vendor invoice, if any, is a different record. Do not treat a successful upload as a successful deploy, or a successful deploy as evidence that quality held.

This last episode has no code gate. The numeric family computes a rate, a delta or a remaining rollback target from a short incident table. The second family asks which statement is still only a hypothesis.

Finishing this path is practice. It is not a certificate, and it is not a claim that you can run a production cluster unsupervised.

Source notes, reviewed 19 Dec 2026: Sculley et al. (2015); Breck et al. (2017); compute-optimal training context from Hoffmann et al. (2022). The incident table is invented teaching material, not a real outage.
