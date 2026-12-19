# Distributed training, only the parts you must not mix up

**Data parallel** copies the model. Each rank reads a shard, then ranks all-reduce gradients so every copy applies the same update.

If the global batch is 32 and there are 4 ranks, each rank sees 8 examples when the split is even. A gradient sum that forgets to divide by the rank count scales the step.

<!-- visual: data-parallel-split -->

## Three splits, plus a memory plan

**Tensor parallel** splits one matrix multiply. **Pipeline parallel** puts different layers on different ranks. Those ranks do not hold the same layers.

ZeRO shards optimizer state, gradients or parameters on top of data parallel. It is a memory plan, not a fourth model split. FP32 Adam stores about 16 bytes per parameter before activations.

Sources, reviewed 20 Dec 2026: Shoeybi et al. (2019); Rajbhandari et al. (2020); Micikevicius et al. (2018). Accounting examples are original.

<!-- visual: parallel-kinds -->
