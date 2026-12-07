import fc from "fast-check";
import { expect, it } from "vitest";
import { MEDIANS, certaintyEquivalent, fit, prospectValue, value, weight } from "./index.js";

const nonFinite = () =>
    fc.oneof(
        fc.constant(Number.NaN),
        fc.constant(Number.POSITIVE_INFINITY),
        fc.constant(Number.NEGATIVE_INFINITY),
    );

it("maps value through the wrapper", () => {
    const r = value(100, 0.88, 0.88, 2.25);
    expect(r.ok && Math.abs(r.value - 57.544) < 0.0005).toBe(true);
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
    expect(v.ok && Math.abs(v.value - 24.2) < 0.05).toBe(true);
});

it("computes CE from a prospect-scale value", () => {
    const ce = certaintyEquivalent(24.2, 0.88, 0.88, 2.25);
    expect(ce.ok && Math.abs(ce.value - 37.38) < 0.05).toBe(true);
});

it("exposes the 1992 medians", () => {
    expect(MEDIANS).toEqual({
        alpha: 0.88,
        beta: 0.88,
        lambda: 2.25,
        gamma: 0.61,
        delta: 0.69,
    });
});

it("never leaks NaN or Infinity through ok results", () => {
    fc.assert(
        fc.property(nonFinite(), fc.float(), (bad, x) => {
            const results = [
                value(bad, 0.88, 0.88, 2.25),
                value(x, 0.88, 0.88, 2.25),
                weight(x, 0.61),
                certaintyEquivalent(x, 0.88, 0.88, 2.25),
                prospectValue(
                    [
                        [x, 0.5],
                        [0, 0.5],
                    ],
                    0.88,
                    0.88,
                    2.25,
                ),
            ];
            for (const r of results) {
                expect(!r.ok || Number.isFinite(r.value)).toBe(true);
            }
        }),
    );
});

it("maps every invalid input to a typed error", () => {
    fc.assert(
        fc.property(nonFinite(), (bad) => {
            expect(value(bad, 0.88, 0.88, 2.25)).toEqual({
                ok: false,
                error: { kind: "NonFiniteInput" },
            });
            expect(weight(0.5, bad)).toEqual({
                ok: false,
                error: { kind: "NonFiniteInput" },
            });
            expect(prospectValue([[100, bad]], 0.88, 0.88, 2.25).ok).toBe(false);
        }),
    );
    fc.assert(
        fc.property(
            fc.double({ min: 1.000001, max: 10, noNaN: true }),
            fc.double({ min: -10, max: -0.000001, noNaN: true }),
            (hi, lo) => {
                expect(weight(hi, 0.61)).toEqual({
                    ok: false,
                    error: { kind: "OutOfRangeParameter" },
                });
                expect(weight(lo, 0.61)).toEqual({
                    ok: false,
                    error: { kind: "OutOfRangeParameter" },
                });
            },
        ),
    );
});

it("matches direct valuation for single-outcome prospects", () => {
    fc.assert(
        fc.property(fc.double({ min: -10000, max: 10000, noNaN: true }), (x) => {
            fc.pre(Number.isFinite(x));
            expect(prospectValue([[x, 1]], 0.88, 0.88, 2.25)).toEqual(value(x, 0.88, 0.88, 2.25));
        }),
    );
});

it("is deterministic and JSON-plain", () => {
    fc.assert(
        fc.property(
            fc.double({ min: 0.05, max: 0.95, noNaN: true }),
            fc.double({ min: 0.05, max: 0.95, noNaN: true }),
            (u, t) => {
                fc.pre(Number.isFinite(u) && Number.isFinite(t));
                const lo = Math.min(u, t);
                const hi = Math.max(u, t);
                const outcomes: Array<readonly [number, number]> = [
                    [30, lo],
                    [20, hi - lo],
                    [10, 1 - hi],
                ];
                const first = prospectValue(outcomes, 0.88, 0.88, 2.25);
                const second = prospectValue(outcomes, 0.88, 0.88, 2.25);
                expect(second).toEqual(first);
                expect(JSON.parse(JSON.stringify(first))).toEqual(first);
            },
        ),
    );
});

it("fits the ten answered questions", () => {
    const answers = [
        { kind: "ladder" as const, gain: 245, choice: "sure" as const },
        { kind: "ladder" as const, gain: 422.5, choice: "gamble" as const },
        { kind: "ladder" as const, gain: 333.75, choice: "gamble" as const },
        { kind: "ladder" as const, gain: 289.375, choice: "gamble" as const },
        { kind: "item" as const, id: "F1", choice: "gamble" as const },
        { kind: "item" as const, id: "F2", choice: "sure" as const },
        { kind: "item" as const, id: "F3", choice: "sure" as const },
        { kind: "item" as const, id: "F4", choice: "gamble" as const },
        { kind: "item" as const, id: "M1", choice: "sure" as const },
        { kind: "item" as const, id: "M2", choice: "gamble" as const },
    ];
    const result = fit(answers);

    expect(result.ok && result.value.lambda.low <= 2.25).toBe(true);
    expect(result.ok && result.value.lambda.high >= 2.25).toBe(true);
    expect(result.ok && result.value.gamma.median > 0.3 && result.value.gamma.median < 1).toBe(
        true,
    );
});

it("rejects an empty answer set", () => {
    expect(fit([])).toEqual({ ok: false, error: { kind: "OutOfRangeParameter" } });
});
