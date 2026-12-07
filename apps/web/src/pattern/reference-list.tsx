import { For } from "solid-js"

export type Reference = {
    id: string
    label: string
    doi: string | undefined
}

export default function ReferenceList(props: { refs: Array<Reference> }) {
    return (
        <section aria-labelledby="references-heading" class="mt-8">
            <h2 id="references-heading" class="text-xl font-bold">
                References
            </h2>
            <ul class="mt-2 list-disc space-y-1 pl-5">
                <For each={props.refs}>
                    {(ref) => (
                        <li>
                            {ref.label}{" "}
                            {ref.doi ? (
                                <a href={`https://doi.org/${ref.doi}`} class="underline">
                                    doi:{ref.doi}
                                </a>
                            ) : (
                                <span>no DOI listed</span>
                            )}
                        </li>
                    )}
                </For>
            </ul>
        </section>
    )
}
