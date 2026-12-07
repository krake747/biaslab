import { For, Show } from "solid-js"

import { type LabModule, modules } from "./registry"

function ModuleCard(props: { module: LabModule }) {
    return (
        <>
            <Show when={props.module.path} fallback={<span class="text-lg font-semibold">{props.module.title}</span>}>
                {(path) => (
                    <a href={path()} class="text-lg font-semibold underline">
                        {props.module.title}
                    </a>
                )}
            </Show>
            <p class="mt-1">{props.module.promise}</p>
            <p class="mt-2 text-sm">
                {props.module.status === "live" ? "Open now" : "Coming soon"}
                {" · "}about {props.module.minutes} minutes{" · "}
                {props.module.nature === "estimation" ? "Estimation" : "Demo"}
            </p>
        </>
    )
}

export default function ModuleList() {
    return (
        <section aria-labelledby="modules-heading">
            <h2 id="modules-heading" class="mt-8 text-xl font-bold">
                Modules
            </h2>
            <ul class="mt-4 space-y-4">
                <For each={modules}>
                    {(module) => (
                        <li class="border p-4">
                            <ModuleCard module={module} />
                        </li>
                    )}
                </For>
            </ul>
        </section>
    )
}
