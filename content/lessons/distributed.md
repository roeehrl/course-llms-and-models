# Distributed training, only the parts you must not mix up

**Data parallel** training copies the full model onto each **rank**, one worker in the group. Each rank reads a **shard**, a slice of the global batch.

The ranks then **all-reduce** gradients: they sum the gradients and share the result so every copy applies the same update. That shared update should use the mean, not the raw sum.

If the global batch is 32 and there are 4 ranks, each rank sees 8 examples when the split is even. A step with batch 8 and sequence length 16 holds `8 * 16 = 128` tokens.

A gradient sum that forgets to divide by the rank count scales the step by that count.

The first picture keeps the global batch at 32. Change the rank count. Each rank sees 32 divided by the rank count. Forgetting to average the summed gradients scales the step.

<!-- visual: data-parallel-split -->

## Three splits, plus a memory plan

**Tensor parallel** splits one matrix multiply across ranks, so those ranks share one layer's arithmetic. **Pipeline parallel** puts different layers on different ranks. Those ranks do not hold the same layers, and a micro-batch moves through the stages.

**ZeRO** shards optimizer state, gradients, or parameters on top of data parallel. It is a memory plan, not a fourth way to split the model math. FP32 **Adam** stores four values per parameter. At 4 bytes each, that is 16 bytes before activations.

The next picture lets you choose data parallel, tensor parallel, pipeline parallel, or ZeRO. Name the communication pattern before you name the plan.

Sources, reviewed 20 Dec 2026: Shoeybi et al. (2019); Rajbhandari et al. (2020); Micikevicius et al. (2018). Accounting examples are original.

<!-- visual: parallel-kinds -->
