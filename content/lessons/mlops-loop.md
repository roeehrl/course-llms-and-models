# The MLOps loop: data, experiments, deploy, watch, fail

A model that trained once is not a system. The **MLOps loop** is the repeated path around that model. Version the data and the **tokenizer**, the program that turns text into token IDs.

Record the experiment. Save a tested checkpoint. Evaluate on a frozen split. Deploy a named checkpoint. Monitor the live error rate. Fail closed.

**Fail closed** means that if the new replica is worse, roll back to the previous checkpoint first. Do not leave a broken deploy in place while you debate the cause. A successful upload is not a successful deploy.

Validation NLL is one number you can compare across checkpoints, such as `1.31 - 1.18 = 0.13`.

The first picture steps through data, experiment, checkpoint, evaluate, deploy, monitor, and roll back. A later stage does not rewrite the evidence from an earlier one.

<!-- visual: mlops-loop-map -->

## Facts first, guesses later

Write the measured numbers first. An error rate is errors divided by requests, so 61 errors in 1000 requests is 6.1 percent. The gap from 0.5 percent to 6.1 percent is 5.6 percentage points. An error-rate split across replica groups is a fact.

"The tokenizer must have changed" is a **hypothesis** until the tokenizer hashes are compared. A hash is a fingerprint of the tokenizer files. Keep computed, submitted, accepted, and credited as separate records. Accepted means storage wrote the bytes. Credited means a controller later marked that checkpoint current.

Finishing this path is practice, not a certificate.

The next picture steps through an invented incident table. Error rates and validation NLL are measured. The tokenizer claim stays a hypothesis until the hashes are compared. Fail closed rolls back the worse replica.

Sources, reviewed 20 Dec 2026: Sculley et al. (2015); Breck et al. (2017); Hoffmann et al. (2022). The incident table is invented teaching material, not a real outage.

<!-- visual: incident-facts -->
