import { describe, expect, it } from "vitest"

import { annualRate, impliedDailyRate, ladder } from "./discount"

describe("impliedDailyRate", () => {
    it("is zero at the same amount", () => {
        expect(impliedDailyRate(100, 100, 30)).toBe(0)
    })

    it("compounds over the delay", () => {
        const daily = impliedDailyRate(121, 100, 30)
        expect(daily).toBeGreaterThan(0)
        expect((1 + daily) ** 30).toBeCloseTo(1.21, 10)
    })

    it("rises with the later amount and falls with the delay", () => {
        expect(impliedDailyRate(120, 100, 30)).toBeGreaterThan(impliedDailyRate(110, 100, 30))
        expect(impliedDailyRate(120, 100, 30)).toBeLessThan(impliedDailyRate(120, 100, 10))
    })

    it("guards non-positive input", () => {
        expect(impliedDailyRate(0, 100, 30)).toBe(0)
        expect(impliedDailyRate(120, 0, 30)).toBe(0)
        expect(impliedDailyRate(120, 100, 0)).toBe(0)
    })
})

describe("annualRate", () => {
    it("compounds the daily rate over a year", () => {
        expect(annualRate(0.01)).toBeCloseTo(1.01 ** 365 - 1, 10)
    })

    it("returns zero for a zero rate", () => {
        expect(annualRate(0)).toBe(0)
        expect(annualRate(-0.01)).toBe(0)
    })
})

describe("ladder", () => {
    it("ascends for both delays", () => {
        for (const delay of [1, 30]) {
            const amounts = ladder(delay)
            const ascending = amounts.every((amount, index) => index === 0 || amount > (amounts[index - 1] ?? 0))
            expect(ascending).toBe(true)
        }
    })

    it("asks for more when the wait is longer", () => {
        expect(ladder(30)[0]).toBeGreaterThan(ladder(1)[0] ?? 0)
    })
})
