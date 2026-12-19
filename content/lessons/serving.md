# Serving: prefill, decode and the KV cache

Training and serving share weights and disagree about the bottleneck. A training step processes a whole sequence in parallel and stores activations for backward. Serving a decoder usually has two phases. **Prefill** reads the prompt and fills the cache. **Decode** then produces one new token at a time, reading the cache instead of recomputing every past key and value.

The KV cache stores, for each layer, the key and value of every past position. A simple payload estimate is

```text
layers * 2 * sequence * heads * head_dim * bytes_per_value
```

The `2` is keys and values. For 2 layers, sequence 4, 2 heads, head width 8 and FP16, that is `2 * 2 * 4 * 2 * 8 * 2 = 512` bytes. Real caches also have padding, page tables and fragmentation. The formula is the payload, not the allocator’s reserved size.

Decode cost grows with cache length because each new query attends over more keys. Prefill cost grows with prompt length. Batching several requests can raise utilization and can also raise tail latency if a long prompt blocks a short one. Continuous batching tries to admit and retire requests at token boundaries rather than waiting for a whole batch to finish. Pope et al. (2022) analyse the memory and bandwidth limits of transformer inference; the useful habit is to name which resource is scarce: memory capacity, memory bandwidth, or compute.

## Serving does not train

A replica loads a checkpoint, answers requests, and writes logs. Reloading a new checkpoint is a deployment. It is not an optimizer step. A rising error rate after a reload is a serving incident until someone shows a training job changed the weights. Keep those stories separate.

The numeric family asks for a cache payload or a decode-step count. The second family asks which phase or resource a described symptom belongs to.

Source notes, reviewed 19 Dec 2026: inference memory and partitioning follow Pope et al. (2022). The cache formula and worked size are original.
