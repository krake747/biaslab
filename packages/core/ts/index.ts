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
import {
    Choice$Gamble,
    Choice$Sure,
    Domain$isGains,
    Item$Item$amount,
    Item$Item$chance,
    Item$Item$domain,
    Item$Item$id,
    Item$Item$sure,
    Bracket$Bracket$high,
    Bracket$Bracket$low,
    type Bracket,
    item_bank,
    ladder_gain,
    ladder_next,
    ladder_ratio,
    ladder_start,
    lambda_from_ratio,
} from "../build/dev/javascript/biaslab_core/items.mjs";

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

export type Choice = "gamble" | "sure";

export type Item = {
    id: string;
    chance: number;
    amount: number;
    sure: number;
    domain: "gains" | "losses";
};

export type Ladder = Bracket;

function toItem(raw: Parameters<typeof Item$Item$id>[0]): Item {
    return {
        id: Item$Item$id(raw),
        chance: Item$Item$chance(raw),
        amount: Item$Item$amount(raw),
        sure: Item$Item$sure(raw),
        domain: Domain$isGains(Item$Item$domain(raw)) ? "gains" : "losses",
    };
}

export function itemBank(): Array<Item> {
    return item_bank().toArray().map(toItem);
}

export function ladderStart(): Ladder {
    return ladder_start();
}

export function ladderGain(ladder: Ladder): number {
    return ladder_gain(ladder);
}

export function ladderNext(ladder: Ladder, choice: Choice): Ladder {
    return ladder_next(ladder, choice === "gamble" ? Choice$Gamble() : Choice$Sure());
}

export function ladderBounds(ladder: Ladder): { low: number; high: number } {
    return { low: Bracket$Bracket$low(ladder), high: Bracket$Bracket$high(ladder) };
}

export function ladderRatio(ladder: Ladder): CoreResult<number> {
    return toResult<number>(ladder_ratio(ladder));
}

export function lambdaFromRatio(ratio: number, alpha: number): CoreResult<number> {
    return toResult<number>(lambda_from_ratio(ratio, alpha));
}
