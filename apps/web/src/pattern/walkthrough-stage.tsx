import { type ParentProps, createEffect } from "solid-js"

import { useAnchors } from "./anchor"
import { AnchorProvider } from "./anchor-provider"
import { OverlayLayer } from "./overlay"
import { useWalkthrough } from "./walkthrough"

export function WalkthroughStage(props: ParentProps<{ class?: string }>) {
    const state = useWalkthrough()
    const anchors = useAnchors()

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
        <AnchorProvider class={props.class}>
            {props.children}
            <OverlayLayer />
        </AnchorProvider>
    )
}
