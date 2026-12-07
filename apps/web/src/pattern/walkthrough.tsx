import { useSearchParams } from "@solidjs/router"
import type { JSX } from "@solidjs/web"
import { For, Show, createContext, createMemo, createSignal, onSettled, useContext } from "solid-js"

import {
    type StepAnnotation,
    type WalkthroughStep,
    annotationKey,
    clampStep,
    collectAnnotations,
    formatStepParam,
    parseStepParam,
    stepAt,
} from "../core/walkthrough"
import { Button } from "../ui/button"
import { cx } from "../ui/cx"
import { AnchorContext, createAnchorRegistry } from "./anchor"

type WalkthroughState = {
    index: () => number
    step: () => WalkthroughStep | undefined
    total: () => number
    next: () => void
    back: () => void
    goTo: (index: number) => void
    reducedMotion: () => boolean
    annotations: () => ReadonlyArray<StepAnnotation>
    active: () => ReadonlySet<string>
}

const WalkthroughContext = createContext<WalkthroughState>()

export function useWalkthrough(): WalkthroughState {
    return useContext(WalkthroughContext)
}

export function Walkthrough(props: { steps: ReadonlyArray<WalkthroughStep>; children: JSX.Element }) {
    const [params, setParams] = useSearchParams<{ step?: string }>()
    const [reducedMotion, setReducedMotion] = createSignal(false)
    const anchors = createAnchorRegistry()

    const index = createMemo(() => clampStep(parseStepParam(params.step), props.steps.length))
    const step = createMemo(() => stepAt(props.steps, index()))
    const active = createMemo(() => new Set(step()?.annotations.map(annotationKey) ?? []))
    const annotations = createMemo(() => collectAnnotations(props.steps))

    const goTo = (next: number) => {
        setParams({ step: formatStepParam(clampStep(next, props.steps.length)) })
    }

    const next = () => goTo(index() + 1)
    const back = () => goTo(index() - 1)

    onSettled(() => {
        const query = window.matchMedia("(prefers-reduced-motion: reduce)")
        const update = () => setReducedMotion(query.matches)
        update()
        query.addEventListener("change", update)
        return () => query.removeEventListener("change", update)
    })

    const state: WalkthroughState = {
        index,
        step,
        total: () => props.steps.length,
        next,
        back,
        goTo,
        reducedMotion,
        annotations,
        active,
    }

    return (
        <WalkthroughContext value={state}>
            <AnchorContext value={anchors}>
                <section class="flex flex-col gap-4" aria-label="Walkthrough">
                    {props.children}
                </section>
            </AnchorContext>
        </WalkthroughContext>
    )
}

export function WalkthroughCaption() {
    const state = useWalkthrough()

    return (
        <div class="flex flex-col gap-1">
            <p aria-live="polite" class="text-sm font-semibold">
                <Show when={state.step()}>{(step) => step().text}</Show>
            </p>
            <p class="text-xs">
                Step {state.index() + 1} of {state.total()}
            </p>
        </div>
    )
}

export function WalkthroughControls() {
    const state = useWalkthrough()
    const dots = () => Array.from({ length: state.total() }, (_, index) => index)

    const onKeyDown = (event: KeyboardEvent) => {
        if (event.key === "ArrowRight") {
            event.preventDefault()
            state.next()
        }

        if (event.key === "ArrowLeft") {
            event.preventDefault()
            state.back()
        }
    }

    return (
        <div
            class="flex flex-wrap items-center gap-3"
            role="toolbar"
            aria-label="Walkthrough controls"
            tabindex="0"
            onKeyDown={onKeyDown}
        >
            <Button onClick={state.back} disabled={state.index() === 0}>
                Back
            </Button>
            <ol class="flex items-center gap-1" aria-label="Steps">
                <For each={dots()}>
                    {(index) => (
                        <li>
                            <button
                                type="button"
                                class={cx(
                                    "size-2.5 rounded-full border",
                                    index === state.index() ? "bg-stone-900" : "bg-white",
                                )}
                                aria-label={`Step ${index + 1}`}
                                aria-current={index === state.index() ? "step" : undefined}
                                onClick={() => state.goTo(index)}
                            />
                        </li>
                    )}
                </For>
            </ol>
            <Button onClick={state.next} disabled={state.index() === state.total() - 1}>
                Next
            </Button>
        </div>
    )
}
