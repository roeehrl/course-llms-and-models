# Serving: prefill, decode and the KV cache

Serving a decoder usually has two phases. **Prefill** reads the prompt and writes the **KV cache**: the keys and values for positions already seen. **Decode** then produces one new token at a time from that cache, without recomputing every earlier position.

The payload estimate is `layers * 2 * sequence * heads * head_dim * bytes`. The `2` counts keys and values. `head_dim` is the width of one head. The formula counts payload bytes, not allocator overhead.

Doubling the sequence length doubles that payload when the other sizes stay fixed.

The first picture uses 2 layers, 2 heads, head width 8, and FP16. Move the sequence length. Payload bytes equal 64 times the sequence length, and the plot shows that straight-line growth.

<!-- visual: kv-cache -->

## Serving does not train

Decode slows as the conversation grows because each new query reads more cached keys. The weights can stay fixed while that happens. The first suspect is the growing cache, not a training label. Name the scarce resource: memory capacity, memory bandwidth, or compute.

A **replica** is a serving copy of the model. Reloading a checkpoint onto that replica deploys weights that were already trained. The reload changes which weights answer requests. It is not an optimizer step, and a growing request log is not training either.

The next picture steps through prefill, decode, and reload. Prefill fills the cache. Decode reads a cache that grows by one position per new token. A checkpoint reload is a deploy.

Sources, reviewed 20 Dec 2026: Pope et al. (2022). The cache formula and worked size are original.

<!-- visual: prefill-decode -->
