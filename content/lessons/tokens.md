# Tokens, IDs and next-token loss

Text reaches the model as **token IDs**: integers that name pieces of text in a fixed vocabulary. The model looks up an **embedding** row for each ID, runs the network, and emits logits. A decode rule then picks an ID. That path does not update a parameter.

A batch of `B` sequences of length `T` and vocabulary size `V` produces `B * T * V` logits if every position emits a full vector.

**Next-token training** shifts by one, so position `t` predicts token `t + 1`. A sequence of `n` tokens gives `n - 1` targets.

The first picture lets you set the sequence length. Each box is a token. The last token has no later target inside that sequence, which is why the target count is one less than the length.

<!-- visual: token-shift -->

## Generation changes context, not weights

**Generation** appends a chosen token and runs the model again. That changes the request context. It does not write the weights. **Temperature** divides the logits before softmax. Above 1, the distribution flattens, so sampling can pick a less likely token.

**Greedy** decoding always takes the current maximum logit. Neither rule trains the model.

**Negative log likelihood**, or NLL, is the next-token loss `-ln(p)` averaged over the targets. **Perplexity** is `exp(mean_nll)` when that mean uses the natural log. It is not accuracy. A perplexity of 2 means the average target probability was `1/2`.

The next picture raises the temperature. The bars flatten, and the gold weight boxes stay fixed. Greedy decode would still pick the current maximum, and neither choice trains the model.

Sources, reviewed 20 Dec 2026: Goodfellow, Bengio and Courville (2016); Vaswani et al. (2017). The counts in the checks are original.

<!-- visual: decode-not-train -->
