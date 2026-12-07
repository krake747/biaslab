import { createMemo, createUniqueId } from "solid-js"

import { type SetInput, intersectionRect, layoutSets, setViewport } from "../core/set-diagram"
import { useAnchors } from "./anchor"

export function SetDiagram(props: { data: SetInput; valid?: boolean; class?: string }) {
    let svg: SVGSVGElement | undefined
    const anchors = useAnchors()
    const layout = createMemo(() => layoutSets(props.data))
    const id = createUniqueId()
    const hatch = `set-hatch-${id}`
    const mask = `set-mask-${id}`

    const toScreen = (x: number, y: number, width: number, height: number) => {
        const rect = svg?.getBoundingClientRect()
        if (!rect) {
            return undefined
        }

        const scale = rect.width / setViewport
        return {
            top: rect.top + y * scale,
            left: rect.left + x * scale,
            width: width * scale,
            height: height * scale,
        }
    }

    const circleRect = (circle: { cx: number; cy: number; r: number }) =>
        toScreen(circle.cx - circle.r, circle.cy - circle.r, circle.r * 2, circle.r * 2)

    if (anchors) {
        anchors.register("set", () => toScreen(0, 0, setViewport, setViewport))
        anchors.register("set-left", () => circleRect(layout().left))
        anchors.register("set-right", () => circleRect(layout().right))
        anchors.register("set-intersection", () => {
            const lens = intersectionRect(layout().left, layout().right)
            return toScreen(lens.x, lens.y, lens.width, lens.height)
        })
    }

    return (
        <svg
            ref={(node) => (svg = node)}
            viewBox={`0 0 ${setViewport} ${setViewport}`}
            class="h-auto w-full max-w-xs overflow-visible"
            role="img"
            aria-label={`${props.data.leftLabel} and ${props.data.rightLabel}`}
        >
            <defs>
                <pattern
                    id={hatch}
                    width="8"
                    height="8"
                    patternTransform="rotate(45 0 0)"
                    patternUnits="userSpaceOnUse"
                >
                    <line
                        x1="0"
                        y1="0"
                        x2="0"
                        y2="8"
                        stroke={props.valid === false ? "#ef4444" : "#22c55e"}
                        stroke-width="1.5"
                        opacity="0.55"
                    />
                </pattern>
                <mask id={mask}>
                    <circle fill="white" cx={layout().right.cx} cy={layout().right.cy} r={layout().right.r} />
                </mask>
            </defs>
            <circle
                cx={layout().left.cx}
                cy={layout().left.cy}
                r={layout().left.r}
                fill="rgba(28, 25, 23, 0.08)"
                stroke="#1c1917"
                stroke-width="1.5"
            />
            <circle
                cx={layout().right.cx}
                cy={layout().right.cy}
                r={layout().right.r}
                fill="rgba(28, 25, 23, 0.04)"
                stroke="#78716c"
                stroke-width="1.5"
            />
            <circle
                cx={layout().left.cx}
                cy={layout().left.cy}
                r={layout().left.r}
                fill={`url(#${hatch})`}
                mask={`url(#${mask})`}
            />
            <text
                x={layout().leftLabel.x}
                y={layout().leftLabel.y}
                text-anchor="middle"
                class="fill-stone-700 text-[10px] font-semibold"
            >
                {props.data.leftLabel}
            </text>
            <text
                x={layout().rightLabel.x}
                y={layout().rightLabel.y}
                text-anchor="middle"
                class="fill-stone-700 text-[10px] font-semibold"
            >
                {props.data.rightLabel}
            </text>
        </svg>
    )
}
