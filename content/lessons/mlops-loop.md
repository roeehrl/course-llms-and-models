# The MLOps loop: data, experiments, deploy, watch, fail

A model that trained once is not a system. The **MLOps loop** is the repeated path around that model: version the data, record the experiment, save a checkpoint, evaluate, deploy, monitor, and recover.

Version the **tokenizer**, the program that turns text into token IDs. A tokenizer change can alter every input even when the weights look familiar. Record which data and which tokenizer the experiment used.

A **checkpoint** is a saved snapshot. Evaluate it on a **frozen** split: a held-out set whose examples and scoring rule are not changed to improve the number. Deploy a named checkpoint, not "whatever file is newest".

**Validation NLL** is the average next-token loss on that validation split. If the new checkpoint has NLL `1.31` and the previous one has `1.18`, the increase is `1.31 - 1.18 = 0.13`. A higher NLL is worse.

**Fail closed** means that if monitoring shows the new replica is worse, roll back to the previous checkpoint first. Do not leave the worse replica in place while you debate the cause. A successful upload is not a successful deploy.

The common mistake is to treat a finished training job as a finished system. The first picture steps through data, experiment, checkpoint, evaluate, deploy, monitor, and roll back. A later stage does not rewrite an earlier record.

The check asks for an NLL difference, an error rate, or what fail-closed deployment does first. Subtract the two NLL values. Roll back before debugging.

<!-- visual: mlops-loop-map -->

## Facts first, guesses later

Write the measured numbers first. An **error rate** is errors divided by requests. If an incident table shows 61 errors in 1000 requests, the rate is `61 / 1000 = 0.061`, which is `6.1` percent.

A **percentage point** is a difference of rates, not a percent of a percent. Group B at `6.1` percent and group A at `0.5` percent differ by `6.1 - 0.5 = 5.6` percentage points.

A split in error rate across replica groups is a **fact** when the table measured it. "The tokenizer must have changed" is a **hypothesis** until the tokenizer hashes are compared.

A **hash** is a fingerprint of the tokenizer files. Matching hashes reject that hypothesis. A guess is not a measurement.

Keep the evidence words separate. Storage **accepted** a checkpoint when the write completed. A controller **credited** it when that checkpoint was later marked current. Accepted then credited is two events. Neither word means a person was paid.

The common mistake is to publish the cause before the measurement. The next picture steps through an invented incident table. Error rates and validation NLL are measured. The tokenizer claim stays a hypothesis. Fail closed rolls back the worse replica.

The check asks for an error rate, a percentage-point gap, which sentence is still a hypothesis, which pair of evidence words matches two events, or what fail closed does first.

Sources, reviewed 20 Dec 2026: Sculley et al. (2015); Breck et al. (2017); Hoffmann et al. (2022). The incident table is invented teaching material, not a real outage.

<!-- visual: incident-facts -->
