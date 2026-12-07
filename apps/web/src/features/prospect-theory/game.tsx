import { type Choice, type Item, itemBank, ladderGain, ladderNext, ladderStart } from "@biaslab/core"
import { Show, createMemo, createSignal } from "solid-js"

import { Button } from "../../ui/button"
import { Heading } from "../../ui/heading"
import { type Answer, ladderSteps } from "./answers"

const euro = (amount: number) => `€${amount.toFixed(amount % 1 === 0 ? 0 : 2)}`

function shuffled(items: Array<Item>): Array<Item> {
    return items
        .map((item) => ({ item, key: Math.random() }))
        .sort((left, right) => left.key - right.key)
        .map((entry) => entry.item)
}

export function Game(props: { onComplete: (answers: Array<Answer>) => void }) {
    const [history, setHistory] = createSignal<Array<Answer>>([])
    const [order, setOrder] = createSignal(shuffled(itemBank()))

    const step = () => history().length
    const total = () => ladderSteps + order().length

    const bracket = createMemo(() => {
        let current = ladderStart()
        for (const answer of history().slice(0, ladderSteps)) {
            current = ladderNext(current, answer.choice)
        }

        return current
    })

    const currentItem = createMemo(() => {
        const index = step() - ladderSteps
        if (index < 0) {
            return undefined
        }

        return order().at(index)
    })

    const choose = (choice: Choice) => {
        const item = currentItem()
        const id = item?.id ?? `A${step() + 1}`
        const next = [...history(), { id, choice }]
        setHistory(next)
        if (next.length === total()) {
            props.onComplete(next)
        }
    }

    const back = () => {
        setHistory(history().slice(0, -1))
    }

    const restart = () => {
        setHistory([])
        setOrder(shuffled(itemBank()))
        props.onComplete([])
    }

    const prompt = createMemo(() => {
        if (step() < ladderSteps) {
            return `A coin flip: heads you win ${euro(ladderGain(bracket()))}, tails you lose ${euro(100)}.`
        }

        const item = currentItem()
        if (!item) {
            return ""
        }

        const odds = `${(item.chance * 100).toFixed(0)}% chance`
        return item.domain === "gains"
            ? `${odds} of winning ${euro(item.amount)}, or ${euro(item.sure)} for sure.`
            : `${odds} of losing ${euro(item.amount)}, or losing ${euro(item.sure)} for sure.`
    })

    const gambleLabel = () => {
        if (step() < ladderSteps) {
            return "Take the bet"
        }

        return currentItem()?.domain === "losses" ? "Take the risky loss" : "Take the chance"
    }

    const sureLabel = () => {
        if (step() < ladderSteps) {
            return "Take nothing"
        }

        const item = currentItem()
        if (!item) {
            return "Take the sure option"
        }

        return item.domain === "losses" ? `Lose ${euro(item.sure)} for sure` : `Take ${euro(item.sure)} for sure`
    }

    return (
        <div class="mt-10 flex flex-col gap-4">
            <Heading id="game-heading">The bet game</Heading>
            <Show
                when={step() < total()}
                fallback={
                    <div class="flex flex-col gap-4">
                        <p>That is all ten answers. The results below read them back.</p>
                        <p>
                            <Button onClick={restart}>Play again</Button>
                        </p>
                    </div>
                }
            >
                <p class="text-sm">
                    Question {step() + 1} of {total()}
                </p>
                <progress value={step()} max={total()} class="w-full" aria-label="Game progress" />
                <p aria-live="polite" class="text-lg font-semibold">
                    {prompt()}
                </p>
                <div class="flex flex-wrap gap-3">
                    <Button onClick={() => choose("gamble")}>{gambleLabel()}</Button>
                    <Button onClick={() => choose("sure")}>{sureLabel()}</Button>
                </div>
                <p>
                    <Button onClick={back} disabled={step() === 0}>
                        Back
                    </Button>
                </p>
            </Show>
        </div>
    )
}
