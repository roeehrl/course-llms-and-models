# Serving: prefill, decode and the KV cache

Serving a decoder usually has two phases. **Prefill** reads the prompt and fills the cache. **Decode** then produces one new token at a time from that cache.

The payload estimate is `layers * 2 * sequence * heads * head_dim * bytes`. The `2` is keys and values. The formula is payload, not allocator overhead.

<!-- visual: kv-cache -->

## Serving does not train

Decode cost grows with cache length because each new query reads more keys. A replica that reloads a checkpoint is deploying weights. That reload is not an optimizer step.

Name the scarce resource: memory capacity, memory bandwidth, or compute.

Sources, reviewed 20 Dec 2026: Pope et al. (2022). The cache formula and worked size are original.

<!-- visual: prefill-decode -->
