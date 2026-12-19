# Serving: prefill, decode and the KV cache

Serving a decoder usually has two phases. **Prefill** reads the whole prompt and writes the **KV cache**. The cache stores the **keys** and **values** for positions already seen, so later steps can reuse them.

**Decode** then produces one new token at a time and reads that cache. It does not recompute every earlier position from scratch. If the model emits 5 new tokens after the prompt, that is 5 decode steps, one per new token.

The cache payload is `layers * 2 * sequence * heads * head_dim * bytes`. The `2` counts keys and values. **head_dim** is the width of one attention head. The formula counts payload bytes, not allocator overhead.

With 2 layers, sequence 4, 2 heads, head_dim 8 and FP16 at 2 bytes, the payload is `2 * 2 * 4 * 2 * 8 * 2 = 512` bytes.

If sequence length doubles from 4 to 8 and the other sizes stay fixed, the payload doubles.

The common mistake is to drop the factor 2, or to treat the formula as the full memory bill. Allocator overhead can sit outside the payload. Say which bytes the formula counted.

The first picture uses those same layer, head and byte sizes. Move the sequence length. Payload bytes grow in a straight line with sequence length.

The check asks for a payload size, a decode-step count, or the growth factor when sequence length doubles. Include the factor 2. Count one decode step per new token.

<!-- visual: kv-cache -->

## Serving does not train

Decode slows as the conversation grows because each new query reads more cached keys. The weights can stay fixed while that happens. The first suspect is the growing KV cache, not a missing training label and not optimizer moments on a training cluster.

Name the scarce resource: **memory capacity**, **memory bandwidth**, or **compute**. Capacity is whether the cache fits. Bandwidth is how fast the machine can read the growing cache. Compute is the arithmetic of the new token. A longer cache often hits bandwidth first.

A **replica** is a serving copy of the model. Reloading a checkpoint onto that replica **deploys** weights that were already trained. The weights on the replica changed because a file was loaded. That reload is not an optimizer step.

A growing request log is not training either. Prefill filling a cache is not training. Training would compute a loss gradient and write new parameters.

The common mistake is to call any weight change on a replica "training". Ask whether an update rule wrote the parameters, or whether a deploy loaded a checkpoint.

The next picture steps through prefill, decode, and reload. Prefill fills the cache. Decode reads a cache that grows by one position per new token. A checkpoint reload is a deploy.

The check asks which phase produces one new token at a time, whether a reload trained the model, or which resource to suspect when decode slows and weights stay fixed.

Sources, reviewed 20 Dec 2026: Pope et al. (2022). The cache formula and worked size are original.

<!-- visual: prefill-decode -->
