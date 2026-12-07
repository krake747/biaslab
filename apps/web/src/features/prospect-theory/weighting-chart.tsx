import { MEDIANS, weight } from "@biaslab/core"
import { For, createMemo, createSignal } from "solid-js"

import { type LineSeries, XYLineChart } from "../../pattern/xy-line-chart"
import { Button } from "../../ui/button"
import { Heading } from "../../ui/heading"
import { Slider } from "../../ui/slider"

const tableValues = [0, 0.01, 0.02, 0.05, 0.5, 0.95, 0.98, 0.99, 1]

const percent = (value: number) => `${(value * 100).toFixed(2)}%`

function sample(weigh: (p: number) => ReturnType<typeof weight>): Array<{ x: number; y: number }> {
    return Array.from({ length: 101 }, (_, index) => {
        const p = index / 100
        const result = weigh(p)

        return { x: p, y: result.ok ? result.value : 0 }
    })
}

export function WeightingChart() {
    const [gamma, setGamma] = createSignal(MEDIANS.gamma)
    const [delta, setDelta] = createSignal(MEDIANS.delta)

    const gains = createMemo(() => sample((p) => weight(p, gamma())))
    const losses = createMemo(() => sample((p) => weight(p, delta())))
    const diagonal = Array.from({ length: 101 }, (_, index) => ({ x: index / 100, y: index / 100 }))

    const series = createMemo<Array<LineSeries>>(() => [
        { id: "diagonal", points: diagonal, stroke: "#d6d3d1", dash: "2 3", width: 1.5 },
        { id: "gains", points: gains(), stroke: "#1c1917", width: 2.5 },
        { id: "losses", points: losses(), stroke: "#1c1917", dash: "7 4", width: 2 },
    ])

    const rows = createMemo(() =>
        tableValues.map((p) => {
            const gain = weight(p, gamma())
            const loss = weight(p, delta())

            return {
                p,
                gain: gain.ok ? percent(gain.value) : "n/a",
                loss: loss.ok ? percent(loss.value) : "n/a",
            }
        }),
    )

    const reset = () => {
        setGamma(MEDIANS.gamma)
        setDelta(MEDIANS.delta)
    }

    return (
        <div class="mt-10 flex flex-col gap-6">
            <Heading id="weighting-chart-heading">Decision weights for odds</Heading>
            <div class="grid gap-4 sm:grid-cols-2">
                <Slider
                    id="gamma"
                    label="Gains gamma"
                    min={0.3}
                    max={1}
                    step={0.01}
                    value={gamma()}
                    onInput={setGamma}
                />
                <Slider
                    id="delta"
                    label="Losses delta"
                    min={0.3}
                    max={1}
                    step={0.01}
                    value={delta()}
                    onInput={setDelta}
                />
            </div>
            <XYLineChart
                label="Decision weight against stated probability for gains and losses"
                series={series()}
                xDomain={[0, 1]}
                yDomain={[0, 1]}
                xLabel="stated probability"
                yLabel="decision weight"
            />
            <p class="text-sm">
                The dotted line is honest weighting. Below it, large odds are underweighted. Above it, small odds are
                overweighted. Solid is gains, dashed is losses.
            </p>
            <table class="w-full text-left text-sm">
                <caption class="sr-only">Decision weights for selected probabilities at your settings</caption>
                <thead>
                    <tr>
                        <th scope="col">Probability</th>
                        <th scope="col">Gains weight</th>
                        <th scope="col">Losses weight</th>
                    </tr>
                </thead>
                <tbody>
                    <For each={rows()}>
                        {(row) => (
                            <tr>
                                <th scope="row">{percent(row.p)}</th>
                                <td>{row.gain}</td>
                                <td>{row.loss}</td>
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
