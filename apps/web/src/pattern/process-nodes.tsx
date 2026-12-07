import { For, Show } from "solid-js"

import { cx } from "../ui/cx"

export type ProcessNodeState = "idle" | "running" | "done" | "failed"

export type ProcessNode = {
    id: string
    label: string
    detail?: string
}

export function ProcessNodes(props: { nodes: ReadonlyArray<ProcessNode>; states: ReadonlyArray<ProcessNodeState> }) {
    return (
        <ol class="flex flex-wrap items-center gap-2" aria-label="Process">
            <For each={props.nodes}>
                {(node, index) => (
                    <li class="flex items-center gap-2">
                        <div class={cx("process-node", `process-node-${props.states[index()] ?? "idle"}`)}>
                            <span class="text-sm font-semibold">{node.label}</span>
                            <Show when={node.detail}>
                                {(detail) => <span class="text-xs text-stone-600">{detail()}</span>}
                            </Show>
                            <span class="sr-only">{props.states[index()] ?? "idle"}</span>
                        </div>
                        <Show when={index() < props.nodes.length - 1}>
                            <span aria-hidden="true" class="text-stone-400">
                                {"\u2192"}
                            </span>
                        </Show>
                    </li>
                )}
            </For>
        </ol>
    )
}
