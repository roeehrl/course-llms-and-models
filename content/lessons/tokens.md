# Tokens, IDs and next-token loss

Text reaches a language model as **token IDs**, not as characters the matrix multiply can read directly. A tokenizer maps a string to a sequence of integers in `0 .. vocab_size-1`. The model looks up an embedding row for each ID, runs the network, and produces logits for the next ID. Decoding maps a chosen ID back to text. Generation samples or argmaxes those logits. None of that, by itself, updates a parameter.

If the vocabulary has `V` entries, the last linear layer maps a hidden vector of width `d` to `V` logits. That layer alone has `d * V` weights, plus `V` biases if the implementation keeps them. A batch of `B` sequences of length `T` produces `B * T * V` logits. Next-token training usually ignores the last position’s missing target, or it shifts the sequence by one so position `t` predicts token `t+1`.

Mean next-token loss is the average negative log-likelihood of the true next IDs. Perplexity is `exp(mean_nll)` when the logarithm is natural. A mean NLL of `ln(2)` is perplexity `2`: the model is as uncertain as a fair two-way choice, on average, under that loss. Perplexity is not accuracy. A model can have modest perplexity and still pick the wrong token often.

## Generation is not learning

A decode loop that appends the chosen token and runs again changes the **context**, which is request state. The weights stay fixed unless a training job is also running. Temperature rescales logits before softmax. Temperature `1` leaves them unchanged. Higher temperature flattens the distribution. Greedy decoding always picks the current maximum logit. Sampling can pick another token. Neither rule trains the model.

The numeric family asks for a logit count, a shifted-pair count, or a perplexity computed from a given mean NLL. The second family asks which state a described decode step changed.

Source notes, reviewed 19 Dec 2026: next-token factorization and perplexity follow Goodfellow, Bengio and Courville (2016). Transformer token interfaces follow Vaswani et al. (2017). The counts in the checks are original.
