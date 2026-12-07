import { For } from "solid-js"

export type Series = {
    id: string
    points: Array<{ x: number; y: number }>
    dashed?: boolean
    dash?: string
    opacity?: number
}

type ChartProps = {
    label: string
    summary: string
    series: Array<Series>
    xDomain: readonly [number, number]
    yDomain: readonly [number, number]
    xTicks: Array<number>
    yTicks: Array<number>
    xLabel: string
    yLabel: string
}

const width = 480
const height = 300
const padding = { top: 12, right: 12, bottom: 40, left: 44 }

function scale(value: number, domain: readonly [number, number], size: number): number {
    const [low, high] = domain
    return ((value - low) / (high - low)) * size
}

function path(
    points: Array<{ x: number; y: number }>,
    xDomain: readonly [number, number],
    yDomain: readonly [number, number],
): string {
    const innerWidth = width - padding.left - padding.right
    const innerHeight = height - padding.top - padding.bottom

    return points
        .map((point, index) => {
            const x = padding.left + scale(point.x, xDomain, innerWidth)
            const y = height - padding.bottom - scale(point.y, yDomain, innerHeight)

            return `${index === 0 ? "M" : "L"}${x.toFixed(2)} ${y.toFixed(2)}`
        })
        .join(" ")
}

export function niceTicks(domain: readonly [number, number], count = 5): Array<number> {
    const span = domain[1] - domain[0]
    const raw = span / count
    const magnitude = 10 ** Math.floor(Math.log10(raw))
    const normalized = raw / magnitude
    const step = (normalized <= 1 ? 1 : normalized <= 2 ? 2 : normalized <= 5 ? 5 : 10) * magnitude
    const start = Math.ceil(domain[0] / step) * step
    const ticks: Array<number> = []

    for (let value = start; value <= domain[1] + 1e-9; value += step) {
        ticks.push(Math.round(value * 100) / 100)
    }

    return ticks
}

export function Chart(props: ChartProps) {
    const innerWidth = width - padding.left - padding.right
    const innerHeight = height - padding.top - padding.bottom
    const yZero = height - padding.bottom - scale(0, props.yDomain, innerHeight)

    return (
        <figure>
            <svg viewBox={`0 0 ${width} ${height}`} role="img" aria-label={props.label} class="w-full">
                <For each={props.yTicks}>
                    {(tick) => (
                        <g>
                            <line
                                x1={padding.left}
                                x2={width - padding.right}
                                y1={height - padding.bottom - scale(tick, props.yDomain, innerHeight)}
                                y2={height - padding.bottom - scale(tick, props.yDomain, innerHeight)}
                                stroke="currentColor"
                                stroke-opacity="0.15"
                            />
                            <text
                                x={padding.left - 6}
                                y={height - padding.bottom - scale(tick, props.yDomain, innerHeight) + 4}
                                text-anchor="end"
                                font-size="10"
                            >
                                {tick}
                            </text>
                        </g>
                    )}
                </For>
                <line
                    x1={padding.left}
                    x2={width - padding.right}
                    y1={yZero}
                    y2={yZero}
                    stroke="currentColor"
                    stroke-opacity="0.5"
                />
                <For each={props.xTicks}>
                    {(tick) => (
                        <text
                            x={padding.left + scale(tick, props.xDomain, innerWidth)}
                            y={height - padding.bottom + 14}
                            text-anchor="middle"
                            font-size="10"
                        >
                            {tick}
                        </text>
                    )}
                </For>
                <For each={props.series}>
                    {(series) => (
                        <path
                            d={path(series.points, props.xDomain, props.yDomain)}
                            fill="none"
                            stroke="currentColor"
                            stroke-width={series.dashed ? 1.5 : 2.5}
                            stroke-dasharray={series.dash ?? (series.dashed ? "5 4" : undefined)}
                            stroke-opacity={series.opacity ?? (series.dashed ? 0.5 : 1)}
                        />
                    )}
                </For>
                <text x={width / 2} y={height - 2} text-anchor="middle" font-size="10">
                    {props.xLabel}
                </text>
                <text x={4} y={padding.top} font-size="10">
                    {props.yLabel}
                </text>
            </svg>
            <figcaption class="mt-2 text-sm">{props.summary}</figcaption>
        </figure>
    )
}
