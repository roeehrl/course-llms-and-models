# Tensors are shaped buffers

A **tensor** is a rectangular block of numbers. Its **shape** lists the size of each axis. `[2, 3, 4]` means 2 blocks, each with 3 rows of 4 numbers. **Rank** is the number of axes, so that shape has rank 3.

The element count is the product of the axis sizes, because every cell holds one number. For `[2, 3, 4]`, the count is `2 * 3 * 4 = 24`. Shape `[4, 16, 32]` holds `4 * 16 * 32` numbers.

Those numbers occupy **payload** bytes: element count times bytes per value. **FP32** stores each value in 4 bytes. **FP16** and **BF16** store each value in 2 bytes. File headers sit outside the payload.

A common mistake is to quote a file size as if every byte were a tensor value. For 24 FP32 values the payload is `24 * 4 = 96` bytes. A header can make the file larger. Say which bytes you counted.

The first picture lets you change rows and columns of a matrix. The count updates as rows times columns. Entry `(1, 2)` is highlighted when that cell exists, so you can see shape as a grid.

The check asks for an element count, a payload size, or a flat index. Multiply the axis sizes first. Then multiply by the bytes per value if the question asks for payload. A flat index uses the width of the matrix, not the element count.

<!-- visual: tensor-shape -->

## Layout and matrix multiply

**Row-major** storage writes a matrix row by row, walking the last axis first. The flat index of entry `(row, column)` is `row * width + column`. In a matrix of width 4, entry `(1, 2)` sits at `1 * 4 + 2 = 6`.

`A @ B` is **matrix multiply**. It is legal only when `A`'s last axis equals `B`'s first axis. If `A` is `[3, 5]` and `B` is `[4, 2]`, the inner sizes 5 and 4 do not match, so the product is refused.

A **transpose** swaps rows and columns. It must change which stored number each index reads. A **view** that only reprints a new shape, and leaves the numbers in the old order, is a bug.

Every index can still be in bounds while the logical rows are wrong. Bounds checks do not prove the layout.

Floating-point addition is not associative: the order of a sum can change the last bits. Two finite results can disagree with each other. **NaN** means "not a number". A finite result is not automatically correct. Finiteness alone is not a correctness proof.

The common mistake is to trust a printed shape. The next picture keeps matrix `A` at 3 by 4 and lets you change the first axis of `B`. The product appears only when that axis is 4.

The check asks whether a transpose view is valid, whether two shapes can be multiplied, or what two disagreeing finite sums imply. Read the stored order, the inner axes, and the add order.

Sources, reviewed 20 Dec 2026: Goodfellow, Bengio and Courville (2016); mixed-precision widths from Micikevicius et al. (2018). Worked indices are original.

<!-- visual: matmul-layout -->
