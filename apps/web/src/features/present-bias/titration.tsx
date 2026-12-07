import { createMemo, createSignal } from "solid-js"

import { type TitrationResult, annualRate, impliedDailyRate, ladder } from "../../core/discount"
import { Timeline } from "../../pattern/timeline"
import { Button } from "../../ui/button"

const nowAmount = 100

export function Titration(props: { delayDays: number; onDone: (result: TitrationResult) => void }) {
    const amounts = ladder(props.delayDays)
    const [answers, setAnswers] = createSignal<ReadonlyArray<"now" | "later">>([])
    const index = createMemo(() => answers().length)
    const current = createMemo(() => amounts[index()] ?? amounts[amounts.length - 1] ?? nowAmount)

    const finish = (value: number) => {
        const dailyRate = impliedDailyRate(value, nowAmount, props.delayDays)
        props.onDone({ delayDays: props.delayDays, equivalent: value, dailyRate, annualRate: annualRate(dailyRate) })
    }

    const chooseNow = () => {
        const next = [...answers(), "now" as const]
        setAnswers(next)
        if (next.length === amounts.length) {
            finish(current())
        }
    }

    const chooseLater = () => {
        const value = current()
        const at = index()
        const lower = at === 0 ? value : (amounts[at - 1] ?? value)
        finish(at === 0 ? value : (lower + value) / 2)
    }

    const money = (value: number) => `€${value.toFixed(value % 1 === 0 ? 0 : 2)}`

    const unit = () => (props.delayDays === 1 ? "day" : "days")

    return (
        <div class="flex flex-col gap-4">
            <p class="text-sm font-semibold">
                Question {index() + 1} of {amounts.length}
            </p>
            <p class="text-lg font-semibold">
                Take €100 now, or {money(current())} in {props.delayDays} {unit()}?
            </p>
            <div class="flex flex-wrap gap-3">
                <Button onClick={chooseNow}>€100 now</Button>
                <Button onClick={chooseLater}>{money(current())} later</Button>
            </div>
            <Timeline
                duration={props.delayDays}
                cursor={props.delayDays}
                unit={unit()}
                markers={[
                    { id: "now", label: "€100 now", at: 0, tone: "now" },
                    {
                        id: "later",
                        label: `${money(current())} in ${props.delayDays} ${unit()}`,
                        at: props.delayDays,
                        tone: "later",
                    },
                ]}
            />
        </div>
    )
}
