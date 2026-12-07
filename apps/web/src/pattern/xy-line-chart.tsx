import { defineChart, lineY } from "@tanstack/charts"
import { motion } from "@tanstack/charts/motion"
import { mountChartRenderer } from "@tanstack/charts/renderer"
import { scaleLinear } from "@tanstack/charts/scales/linear"
import { createEffect, createSignal, onCleanup, onSettled } from "solid-js"

import { useAnchors } from "./anchor"

type LinePoint = { x: number; y: number }

export type LineSeries = {
    id: string
    points: Array<LinePoint>
    stroke?: string
    dash?: string
    width?: number
}

type Options = Parameters<typeof mountChartRenderer<LinePoint, number, number>>[1]

type XYLineChartProps = {
    label: string
    series: Array<LineSeries>
    xDomain: readonly [number, number]
    yDomain: readonly [number, number]
    xLabel: string
    yLabel: string
    height?: number
}

const spring = { type: "spring" as const, stiffness: 180, damping: 25, mass: 0.8 }

export function XYLineChart(props: XYLineChartProps) {
    let element: HTMLDivElement | undefined
    let applyOptions: ((options: Options) => void) | undefined
    let dispose: (() => void) | undefined
    const [mounted, setMounted] = createSignal(false)
    const anchors = useAnchors()

    const options = (): Options => ({
        definition: defineChart({
            marks: props.series.map((series) =>
                lineY(series.points, {
                    id: series.id,
                    x: "x",
                    y: "y",
                    stroke: series.stroke ?? "currentColor",
                    strokeWidth: series.width ?? 2,
                    strokeDasharray: series.dash,
                }),
            ),
            scales: {
                x: {
                    scale: scaleLinear().domain(props.xDomain),
                    axis: { label: props.xLabel, ticks: { count: 5 } },
                },
                y: {
                    scale: scaleLinear().domain(props.yDomain),
                    axis: { label: props.yLabel, ticks: { count: 5 } },
                    grid: true,
                },
            },
        }),
        ariaLabel: props.label,
        height: props.height ?? 300,
        renderer: motion({ transition: spring }),
        onRender: (context) => {
            if (!anchors) {
                return
            }

            for (const point of context.scene.points) {
                const id = `chart:${point.markId}:${point.datum.x}`
                const x = point.x
                const y = point.y
                anchors.register(id, () => {
                    const chartRect = element?.getBoundingClientRect()
                    if (!chartRect) {
                        return undefined
                    }

                    return { top: chartRect.top + y, left: chartRect.left + x, width: 0, height: 0 }
                })
            }
        },
    })

    onSettled(() => {
        if (!element) {
            return
        }

        const host = mountChartRenderer(element, options())
        applyOptions = (next) => host.update(next)
        dispose = () => host.destroy()
        setMounted(true)
    })

    createEffect(
        () => ({ next: options(), ready: mounted() }),
        (state) => {
            if (state.ready) {
                applyOptions?.(state.next)
            }
        },
    )

    onCleanup(() => dispose?.())

    return <div ref={(node) => (element = node)} />
}
