import {
    type FitAnswer,
    MEDIANS,
    certaintyEquivalent,
    fit,
    lambdaFromRatio,
    ladderBounds,
    ladderGain,
    ladderNext,
    ladderRatio,
    ladderStart,
    value,
} from "@biaslab/core"
import { For, Show, createMemo, createSignal } from "solid-js"

import { type LineSeries, XYLineChart } from "../../pattern/xy-line-chart"
import { cx } from "../../ui/cx"
import { Heading } from "../../ui/heading"
import { type Answer, ladderSteps } from "./answers"

const alphaOptions = [0.7, 0.88, 1] as const

const euro = (amount: number) => `€${amount.toFixed(amount % 1 === 0 ? 0 : 2)}`

function sample(alpha: number, beta: number, lambda: number): Array<{ x: number; y: number }> {
    return Array.from({ length: 101 }, (_, index) => {
        const x = -200 + index * 4
        const result = value(x, alpha, beta, lambda)

        return { x, y: result.ok ? result.value : 0 }
    })
}

export function Results(props: { answers: Array<Answer> }) {
    const [alpha, setAlpha] = createSignal<number>(MEDIANS.alpha)

    const bracket = createMemo(() => {
        let current = ladderStart()
        for (const answer of props.answers.slice(0, ladderSteps)) {
            current = ladderNext(current, answer.choice)
        }

        return current
    })

    const bounds = createMemo(() => ladderBounds(bracket()))

    const fitAnswers = createMemo<Array<FitAnswer>>(() => {
        const answers: Array<FitAnswer> = []
        let current = ladderStart()
        for (const [index, answer] of props.answers.entries()) {
            if (index < ladderSteps) {
                answers.push({ kind: "ladder", gain: ladderGain(current), choice: answer.choice })
                current = ladderNext(current, answer.choice)
            } else {
                answers.push({ kind: "item", id: answer.id, choice: answer.choice })
            }
        }

        return answers
    })

    const fitted = createMemo(() => {
        const result = fit(fitAnswers())
        return result.ok ? result.value : undefined
    })
    const ratio = createMemo(() => ladderRatio(bracket()))
    const lambda = createMemo(() => {
        const result = ratio()
        return result.ok ? lambdaFromRatio(result.value, alpha()) : result
    })

    const lambdaValue = () => {
        const result = lambda()
        return result.ok ? result.value : undefined
    }

    const series = createMemo<Array<LineSeries>>(() => {
        const estimated = lambdaValue()
        const textbook = sample(MEDIANS.alpha, MEDIANS.beta, MEDIANS.lambda)
        const yours = estimated === undefined ? [] : sample(alpha(), MEDIANS.beta, estimated)

        return [
            { id: "textbook", points: textbook, stroke: "#a8a29e", dash: "5 4", width: 1.5 },
            ...(yours.length > 0 ? [{ id: "yours", points: yours, stroke: "#1c1917", width: 2.5 }] : []),
        ]
    })

    const yDomain = createMemo<readonly [number, number]>(() => {
        const ys = series().flatMap((entry) => entry.points.map((point) => point.y))
        const low = Math.min(0, ...ys)
        const high = Math.max(0, ...ys)
        const padding = (high - low) * 0.08

        return [Math.floor((low - padding) / 20) * 20, Math.ceil((high + padding) / 20) * 20]
    })

    const readout = createMemo(() => {
        const estimated = lambdaValue()
        if (estimated === undefined) {
            return "Your answers cannot be valued at these settings."
        }

        const loss = value(-100, alpha(), MEDIANS.beta, estimated)
        if (!loss.ok) {
            return "Your answers cannot be valued at these settings."
        }

        const equivalent = certaintyEquivalent(-loss.value, alpha(), MEDIANS.beta, estimated)

        return equivalent.ok ? euro(equivalent.value) : "that value"
    })

    return (
        <div class="flex flex-col gap-6">
            <Heading id="your-results-heading">Your results</Heading>
            <p>
                Your break-even gain sits between <strong>{euro(bounds().low)}</strong> and{" "}
                <strong>{euro(bounds().high)}</strong>. In the book, most people need about 1.5 to 2.5 times the loss.
            </p>
            <p class="text-sm">That is the bracket where your answers switched, not a confidence interval.</p>
            <div class="grid gap-4 sm:grid-cols-2">
                <div>
                    <h3 class="font-semibold">Loss aversion</h3>
                    <p class="mt-1 text-2xl font-bold">
                        {lambdaValue() === undefined ? "n/a" : lambdaValue()?.toFixed(2)}
                    </p>
                    <p class="mt-1 text-sm">From the bracket midpoint, raised to the assumed alpha.</p>
                    <Show when={fitted()}>
                        {(estimate) => (
                            <p class="mt-2 text-sm">
                                Full fit: {estimate().lambda.median.toFixed(2)} (80% interval{" "}
                                {estimate().lambda.low.toFixed(2)} to {estimate().lambda.high.toFixed(2)}).
                            </p>
                        )}
                    </Show>
                </div>
                <div>
                    <h3 class="font-semibold">Assumed alpha</h3>
                    <div class="mt-1 flex gap-2">
                        <For each={alphaOptions}>
                            {(option) => (
                                <button
                                    type="button"
                                    aria-pressed={alpha() === option ? "true" : "false"}
                                    onClick={() => setAlpha(option)}
                                    class={cx("border px-3 py-1", alpha() === option && "font-bold")}
                                >
                                    {option}
                                </button>
                            )}
                        </For>
                    </div>
                    <p class="mt-1 text-sm">Alpha is assumed, not estimated. Ten answers cannot fix it.</p>
                </div>
            </div>
            <XYLineChart
                label="Your implied value curve against the 1992 textbook curve"
                series={series()}
                xDomain={[-200, 200]}
                yDomain={yDomain()}
                xLabel="outcome in euros"
                yLabel="value"
            />
            <p aria-live="polite">With these settings, losing €100 hurts as much as winning {readout()}.</p>
            <div>
                <h3 class="font-semibold">Probability weighting</h3>
                <Show when={fitted()} fallback={<p class="mt-1 text-sm">The grid fit needs ten answers.</p>}>
                    {(estimate) => (
                        <p class="mt-1 text-sm">
                            gamma {estimate().gamma.median.toFixed(2)}, 80% interval {estimate().gamma.low.toFixed(2)}{" "}
                            to {estimate().gamma.high.toFixed(2)}. One gamma covers gains and losses in this fit.
                        </p>
                    )}
                </Show>
            </div>
            <div>
                <h3 class="font-semibold">How sure is this?</h3>
                <p class="mt-1 text-sm">
                    Ten answers give a rough read. The interval is where your answers switched, alpha is assumed, and
                    the numbers describe this session only. Nothing here is a diagnosis.
                </p>
            </div>
        </div>
    )
}
