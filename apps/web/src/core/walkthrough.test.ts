import { describe, expect, it } from "vitest"

import {
    type Walkthrough,
    type WalkthroughStep,
    clampStep,
    collectAnnotations,
    formatStepParam,
    parseStepParam,
    stepAt,
    validateWalkthrough,
} from "./walkthrough"

const steps: ReadonlyArray<WalkthroughStep> = [
    { id: "start", text: "Start", annotations: [] },
    {
        id: "curve",
        text: "The curve",
        reveal: ["yours"],
        annotations: [
            { kind: "cursor", anchor: "chart" },
            { kind: "mark", anchor: "chart", tone: "yellow" },
        ],
    },
    {
        id: "loss",
        text: "The loss kink",
        annotations: [
            { kind: "cursor", anchor: "chart" },
            { kind: "squiggle", anchor: "loss", tone: "red" },
        ],
    },
]

const walkthrough: Walkthrough = { id: "demo", steps }

describe("clampStep", () => {
    it("clamps both ends", () => {
        expect(clampStep(-3, 5)).toBe(0)
        expect(clampStep(0, 5)).toBe(0)
        expect(clampStep(4, 5)).toBe(4)
        expect(clampStep(9, 5)).toBe(4)
    })

    it("handles empty and broken input", () => {
        expect(clampStep(3, 0)).toBe(0)
        expect(clampStep(Number.NaN, 5)).toBe(0)
        expect(clampStep(2.7, 5)).toBe(2)
    })
})

describe("step param", () => {
    it("round trips", () => {
        expect(parseStepParam(formatStepParam(7))).toBe(7)
    })

    it("accepts arrays and clamps negatives", () => {
        expect(parseStepParam(["2"])).toBe(2)
        expect(parseStepParam("-2")).toBe(0)
    })

    it("falls back to zero", () => {
        expect(parseStepParam(undefined)).toBe(0)
        expect(parseStepParam("")).toBe(0)
        expect(parseStepParam("garbage")).toBe(0)
        expect(parseStepParam("4x")).toBe(4)
    })
})

describe("stepAt", () => {
    it("returns undefined for no steps", () => {
        expect(stepAt([], 0)).toBeUndefined()
    })

    it("clamps out of range", () => {
        expect(stepAt(steps, 99)?.id).toBe("loss")
        expect(stepAt(steps, -1)?.id).toBe("start")
    })
})

describe("collectAnnotations", () => {
    it("dedupes by kind and anchor", () => {
        const collected = collectAnnotations(steps)
        expect(collected).toHaveLength(3)
        expect(collected.map((annotation) => annotation.kind)).toEqual(["cursor", "mark", "squiggle"])
    })
})

describe("validateWalkthrough", () => {
    it("accepts the fixture", () => {
        expect(validateWalkthrough(walkthrough)).toEqual([])
    })

    it("rejects a duplicate step id", () => {
        const broken: Walkthrough = {
            id: "demo",
            steps: [...steps, { id: "start", text: "Again", annotations: [] }],
        }
        expect(validateWalkthrough(broken)).toContain("duplicate step id: start")
    })

    it("rejects empty text and empty anchors", () => {
        const broken: Walkthrough = {
            id: "demo",
            steps: [
                { id: "blank", text: " ", annotations: [] },
                { id: "anchor", text: "Anchor", annotations: [{ kind: "mark", anchor: " " }] },
            ],
        }
        const errors = validateWalkthrough(broken)
        expect(errors).toContain("step blank has no text")
        expect(errors).toContain("step anchor mark has an empty anchor")
    })

    it("rejects a burst count below one and a dim above one", () => {
        const broken: Walkthrough = {
            id: "demo",
            steps: [
                {
                    id: "burst",
                    text: "Burst",
                    annotations: [
                        { kind: "burst", anchor: "chart", emoji: "🎉", count: 0 },
                        { kind: "spotlight", anchors: ["chart"], dim: 2 },
                    ],
                },
            ],
        }
        const errors = validateWalkthrough(broken)
        expect(errors).toContain("step burst burst count is not a positive integer")
        expect(errors).toContain("step burst spotlight dim outside 0 to 1")
    })

    it("rejects a repeated reveal id", () => {
        const broken: Walkthrough = {
            id: "demo",
            steps: [{ id: "reveal", text: "Reveal", reveal: ["yours", "yours"], annotations: [] }],
        }
        expect(validateWalkthrough(broken)).toContain("step reveal repeats reveal id: yours")
    })
})
