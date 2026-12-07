import { For, Show } from "solid-js"

import { Anchor } from "../ui/anchor"
import { Heading } from "../ui/heading"

export type Reference = {
    id: string
    label: string
    doi?: string
}

export function ReferenceList(props: { refs: Array<Reference> }) {
    return (
        <section aria-labelledby="references-heading" class="mt-8">
            <Heading id="references-heading">References</Heading>
            <ul class="mt-2 list-disc space-y-1 pl-5">
                <For each={props.refs}>
                    {(ref) => (
                        <li>
                            {ref.label}{" "}
                            <Show when={ref.doi} fallback={<span>no DOI listed</span>}>
                                {(doi) => <Anchor href={`https://doi.org/${doi()}`}>doi:{doi()}</Anchor>}
                            </Show>
                        </li>
                    )}
                </For>
            </ul>
        </section>
    )
}
