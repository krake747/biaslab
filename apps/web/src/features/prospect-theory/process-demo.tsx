import { createSignal, onSettled } from "solid-js"

import { type ProcessNode, type ProcessNodeState, ProcessNodes } from "../../pattern/process-nodes"
import { Button } from "../../ui/button"

const nodes: ReadonlyArray<ProcessNode> = [
    { id: "edit", label: "Edit", detail: "code, combine, cancel" },
    { id: "evaluate", label: "Evaluate", detail: "value what remains" },
]

const idle: ReadonlyArray<ProcessNodeState> = ["idle", "idle"]

export function ProcessDemo() {
    const [states, setStates] = createSignal<ReadonlyArray<ProcessNodeState>>(idle)
    const [running, setRunning] = createSignal(false)
    let first: ReturnType<typeof setTimeout> | undefined
    let second: ReturnType<typeof setTimeout> | undefined

    const clear = () => {
        if (first) {
            clearTimeout(first)
        }

        if (second) {
            clearTimeout(second)
        }

        first = undefined
        second = undefined
    }

    const run = () => {
        clear()
        setRunning(true)
        setStates(["running", "idle"])
        first = setTimeout(() => {
            setStates(["done", "running"])
            second = setTimeout(() => {
                setStates(["done", "done"])
                setRunning(false)
            }, 700)
        }, 700)
    }

    const fail = () => {
        clear()
        setRunning(false)
        setStates(["done", "failed"])
    }

    onSettled(() => clear)

    return (
        <div class="mt-4 flex flex-col gap-3">
            <ProcessNodes nodes={nodes} states={states()} />
            <div class="flex flex-wrap gap-3">
                <Button onClick={run} disabled={running()}>
                    Run the two phases
                </Button>
                <Button onClick={fail} disabled={running()}>
                    Fail the second phase
                </Button>
            </div>
        </div>
    )
}
