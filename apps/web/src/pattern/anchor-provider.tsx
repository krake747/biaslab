import { type ParentProps, onSettled } from "solid-js"

import { cx } from "../ui/cx"
import { AnchorContext, createAnchorRegistry, useAnchors } from "./anchor"

export function AnchorProvider(props: ParentProps<{ class?: string }>) {
    const parent = useAnchors()
    const own = createAnchorRegistry()
    const registry = parent ?? own
    let element: HTMLDivElement | undefined

    onSettled(() => {
        if (!element) {
            return () => {}
        }

        registry.setStage(element)
        registry.measure()

        const observer = new ResizeObserver(() => registry.measure())
        observer.observe(element)

        return () => {
            observer.disconnect()
            registry.setStage(undefined)
        }
    })

    return (
        <AnchorContext value={registry}>
            <div ref={(node) => (element = node)} class={cx("relative", props.class)}>
                {props.children}
            </div>
        </AnchorContext>
    )
}
