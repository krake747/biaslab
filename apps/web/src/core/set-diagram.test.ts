import { describe, expect, it } from "vitest"

import { type SetInput, classifyRelationship, intersectionRect, layoutSets, setViewport } from "./set-diagram"

const base: SetInput = {
    leftLabel: "A",
    leftCount: 10,
    rightLabel: "B",
    rightCount: 6,
    overlap: 2,
}

describe("classifyRelationship", () => {
    it("covers the five relationships", () => {
        expect(classifyRelationship({ ...base, leftCount: 8, rightCount: 8, overlap: 8 })).toBe("perfectOverlap")
        expect(classifyRelationship({ ...base, leftCount: 10, rightCount: 4, overlap: 4 })).toBe("leftContainsRight")
        expect(classifyRelationship({ ...base, leftCount: 4, rightCount: 10, overlap: 4 })).toBe("rightContainsLeft")
        expect(classifyRelationship({ ...base, leftCount: 8, rightCount: 6, overlap: 0 })).toBe("disjoint")
        expect(classifyRelationship({ ...base, leftCount: 10, rightCount: 6, overlap: 2 })).toBe("partialOverlap")
    })

    it("clamps negative counts to empty sets", () => {
        expect(classifyRelationship({ ...base, leftCount: 0, rightCount: 0, overlap: 0 })).toBe("perfectOverlap")
        expect(classifyRelationship({ ...base, leftCount: -4, rightCount: 3, overlap: 1 })).toBe("rightContainsLeft")
    })
})

describe("layoutSets", () => {
    it("grows the radius with the count", () => {
        const small = layoutSets({ ...base, leftCount: 4, rightCount: 4, overlap: 0 })
        const large = layoutSets({ ...base, leftCount: 16, rightCount: 4, overlap: 0 })
        expect(large.left.r).toBeGreaterThan(small.left.r)
    })

    it("separates disjoint circles past the radius sum", () => {
        const layout = layoutSets({ ...base, leftCount: 8, rightCount: 6, overlap: 0 })
        const distance = Math.abs(layout.left.cx - layout.right.cx)
        expect(distance).toBeGreaterThan(layout.left.r + layout.right.r)
    })

    it("overlaps partial circles inside the radius sum", () => {
        const layout = layoutSets({ ...base, leftCount: 10, rightCount: 6, overlap: 2 })
        const distance = Math.abs(layout.left.cx - layout.right.cx)
        expect(distance).toBeLessThan(layout.left.r + layout.right.r)
    })

    it("keeps every circle inside the viewport", () => {
        const layout = layoutSets({ ...base, leftCount: 200, rightCount: 140, overlap: 40 })
        for (const circle of [layout.left, layout.right]) {
            expect(circle.cx - circle.r).toBeGreaterThanOrEqual(0)
            expect(circle.cx + circle.r).toBeLessThanOrEqual(setViewport)
        }
    })

    it("puts labels outside the circles", () => {
        const layout = layoutSets(base)
        expect(layout.leftLabel.y).toBeLessThan(layout.left.cy)
        expect(layout.rightLabel.y).toBeGreaterThan(layout.right.cy)
    })
})

describe("intersectionRect", () => {
    it("has no width for disjoint circles", () => {
        expect(intersectionRect({ cx: 40, cy: 100, r: 20 }, { cx: 160, cy: 100, r: 20 }).width).toBe(0)
    })

    it("has width for overlapping circles", () => {
        expect(intersectionRect({ cx: 90, cy: 100, r: 30 }, { cx: 110, cy: 100, r: 30 }).width).toBe(40)
    })
})
