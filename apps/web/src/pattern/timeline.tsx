import { For, Show } from "solid-js"

import { cx } from "../ui/cx"
import { anchor } from "./anchor"

type TimelineMarker = {
    id: string
    label: string
    at: number
    tone?: "now" | "later"
}

export function Timeline(props: {
    markers: ReadonlyArray<TimelineMarker>
    duration: number
    cursor?: number
    unit?: string
}) {
    const position = (value: number) => {
        if (props.duration <= 0) {
            return "0%"
        }

        return `${Math.max(0, Math.min(1, value / props.duration)) * 100}%`
    }

    const alignment = (value: number) => {
        const ratio = props.duration > 0 ? value / props.duration : 0
        if (ratio <= 0.01) {
            return { transform: "translateX(0)", class: "items-start" }
        }

        if (ratio >= 0.99) {
            return { transform: "translateX(-100%)", class: "items-end" }
        }

        return { transform: "translateX(-50%)", class: "items-center" }
    }

    return (
        <div class="flex flex-col gap-2">
            <div class="timeline-track relative mx-2 h-20">
                <For each={props.markers}>
                    {(marker) => {
                        const align = alignment(marker.at)

                        return (
                            <div
                                ref={anchor(`timeline:${marker.id}`)}
                                class={cx("absolute bottom-0 flex flex-col gap-1", align.class)}
                                style={{ left: position(marker.at), transform: align.transform }}
                            >
                                <span class="text-xs font-semibold whitespace-nowrap">{marker.label}</span>
                                <span
                                    class={cx(
                                        "size-3 rounded-full border-2 border-stone-900",
                                        marker.tone === "later" ? "bg-white" : "bg-stone-900",
                                    )}
                                />
                            </div>
                        )
                    }}
                </For>
                <Show when={props.cursor !== undefined}>
                    <div
                        class="timeline-cursor absolute bottom-0 h-full w-0.5 bg-stone-900/30 transition-[left] duration-500"
                        style={{ left: position(props.cursor ?? 0) }}
                    />
                </Show>
            </div>
            <div class="flex justify-between text-xs text-stone-600">
                <span>now</span>
                <span>
                    {props.duration} {props.unit ?? "days"}
                </span>
            </div>
        </div>
    )
}
