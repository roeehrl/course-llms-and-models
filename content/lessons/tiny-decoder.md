# A tiny next-token model you can run

This lab is a complete, tiny decoder step in standard-library Python. `data` contains:

- `tokens`: a list of integer IDs
- `embeddings`: a table, one vector per vocabulary ID
- `w_query`, `w_key`, `w_value`: square matrices
- `w_out`: a matrix from model width to vocabulary size

For the last position, build a query from that token’s embedding, build keys and values for every position up to and including the last one, run scaled dot-product attention, then multiply the attention output by `w_out` to get logits. Return the logits rounded with `round(value, 4)`, and the greedy next ID: the smallest index whose logit equals the maximum.

This is inference. The matrices do not change. If your attention forgets `sqrt(d_k)`, or reads a future token that is not in this prompt, hidden cases fail.

## What “train a small model” means here

A full training job would repeat: forward, loss against the true next ID, backward, update. The sandbox time limit is a few seconds, so the graded task is the forward step you must get right before any update can be trusted. After the checks, you can add a loss and a finite-difference gradient in your own interpreter: nudge one weight, recompute the loss, and compare `(L_plus - L) / epsilon` with the gradient you believe. If those disagree, the backward pass is wrong even when the forward pass looks plausible.

The second family asks you to name the first broken contract in a short decoder description: missing scale, missing causal bound, or a claimed weight update during generate.

Source notes, reviewed 19 Dec 2026: the decoder step follows Vaswani et al. (2017). Finite-difference checks follow the numerical-gradient advice in Goodfellow, Bengio and Courville (2016). The lab interface is original.
