# Tensors are shaped buffers

A **tensor** is a rectangular block of numbers. Its **shape** lists the size of each axis, such as `[4, 16, 32]`. **Rank** is how many axes the shape has. The element count is the product of those sizes, because every cell holds one number.

Those numbers occupy **payload** bytes: element count times bytes per value. FP32 stores each value in 4 bytes. FP16 and BF16 store each value in 2 bytes. File headers sit outside that payload, so a size check should say which bytes it counted.

The first picture lets you change rows and columns. The count updates as rows times columns. Entry `(1, 2)` is highlighted when that cell exists, so shape is something you can point at, not only a printed list.

<!-- visual: tensor-shape -->

## Layout and matrix multiply

**Row-major** storage writes a matrix row by row, walking the last axis first. In a matrix of width 4, entry `(1, 2)` sits at flat index `1 * 4 + 2 = 6`. The shape tells you how to read that line of numbers.

`A @ B` is matrix multiply. It is legal only when `A`'s last axis equals `B`'s first axis. A **transpose** must change which stored number each index reads. A view that only reprints a new shape is a bug.

Floating-point sums can change in the last bits when the add order changes. A finite result can still disagree with a reference. Finiteness alone is not a correctness proof.

The next picture keeps `A` at 3 by 4 and lets you change the first axis of `B`. The product is refused when that axis is not 4.

Sources, reviewed 20 Dec 2026: Goodfellow, Bengio and Courville (2016); mixed-precision widths from Micikevicius et al. (2018). Worked indices are original.

<!-- visual: matmul-layout -->
