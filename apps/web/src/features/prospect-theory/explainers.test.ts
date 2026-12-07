import { expect, it } from "vitest"

import { explainers } from "./explainers"
import { references } from "./references"

const doiPattern = /^10\.\d{4,9}\/\S+$/

it("has well formed DOIs or none", () => {
    for (const reference of references) {
        expect(reference.doi === undefined || doiPattern.test(reference.doi)).toBe(true)
    }
})

it("resolves every explainer citation", () => {
    const ids = new Set(references.map((reference) => reference.id))

    for (const explainer of explainers) {
        for (const id of explainer.paperIds) {
            expect(ids.has(id)).toBe(true)
        }
    }
})

it("gives every explainer a book reference and a body", () => {
    for (const explainer of explainers) {
        expect(explainer.book.length > 0 && explainer.body.length > 0).toBe(true)
    }
})
