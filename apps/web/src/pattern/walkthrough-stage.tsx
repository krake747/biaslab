import { type ParentProps, createEffect, onSettled } from "solid-js"

import { cx } from "../ui/cx"
import { useAnchors } from "./anchor"
import { OverlayLayer } from "./overlay"
import { useWalkthrough } from "./walkthrough"

export function WalkthroughStage(props: ParentProps<{ class?: string }>) {
    const state = useWalkthrough()
    const anchors = useAnchors()
    let element: HTMLDivElement | undefined

    onSettled(() => {
        if (!element || !anchors) {
            return () => {}
        }

        anchors.setStage(element)
        anchors.measure()

        const observer = new ResizeObserver(() => anchors.measure())
        observer.observe(element)

        return () => {
            observer.disconnect()
            anchors.setStage(undefined)
        }
    })

    createEffect(
        () => state.index(),
        () => {
            if (!anchors) {
                return () => {}
            }

            anchors.measure()
            const frame = requestAnimationFrame(() => anchors.measure())
            return () => cancelAnimationFrame(frame)
        },
    )

    return (
        <div ref={(node) => (element = node)} class={cx("relative", props.class)}>
            {props.children}
            <OverlayLayer />
        </div>
    )
}
