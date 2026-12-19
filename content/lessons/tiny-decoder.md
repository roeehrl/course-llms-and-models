# A tiny next-token model you can run

This lab is one decoder step. Build a query from the last token, keys and values for every prompt position, run scaled attention, then project to logits.

Return logits rounded to 4 decimals, and the greedy next ID: the smallest index that attains the maximum. The matrices stay fixed.

<!-- visual: decoder-step -->

## What a wrong contract looks like

A missing `sqrt(d_k)`, a read past the prompt, or a generate path that edits weights is a different program. Hidden cases fail those.

A later finite-difference check nudges one weight and compares the loss change with the claimed gradient. Disagreement means the backward pass is wrong.

Sources, reviewed 20 Dec 2026: Vaswani et al. (2017); finite-difference advice from Goodfellow, Bengio and Courville (2016). The lab interface is original.

<!-- visual: decoder-contract -->
