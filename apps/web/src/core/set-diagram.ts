export type SetInput = {
    leftLabel: string
    leftCount: number
    rightLabel: string
    rightCount: number
    overlap: number
}

type SetRelationship = "perfectOverlap" | "leftContainsRight" | "rightContainsLeft" | "disjoint" | "partialOverlap"

type SetCircle = {
    cx: number
    cy: number
    r: number
}

type SetLabel = {
    x: number
    y: number
}

type SetLayout = {
    relationship: SetRelationship
    left: SetCircle
    right: SetCircle
    leftLabel: SetLabel
    rightLabel: SetLabel
}

export const setViewport = 200

const center = setViewport / 2
const minimumRadius = 10

export function classifyRelationship(input: SetInput): SetRelationship {
    const left = Math.max(0, input.leftCount)
    const right = Math.max(0, input.rightCount)
    const overlap = Math.max(0, Math.min(input.overlap, left, right))

    if (left === right && overlap === left) {
        return "perfectOverlap"
    }

    if (left > right && overlap === right) {
        return "leftContainsRight"
    }

    if (right > left && overlap === left) {
        return "rightContainsLeft"
    }

    if (overlap === 0) {
        return "disjoint"
    }

    return "partialOverlap"
}

export function layoutSets(input: SetInput): SetLayout {
    const relationship = classifyRelationship(input)
    const maxCount = Math.max(input.leftCount, input.rightCount, 1)
    const scale = 62 / Math.sqrt(maxCount)
    const leftRadius = Math.max(minimumRadius, Math.sqrt(Math.max(0, input.leftCount)) * scale)
    const rightRadius = Math.max(minimumRadius, Math.sqrt(Math.max(0, input.rightCount)) * scale)

    const circles = (left: SetCircle, right: SetCircle): { left: SetCircle; right: SetCircle } => {
        const span = Math.max(left.cx + left.r, right.cx + right.r) - Math.min(left.cx - left.r, right.cx - right.r)
        const limit = setViewport - 20

        if (span <= limit) {
            return { left, right }
        }

        const factor = limit / span
        return {
            left: { cx: center + (left.cx - center) * factor, cy: left.cy, r: left.r * factor },
            right: { cx: center + (right.cx - center) * factor, cy: right.cy, r: right.r * factor },
        }
    }

    if (
        relationship === "perfectOverlap" ||
        relationship === "leftContainsRight" ||
        relationship === "rightContainsLeft"
    ) {
        const fitted = circles({ cx: center, cy: center, r: leftRadius }, { cx: center, cy: center, r: rightRadius })

        return withLabels(relationship, fitted.left, fitted.right)
    }

    if (relationship === "disjoint") {
        const gap = 12
        const distance = leftRadius + rightRadius + gap
        const fitted = circles(
            { cx: center - distance / 2, cy: center, r: leftRadius },
            { cx: center + distance / 2, cy: center, r: rightRadius },
        )

        return withLabels(relationship, fitted.left, fitted.right)
    }

    const smaller = Math.min(Math.max(0, input.leftCount), Math.max(0, input.rightCount))
    const overlapRatio = smaller === 0 ? 0 : Math.min(1, Math.max(0, input.overlap) / smaller)
    const distance = Math.max(
        Math.abs(leftRadius - rightRadius) + 4,
        (leftRadius + rightRadius) * (1 - 0.45 * overlapRatio),
    )
    const fitted = circles(
        { cx: center - distance / 2, cy: center, r: leftRadius },
        { cx: center + distance / 2, cy: center, r: rightRadius },
    )

    return withLabels(relationship, fitted.left, fitted.right)
}

function withLabels(relationship: SetRelationship, left: SetCircle, right: SetCircle): SetLayout {
    const leftLabel = {
        x: left.cx,
        y: Math.max(10, left.cy - left.r - 12),
    }
    const rightLabel = {
        x: right.cx,
        y: Math.min(setViewport - 6, right.cy + right.r + 16),
    }

    return { relationship, left, right, leftLabel, rightLabel }
}

export function intersectionRect(
    left: SetCircle,
    right: SetCircle,
): {
    x: number
    y: number
    width: number
    height: number
} {
    const distance = Math.abs(left.cx - right.cx)
    const width = Math.max(0, left.r + right.r - distance)
    const height = 2 * Math.min(left.r, right.r)

    return {
        x: (left.cx + right.cx) / 2 - width / 2,
        y: left.cy - height / 2,
        width,
        height,
    }
}
