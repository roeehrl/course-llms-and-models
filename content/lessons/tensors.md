# Tensors are shaped buffers

A **tensor** is a rectangular array of numbers plus a **shape**. Rank is the number of axes. The element count is the product of those axes.

Payload bytes equal element count times bytes per value. FP32 uses 4 bytes. FP16 and BF16 use 2. Headers sit outside that payload.

<!-- visual: tensor-shape -->

## Layout and matrix multiply

**Row-major** storage walks the last axis first. For width 4, entry `(1, 2)` sits at index `6`.

`A @ B` needs `A`’s last axis to match `B`’s first. A view that only reprints a new shape, and leaves the numbers in the old order, is a bug.

Sources, reviewed 20 Dec 2026: Goodfellow, Bengio and Courville (2016); mixed-precision widths from Micikevicius et al. (2018). Worked indices are original.

<!-- visual: matmul-layout -->
