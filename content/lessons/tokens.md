# Tokens, IDs and next-token loss

Text reaches the model as **token IDs**. The model looks up an embedding row, emits logits, and a decode rule picks an ID. That path alone does not update a parameter.

A batch of `B` sequences of length `T` and vocabulary `V` produces `B * T * V` logits if every position emits a full vector. Next-token training shifts by one, so `n` tokens give `n - 1` targets.

<!-- visual: token-shift -->

## Generation changes context, not weights

Appending a chosen token changes the request context. Temperature rescales logits before softmax. Greedy decoding always takes the current maximum. None of those rules trains the model.

Perplexity is `exp(mean_nll)` for a natural log. It is not accuracy.

Sources, reviewed 20 Dec 2026: Goodfellow, Bengio and Courville (2016); Vaswani et al. (2017). The counts in the checks are original.

<!-- visual: decode-not-train -->
