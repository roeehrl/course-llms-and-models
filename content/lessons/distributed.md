# Distributed training, only the parts you must not mix up

A single device often cannot hold a large training step. Three different splits get confused constantly.

**Data parallel** copies the model to each rank. Each rank reads a different shard of the batch, computes local gradients, then the ranks **all-reduce** those gradients so every copy applies the same update. If the global batch is 32 and there are 4 ranks, each rank sees 8 examples, provided the split is even. The averaged gradient is the mean of the local gradients. If you forget to divide by the rank count after a sum, the effective learning rate jumps by that factor.

**Tensor parallel** splits one large matrix multiply across ranks. Each rank holds a slice of the weights and must communicate activations or partial results inside the layer. Megatron-LM (Shoeybi et al., 2019) is the usual reference for splitting transformer matrix multiplies this way.

**Pipeline parallel** puts different layers on different ranks. A micro-batch moves forward through the stages and backward in reverse. Bubbles appear when a stage waits. Pipeline parallel is not the same as data parallel: the ranks do not hold the same layers.

ZeRO (Rajbhandari et al., 2020) shards optimizer state, gradients or parameters across data-parallel ranks to cut memory. It is a memory plan on top of data parallel, not a fourth kind of model split.

## What the numbers have to satisfy

Global batch equals per-rank batch times data-parallel ranks, times gradient-accumulation steps if you accumulate. Tokens per step equal global batch times sequence length, for fixed-length batches. Parameter memory is not the whole training footprint: activations, gradients and optimizer state usually dominate. FP32 Adam stores a parameter, a gradient, and two moment buffers: about 16 bytes per parameter before activations.

The numeric family asks for a per-rank batch, a token count, or a bytes-per-parameter footprint. The second family asks which parallel plan a described communication pattern actually is.

Source notes, reviewed 19 Dec 2026: tensor parallel from Shoeybi et al. (2019); ZeRO from Rajbhandari et al. (2020); mixed-precision widths from Micikevicius et al. (2018). The accounting examples are original.
