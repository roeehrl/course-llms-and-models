# A tiny next-token model you can run

This lab is one decoder step. A **decoder** here is the next-token model from the last two lessons. The step is **inference**: the matrices stay fixed. No weight is written.

Build a **query** from the last prompt token. Build a **key** and a **value** for every prompt position. The query may read those prompt positions. It may not read past the prompt.

Run scaled dot-product attention: score each key, divide by `sqrt(d_k)`, turn scores into weights, and mix the values. Then apply the output **projection**, a matrix that turns the mixed vector into logits. Each logit is one score for one vocabulary ID.

**Greedy** selection returns the index of the maximum logit. If logits are `[0.2, 1.5, 1.5]`, the maximum is `1.5` and the smallest index that attains it is `1`. Return logits rounded to 4 decimals, and that greedy ID.

The common mistake is to use the first token as the query, to skip the scale, or to break a tie by a later index. The contract says the last token is the query, the scale is required, and a tie keeps the smallest index.

The first picture steps through prompt tokens, the attention mix, the logits, and the greedy next ID. It is a forward pass. No box writes a weight.

The lab check grades the returned logits and next ID on hidden prompts. Implement the same order: query from the last token, causal keys and values, scaled attention, projection, then greedy choice.

<!-- visual: decoder-step -->

## What a wrong contract looks like

Scaled attention divides raw dots by `sqrt(d_k)`. If `d_k = 4` and a raw dot is `2`, the scaled score is `2 / 2 = 1`. Using the raw dot `2` as the score is a different program. Hidden cases fail a missing scale.

A read past the prompt is also a different program. Training or serving that peeks at a future token is not the causal forward step. The lab gives only the prompt.

**Temperature** rescales logits before a decode choice. It does not multiply stored weights. A generate function that multiplies every weight by `0.99` after each token has written the parameters. Ordinary serving must leave weights fixed.

A **gradient** is the claimed change of the loss when one weight moves a little. A **finite-difference** check nudges that weight by a small `h` and recomputes the loss.

It then compares `(L_new - L_old) / h` with the claimed gradient. If `h = 0.001` and the loss rises by `0.002`, the measured slope is `2`.

If that measured slope disagrees with the backward gradient, the backward pass or the loss is not the function you think it is. The common mistake is to trust the forward pass and ignore the failed check.

The next picture lets you choose a broken contract: missing scale, a read past the prompt, or a weight write during generate. Each one fails a different hidden case.

The review check names one of those breaks. The code check still expects the causal forward step, fixed weights, and the smallest index on a tie.

Sources, reviewed 20 Dec 2026: Vaswani et al. (2017); finite-difference advice from Goodfellow, Bengio and Courville (2016). The lab interface is original.

<!-- visual: decoder-contract -->
