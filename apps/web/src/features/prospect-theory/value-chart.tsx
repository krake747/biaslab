import { MEDIANS, certaintyEquivalent, value } from "@biaslab/core"
import { For, createMemo, createSignal } from "solid-js"

import { anchor } from "../../pattern/anchor"
import { type LineSeries, XYLineChart } from "../../pattern/xy-line-chart"
import { Button } from "../../ui/button"
import { Heading } from "../../ui/heading"
import { Slider } from "../../ui/slider"

const tableValues = [-200, -100, -50, 0, 50, 100, 200]

function sample(alpha: number, beta: number, lambda: number): Array<{ x: number; y: number }> {
    return Array.from({ length: 101 }, (_, index) => {
        const x = -200 + index * 4
        const result = value(x, alpha, beta, lambda)

        return { x, y: result.ok ? result.value : 0 }
    })
}

export function ValueChart(props: { reveal?: ReadonlyArray<string> }) {
    const [alpha, setAlpha] = createSignal(MEDIANS.alpha)
    const [beta, setBeta] = createSignal(MEDIANS.beta)
    const [lambda, setLambda] = createSignal(MEDIANS.lambda)

    const current = createMemo(() => sample(alpha(), beta(), lambda()))
    const ghost = sample(MEDIANS.alpha, MEDIANS.beta, MEDIANS.lambda)

    const series = createMemo<Array<LineSeries>>(() => {
        const entries: Array<LineSeries> = [
            { id: "textbook", points: ghost, stroke: "#a8a29e", dash: "5 4", width: 1.5 },
            { id: "yours", points: current(), stroke: "#1c1917", width: 2.5 },
        ]

        return entries.filter((entry) => !props.reveal || props.reveal.includes(entry.id))
    })

    const yDomain = createMemo<readonly [number, number]>(() => {
        const ys = [...ghost, ...current()].map((point) => point.y)
        const low = Math.min(0, ...ys)
        const high = Math.max(0, ...ys)
        const padding = (high - low) * 0.08

        return [Math.floor((low - padding) / 20) * 20, Math.ceil((high + padding) / 20) * 20]
    })

    const readout = createMemo(() => {
        const loss = value(-100, alpha(), beta(), lambda())
        if (!loss.ok) {
            return "That combination cannot be valued."
        }

        const equivalent = certaintyEquivalent(-loss.value, alpha(), beta(), lambda())
        if (!equivalent.ok) {
            return "That combination cannot be valued."
        }

        return `Losing €100 hurts as much as winning €${equivalent.value.toFixed(0)}.`
    })

    const rows = createMemo(() =>
        tableValues.map((x) => {
            const result = value(x, alpha(), beta(), lambda())
            const textbook = value(x, MEDIANS.alpha, MEDIANS.beta, MEDIANS.lambda)

            return {
                x,
                yours: result.ok ? result.value.toFixed(1) : "n/a",
                textbook: textbook.ok ? textbook.value.toFixed(1) : "n/a",
            }
        }),
    )

    const reset = () => {
        setAlpha(MEDIANS.alpha)
        setBeta(MEDIANS.beta)
        setLambda(MEDIANS.lambda)
    }

    return (
        <div class="flex flex-col gap-6">
            <Heading id="value-chart-heading">Value of gains and losses</Heading>
            <div class="grid gap-4 sm:grid-cols-3">
                <Slider
                    id="alpha"
                    label="Gains alpha"
                    min={0.5}
                    max={1.2}
                    step={0.01}
                    value={alpha()}
                    onInput={setAlpha}
                />
                <Slider
                    id="beta"
                    label="Losses beta"
                    min={0.5}
                    max={1.2}
                    step={0.01}
                    value={beta()}
                    onInput={setBeta}
                />
                <Slider
                    id="lambda"
                    label="Loss aversion"
                    min={1}
                    max={4}
                    step={0.05}
                    value={lambda()}
                    onInput={setLambda}
                />
            </div>
            <div ref={anchor("value-chart")}>
                <XYLineChart
                    label="Value function, your settings against the 1992 textbook curve"
                    series={series()}
                    xDomain={[-200, 200]}
                    yDomain={yDomain()}
                    xLabel="outcome in euros"
                    yLabel="value"
                />
            </div>
            <p class="text-sm">
                The dashed line is the 1992 estimate. Steeper losses bend the curve further below the axis.
            </p>
            <p aria-live="polite" class="font-semibold" ref={anchor("value-readout")}>
                {readout()}
            </p>
            <table class="w-full text-left text-sm">
                <caption class="sr-only">Value of selected outcomes at your settings and at the 1992 medians</caption>
                <thead>
                    <tr>
                        <th scope="col">Outcome</th>
                        <th scope="col">Your value</th>
                        <th scope="col">1992 value</th>
                    </tr>
                </thead>
                <tbody>
                    <For each={rows()}>
                        {(row) => (
                            <tr>
                                <th scope="row">€{row.x}</th>
                                <td>{row.yours}</td>
                                <td>{row.textbook}</td>
                            </tr>
                        )}
                    </For>
                </tbody>
            </table>
            <p>
                <Button onClick={reset}>Reset to 1992 medians</Button>
            </p>
        </div>
    )
}
