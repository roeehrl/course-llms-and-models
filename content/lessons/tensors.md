# Tensors are shaped buffers

A **tensor** is a rectangular array of numbers plus a shape that says how to read those numbers. Rank is the number of axes. A scalar has rank 0. A vector of length 8 has shape `[8]`. A batch of 4 sequences, each 16 tokens, each token a 32-wide vector, has shape `[4, 16, 32]`. The element count is the product of the axes: `4 * 16 * 32 = 2048`.

Storage size is element count times bytes per element. FP32 uses 4 bytes. FP16 and BF16 use 2. A `[2, 3, 4]` FP32 tensor holds `24` values and `96` bytes of payload. Headers, alignment and allocator overhead sit outside that payload. Do not mix them.

**Row-major** layout stores the last axis fastest. For a matrix of shape `[rows, cols]`, the index of entry `(r, c)` is `r * cols + c`. Entry `(1, 2)` of a width-4 matrix sits at index `6`. A view can change the shape without copying the buffer. A transpose that only swaps the reported shape, and leaves the numbers in the old order, is a bug even when every index is still in bounds.

## Matrix multiply and reductions

If `A` has shape `[m, k]` and `B` has shape `[k, n]`, then `A @ B` has shape `[m, n]`. The shared axis `k` must match. Each output entry is a dot product of one row of `A` with one column of `B`. A reduction such as `sum` or `mean` drops the axes you name. Mean over the batch axis of a `[batch, features]` tensor leaves `[features]`. Mean over every axis leaves a scalar.

Floating-point addition is not associative. Two mathematically equal formulas can disagree in the last bits because they added the same values in a different order. A result can be finite and still wrong. Check a known small case by hand before you trust a large kernel.

The numeric checks ask for an element count, a payload size, a matmul shape product, or a row-major index. The second family asks which layout or shape fact makes a proposed shortcut invalid.

Source notes, reviewed 19 Dec 2026: dense tensor storage and matrix-product shapes follow the linear-algebra chapters of Goodfellow, Bengio and Courville (2016). Mixed-precision width follows Micikevicius et al., *Mixed Precision Training* (2018). The worked indices are original.
