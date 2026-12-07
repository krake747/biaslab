import { For, Show } from "solid-js"

import { Anchor } from "../../ui/anchor"
import { type LabModule, modules } from "./registry"

export function ModuleList() {
    return (
        <section aria-labelledby="modules-heading">
            <h2 id="modules-heading" class="mt-8 text-xl font-bold">
                Modules
            </h2>
            <ul class="mt-4 space-y-4">
                <For each={modules}>
                    {(module) => (
                        <li class="border p-4">
                            <ModuleTitle module={module} />
                            <p class="mt-1">{module.promise}</p>
                            <p class="mt-2 text-sm">
                                <Show when={module.status === "live"} fallback="Coming soon">
                                    Open now
                                </Show>
                                {" · "}about {module.minutes} minutes{" · "}
                                <Show when={module.nature === "estimation"} fallback="Demo">
                                    Estimation
                                </Show>
                            </p>
                        </li>
                    )}
                </For>
            </ul>
        </section>
    )
}

function ModuleTitle(props: { module: LabModule }) {
    return (
        <Show when={props.module.path} fallback={<span class="text-lg font-semibold">{props.module.title}</span>}>
            {(path) => (
                <Anchor href={path()} class="text-lg font-semibold">
                    {props.module.title}
                </Anchor>
            )}
        </Show>
    )
}
