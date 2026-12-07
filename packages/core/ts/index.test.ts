import { expect, it } from "vitest";
import { certaintyEquivalent, prospectValue, value, weight } from "./index.js";

it("maps value through the wrapper", () => {
    const r = value(100, 0.88, 0.88, 2.25);
    expect(r.ok).toBe(true);
    if (r.ok) {
        expect(r.value).toBeCloseTo(57.544, 3);
    }
});

it("maps errors to kinds", () => {
    expect(weight(0.5, 0)).toEqual({
        ok: false,
        error: { kind: "UndefinedPower" },
    });
    expect(value(Number.POSITIVE_INFINITY, 0.88, 0.88, 2.25)).toEqual({
        ok: false,
        error: { kind: "NonFiniteInput" },
    });
});

it("converts outcome arrays to Gleam lists and chains to CE", () => {
    const v = prospectValue(
        [
            [100, 0.5],
            [0, 0.5],
        ],
        0.88,
        0.88,
        2.25,
    );
    expect(v.ok).toBe(true);
    if (v.ok) {
        expect(v.value).toBeCloseTo(24.2, 1);
        const ce = certaintyEquivalent(v.value, 0.88, 0.88, 2.25);
        expect(ce).toEqual({ ok: true, value: expect.any(Number) });
        if (ce.ok) {
            expect(ce.value).toBeCloseTo(37.38, 0);
        }
    }
});
