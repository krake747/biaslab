import { For, Show } from "solid-js"

import { Anchor } from "../../ui/anchor"
import { Heading } from "../../ui/heading"
import { explainers } from "./explainers"
import { references } from "./references"

function referenceById(id: string) {
    return references.find((reference) => reference.id === id)
}

export function ExplainerList() {
    return (
        <div class="flex flex-col gap-8">
            <p class="text-sm">
                Page numbers refer to the PDF of the 2011 book, which has no printed page numbers. Quoted lines are kept
                short.
            </p>
            <For each={explainers}>
                {(explainer) => (
                    <article aria-labelledby={`explainer-${explainer.id}`}>
                        <Heading id={`explainer-${explainer.id}`} class="text-lg">
                            {explainer.title}
                        </Heading>
                        <p class="mt-2">{explainer.body}</p>
                        <Show when={explainer.quote}>
                            {(quote) => (
                                <blockquote class="mt-3 border-l-2 pl-4 italic">
                                    <p>"{quote().text}"</p>
                                    <footer class="mt-1 text-sm not-italic">{quote().citation}</footer>
                                </blockquote>
                            )}
                        </Show>
                        <p class="mt-3 text-sm">
                            <span class="font-semibold">Book:</span> {explainer.book}
                        </p>
                        <p class="mt-1 text-sm">
                            <span class="font-semibold">Papers:</span>{" "}
                            <For each={explainer.paperIds}>
                                {(id, index) => {
                                    const reference = referenceById(id)

                                    return (
                                        <Show when={reference}>
                                            {(found) => (
                                                <>
                                                    {index() > 0 ? ", " : ""}
                                                    <Show when={found().doi} fallback={<span>{found().label}</span>}>
                                                        {(doi) => (
                                                            <Anchor href={`https://doi.org/${doi()}`}>
                                                                {found().label}
                                                            </Anchor>
                                                        )}
                                                    </Show>
                                                </>
                                            )}
                                        </Show>
                                    )
                                }}
                            </For>
                        </p>
                    </article>
                )}
            </For>
        </div>
    )
}
