import { For, Show, createSignal } from "solid-js"

import type { TitrationResult } from "../../core/discount"
import { AnchorProvider } from "../../pattern/anchor-provider"
import { Timeline } from "../../pattern/timeline"
import { Button } from "../../ui/button"
import { Heading } from "../../ui/heading"
import { Titration } from "./titration"

const delays = [1, 30] as const

const percentFormat = new Intl.NumberFormat("en", { style: "percent", maximumFractionDigits: 0 })

const money = (value: number) => `€${value.toFixed(value % 1 === 0 ? 0 : 2)}`
const percent = (value: number) => percentFormat.format(value)

export function PresentBias() {
    const [stage, setStage] = createSignal(0)
    const [results, setResults] = createSignal<ReadonlyArray<TitrationResult>>([])

    const done = (result: TitrationResult) => {
        setResults([...results(), result])
        setStage(stage() + 1)
    }

    const reset = () => {
        setResults([])
        setStage(0)
    }

    return (
        <AnchorProvider>
            <div class="flex flex-col gap-6">
                <Heading id="present-bias-heading">Now or later</Heading>
                <Show
                    when={delays[stage()]}
                    keyed
                    fallback={<PresentBiasResults results={results()} onReset={reset} />}
                >
                    {(delay) => (
                        <>
                            <p class="text-sm">
                                Titration {stage() + 1} of {delays.length}. Pick the option you prefer at each rung. The
                                first rung where you switch to the later amount sets your equivalent.
                            </p>
                            <Titration delayDays={delay} onDone={done} />
                        </>
                    )}
                </Show>
            </div>
        </AnchorProvider>
    )
}

function PresentBiasResults(props: { results: ReadonlyArray<TitrationResult>; onReset: () => void }) {
    const short = () => props.results.find((result) => result.delayDays === 1)
    const long = () => props.results.find((result) => result.delayDays === 30)
    const biased = () => {
        const a = short()
        const b = long()
        return a !== undefined && b !== undefined && a.dailyRate > b.dailyRate
    }

    return (
        <div class="flex flex-col gap-4">
            <For each={props.results}>
                {(result) => (
                    <div class="flex flex-col gap-2">
                        <p class="font-semibold">
                            {result.delayDays} day wait: {money(result.equivalent)} later feels like €100 now.
                        </p>
                        <p class="text-sm">Implied rate: {percent(result.dailyRate)} per day.</p>
                        <Timeline
                            duration={result.delayDays}
                            cursor={result.delayDays}
                            unit={result.delayDays === 1 ? "day" : "days"}
                            markers={[
                                { id: "now", label: "€100 now", at: 0, tone: "now" },
                                {
                                    id: "later",
                                    label: `${money(result.equivalent)} in ${result.delayDays} ${
                                        result.delayDays === 1 ? "day" : "days"
                                    }`,
                                    at: result.delayDays,
                                    tone: "later",
                                },
                            ]}
                        />
                    </div>
                )}
            </For>
            <p aria-live="polite" class="font-semibold">
                <Show
                    when={biased()}
                    fallback="Your two delays price time about the same. That is closer to exponential discounting."
                >
                    You demand a higher rate per day for the short wait than for the long wait. That gap is present
                    bias.
                </Show>
            </p>
            <p>
                <Button onClick={props.onReset}>Start again</Button>
            </p>
        </div>
    )
}
