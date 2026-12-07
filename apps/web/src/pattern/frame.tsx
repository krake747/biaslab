import { type ParentProps } from "solid-js"

import { Anchor } from "../ui/anchor"

function SkipLink() {
    return (
        <a
            href="#main"
            class="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-50 focus:bg-white focus:px-3 focus:py-2"
        >
            Skip to content
        </a>
    )
}

export function Frame(props: ParentProps) {
    return (
        <>
            <SkipLink />
            <header class="border-b">
                <nav aria-label="Primary" class="mx-auto flex max-w-prose items-center justify-between px-4 py-3">
                    <Anchor href="/" class="font-semibold">
                        biaslab
                    </Anchor>
                </nav>
            </header>
            <main id="main" class="mx-auto w-full max-w-prose flex-1 px-4 py-8">
                {props.children}
            </main>
            <footer class="border-t">
                <p class="mx-auto max-w-prose px-4 py-4 text-sm">Hypothetical euros only. Nothing is stored or sent.</p>
            </footer>
        </>
    )
}
