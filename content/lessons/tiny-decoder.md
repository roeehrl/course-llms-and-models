# A tiny next-token model you can run

This lab is one decoder step. It is inference, so the matrices stay fixed. Build a **query** from the last prompt token, and a **key** and **value** for every prompt position.

Run the scaled attention from the previous lesson, then project the mix to one logit per vocabulary ID.

Return the logits rounded to 4 decimals, and the greedy next ID. **Greedy** means the smallest index that attains the maximum logit. A tie is broken by that smallest index, not by a random choice. No step in this contract writes a weight.

The first picture steps through prompt tokens, the attention mix, the logits, and the greedy next ID. It is a forward pass. No box writes a weight.

<!-- visual: decoder-step -->

## What a wrong contract looks like

Scaled attention divides by `sqrt(d_k)`. A missing scale, a read past the prompt, or a generate path that edits weights is a different program. Hidden cases fail those. Temperature rescales logits. It does not multiply the stored weights.

A **gradient** is the claimed change of the loss when one weight moves. A **finite-difference** check nudges that weight and recomputes the loss. If the measured change disagrees with the claimed gradient, the backward pass or the loss is wrong.

The next picture lets you choose each broken contract. Missing scale, a future read, and a weight write during generate are three different failures, and each one fails a different hidden case.

Sources, reviewed 20 Dec 2026: Vaswani et al. (2017); finite-difference advice from Goodfellow, Bengio and Courville (2016). The lab interface is original.

<!-- visual: decoder-contract -->
