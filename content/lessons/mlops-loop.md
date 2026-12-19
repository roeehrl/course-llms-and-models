# The MLOps loop: data, experiments, deploy, watch, fail

A model that trained once is not a system. Version the data and tokenizer. Record the experiment. Save a tested checkpoint. Evaluate on a frozen split. Deploy a named checkpoint. Monitor. Fail closed.

If the new replica is worse, roll back. Do not leave a broken deploy in place while you debate the cause.

<!-- visual: mlops-loop-map -->

## Facts first, guesses later

Write the measured numbers first. An error-rate split across replica groups is a fact. “The tokenizer must have changed” is a hypothesis until the hashes are compared.

Keep computed, submitted, accepted and credited as separate records. Finishing this path is practice, not a certificate.

Sources, reviewed 20 Dec 2026: Sculley et al. (2015); Breck et al. (2017); Hoffmann et al. (2022). The incident table is invented teaching material, not a real outage.

<!-- visual: incident-facts -->
