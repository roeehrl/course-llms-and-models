# Distributed training, only the parts you must not mix up

**Data parallel** training copies the full model onto each **rank**. A rank is one worker in the group. Each rank reads a **shard**, a slice of the global batch, and computes gradients on that slice.

The ranks then **all-reduce** the gradients: they sum the gradients and share the result, so every copy applies the same update. The shared update should use the mean gradient. If the sum is left undivided, the step is scaled by the rank count.

If the global batch is `32` and there are `4` ranks, each rank sees `32 / 4 = 8` examples when the split is even. **Gradient accumulation** would gather several small batches before one update. The check here assumes no accumulation.

A step with batch `8` and sequence length `16` holds `8 * 16 = 128` tokens. Tokens, not just examples, set how much sequence work that step does.

The common mistake is to forget the divide after the sum. Across 4 ranks, a forgotten divide makes the effective step about 4 times larger than the mean-gradient step.

All-reduce shares the summed gradients. The code still has to average them, unless the training rule explicitly wants the sum.

The first picture keeps the global batch at 32. Change the rank count among 1, 2, 4 and 8. Each rank sees 32 divided by the rank count.

The check asks for examples per rank, tokens in a step, or the effect of a forgotten divide. Divide the global batch by the rank count. Multiply batch by sequence length for the token count.

<!-- visual: data-parallel-split -->

## Three splits, plus a memory plan

**Tensor parallel** splits one matrix multiply across ranks. Those ranks share one layer's arithmetic. No rank holds the whole matrix multiply by itself.

**Pipeline parallel** puts different layers on different ranks. A **micro-batch** is a small slice of the batch that moves through those stages. The ranks do not hold the same layers. That is the plan to name when a micro-batch moves through stages.

**ZeRO** shards optimizer state, gradients, or parameters on top of data parallel. It is a memory plan. It is not a fourth way to split the model math. Data parallel still copies the training step across ranks.

**Adam** in FP32 stores a parameter, a gradient, and two moment buffers. That is 4 values. FP32 uses 4 bytes per value, so the store is `4 * 4 = 16` bytes per parameter, before activations. Activations are extra memory on top of that count.

The common mistake is to call every multi-rank job "data parallel", or to count ZeRO as a model split. Name what is copied, what is split, and what is only sharded to save memory.

The next picture lets you choose data parallel, tensor parallel, pipeline parallel, or ZeRO. Read the communication pattern before you name the plan.

The check asks which plan matches a description, or how many Adam bytes one parameter needs. Full copies plus gradient all-reduce is data parallel. Different layers on different ranks is pipeline parallel.

Sources, reviewed 20 Dec 2026: Shoeybi et al. (2019); Rajbhandari et al. (2020); Micikevicius et al. (2018). Accounting examples are original.

<!-- visual: parallel-kinds -->
