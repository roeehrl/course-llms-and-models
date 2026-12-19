# Tokens, IDs and next-token loss

Text reaches the model as **token IDs**: integers that name pieces of text. The **vocabulary** is the fixed list of those pieces. Its size is `V`. A **tokenizer** is the program that turns text into IDs and back.

The model looks up an **embedding** row for each ID. An embedding is a vector of numbers stored for that token. The network then emits **logits**, one score per vocabulary entry, at each position.

If every position emits a full vector, a batch of `B` sequences of length `T` produces `B * T * V` logits. With `B = 2`, `T = 4` and `V = 10`, that count is `2 * 4 * 10 = 80`.

**Next-token training** shifts the sequence by one. Position `t` predicts token `t + 1`. A sequence of `n` tokens gives `n - 1` targets. Five tokens give four targets. The last token has no later target inside that sequence.

The common mistake is to count one target per token, or to treat the lookup and the logit path as a weight update. Looking up an embedding and emitting logits is inference. No parameter has been written.

The first picture lets you set the sequence length. Each box is a token. The picture counts training pairs. It does not append generated tokens.

The check asks for a logit count, a target count, or a perplexity. Multiply `B`, `T` and `V` for the logits. Subtract one from the sequence length for the targets.

<!-- visual: token-shift -->

## Generation changes context, not weights

**Generation** chooses a token, appends it, and runs the model again. The **context** is the tokens the model can see for this request. Appending a token changes that context. It does not write the weights.

**Temperature** divides the logits before softmax. Above `1`, the distribution flattens, so sampling can pick a less likely token. **Greedy** decoding always takes the current maximum logit. Neither rule trains the model.

**Negative log likelihood**, or NLL, is the next-token loss `-ln(p)` averaged over the targets. **Perplexity** is `exp(mean_nll)` when that mean uses the natural log. If mean NLL is `ln(2)`, perplexity is `exp(ln(2)) = 2`.

A perplexity of `2` means the average target probability was `1/2`. Perplexity is not accuracy. Accuracy would count exact matches. Perplexity scores how much probability the model gave the true next tokens.

The common mistake is to say the weights moved because a new token appeared, or because temperature changed the samples. The gold weights can stay fixed while the bars flatten.

The next picture raises the temperature. The bars flatten. The weight boxes stay fixed. Greedy decode would still pick the current maximum.

The check asks which state changed during decode, what temperature above 1 does, what greedy decoding proves about the weights, or for a perplexity value. Generation changes context. It is not a training write.

Sources, reviewed 20 Dec 2026: Goodfellow, Bengio and Courville (2016); Vaswani et al. (2017). The counts in the checks are original.

<!-- visual: decode-not-train -->
