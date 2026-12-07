import { defineChart, dot } from "@tanstack/charts"
import { mountChart } from "@tanstack/charts/dom"
import { scaleLinear } from "@tanstack/charts/scales/linear"
import { tooltip } from "@tanstack/charts/tooltip"
import { onCleanup, onSettled } from "solid-js"

import { type Account, sampleAccounts } from "./accounts"

const radiusForSeats = (seats: number) => Math.sqrt(seats) * 2.2

const definition = defineChart({
    marks: [
        dot(sampleAccounts, {
            x: "monthlyRevenue",
            y: "retention",
            r: "seats",
            rScale: radiusForSeats,
            color: "segment",
            key: (row: Account) => row.id,
        }),
    ],
    scales: {
        x: {
            scale: scaleLinear().domain([0, 92000]),
            axis: { label: "Monthly revenue (EUR)" },
            grid: true,
        },
        y: {
            scale: scaleLinear().domain([0.55, 1]),
            axis: { label: "Retention" },
            grid: true,
        },
    },
    tooltip: {
        use: tooltip,
        items: [
            { field: "name", label: "Account" },
            { field: "segment", label: "Segment" },
            { field: "seats", label: "Seats" },
            { channel: "x", label: "Monthly revenue" },
            { channel: "y", label: "Retention" },
        ],
    },
})

export function AccountsScatter() {
    let element: HTMLDivElement | undefined
    let destroy: (() => void) | undefined

    onSettled(() => {
        if (!element) {
            return
        }

        destroy = mountChart(element, {
            definition,
            height: 360,
            ariaLabel:
                "Retention against monthly revenue for twelve sample accounts, sized by seats and coloured by segment",
            onFocusChange: (point) => point?.datum,
            onSelect: (point) => point?.datum,
        }).destroy
    })

    onCleanup(() => destroy?.())

    return <div ref={(node) => (element = node)} />
}
