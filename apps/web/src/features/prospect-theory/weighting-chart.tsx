import { MEDIANS, weight } from "@biaslab/core"
import { For, createMemo, createSignal } from "solid-js"

import { Chart, type Series } from "../../pattern/chart"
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

    const series = createMemo<Array<Series>>(() => [
        { id: "diagonal", points: diagonal, dash: "2 3", opacity: 0.35 },
        { id: "gains", points: gains() },
        { id: "losses", points: losses(), dash: "7 4" },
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
            <Chart
                label="Decision weight against stated probability for gains and losses"
                summary="The diagonal is honest weighting. Below it, large odds are underweighted. Above it, small odds are overweighted. Solid is gains, dashed is losses."
                series={series()}
                xDomain={[0, 1]}
                yDomain={[0, 1]}
                xTicks={[0, 0.25, 0.5, 0.75, 1]}
                yTicks={[0, 0.25, 0.5, 0.75, 1]}
                xLabel="stated probability"
                yLabel="decision weight"
            />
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
