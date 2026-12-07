const waveHeight = 2
const waveLength = 8

export function squigglePath(width: number): string {
    if (width <= 0) {
        return ""
    }

    const points: Array<string> = [`M0,${waveHeight}`]
    let x = 0

    while (x < width) {
        const nextX = Math.min(x + waveLength / 2, width)
        const controlX = x + waveLength / 4
        const controlY = x % waveLength === 0 ? 0 : waveHeight * 2
        points.push(`Q${controlX},${controlY} ${nextX},${waveHeight}`)
        x = nextX
    }

    return points.join(" ")
}
