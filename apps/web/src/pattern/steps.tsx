import { For } from "solid-js"

export type Stage = "experiment" | "results" | "explainer"

const stages: Array<{ id: Stage; label: string }> = [
    { id: "experiment", label: "Experiment" },
    { id: "results", label: "Results" },
    { id: "explainer", label: "Explainer and sources" },
]

export default function Steps(props: { current: Stage }) {
    return (
        <nav aria-label="Module progress">
            <ol class="flex gap-4">
                <For each={stages}>
                    {(stage) => (
                        <li aria-current={props.current === stage.id ? "step" : undefined}>
                            <span class={props.current === stage.id ? "font-bold" : undefined}>{stage.label}</span>
                        </li>
                    )}
                </For>
            </ol>
        </nav>
    )
}
