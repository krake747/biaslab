import {
    CoreError$isNonFiniteInput,
    CoreError$isOutOfRangeParameter,
    CoreError$isUndefinedPower,
    alpha_1992,
    beta_1992,
    certainty_equivalent as gleamCertaintyEquivalent,
    delta_1992,
    gamma_1992,
    lambda_1992,
    prospect_value as gleamProspectValue,
    value as gleamValue,
    weight as gleamWeight,
    weight_gain as gleamWeightGain,
    weight_loss as gleamWeightLoss,
} from "../build/dev/javascript/biaslab_core/api.mjs";
import {
    List$Empty,
    List$NonEmpty,
    Result$Error$0,
    Result$isOk,
    Result$Ok$0,
} from "../build/dev/javascript/biaslab_core/gleam.mjs";
import type { List, Result } from "../build/dev/javascript/prelude.d.mts";

export type CoreErrorKind = "NonFiniteInput" | "OutOfRangeParameter" | "UndefinedPower";

export type CoreError = {
    kind: CoreErrorKind;
};

export type CoreResult<T> = { ok: true; value: T } | { ok: false; error: CoreError };

export const MEDIANS = {
    alpha: alpha_1992,
    beta: beta_1992,
    lambda: lambda_1992,
    gamma: gamma_1992,
    delta: delta_1992,
} as const;

function mapError(detail: unknown): CoreError {
    if (CoreError$isNonFiniteInput(detail)) {
        return { kind: "NonFiniteInput" };
    }
    if (CoreError$isOutOfRangeParameter(detail)) {
        return { kind: "OutOfRangeParameter" };
    }
    if (CoreError$isUndefinedPower(detail)) {
        return { kind: "UndefinedPower" };
    }
    throw new Error("Unknown CoreError variant from @biaslab/core");
}

function toResult<T>(r: Result<T, unknown>): CoreResult<T> {
    if (Result$isOk(r)) {
        return { ok: true, value: Result$Ok$0(r) as T };
    }
    return { ok: false, error: mapError(Result$Error$0(r)) };
}

function toGleamList(pairs: Array<readonly [number, number]>): List<[number, number]> {
    let out: List<[number, number]> = List$Empty();
    for (const pair of [...pairs].reverse()) {
        out = List$NonEmpty([pair[0], pair[1]], out);
    }
    return out;
}

export function value(x: number, alpha: number, beta: number, lambda: number): CoreResult<number> {
    return toResult<number>(gleamValue(x, alpha, beta, lambda));
}

export function weight(p: number, gamma: number): CoreResult<number> {
    return toResult<number>(gleamWeight(p, gamma));
}

export function weightGain(p: number): CoreResult<number> {
    return toResult<number>(gleamWeightGain(p));
}

export function weightLoss(p: number): CoreResult<number> {
    return toResult<number>(gleamWeightLoss(p));
}

export function prospectValue(
    outcomes: Array<readonly [number, number]>,
    alpha: number,
    beta: number,
    lambda: number,
): CoreResult<number> {
    return toResult<number>(gleamProspectValue(toGleamList(outcomes), alpha, beta, lambda));
}

export function certaintyEquivalent(
    v: number,
    alpha: number,
    beta: number,
    lambda: number,
): CoreResult<number> {
    return toResult<number>(gleamCertaintyEquivalent(v, alpha, beta, lambda));
}
