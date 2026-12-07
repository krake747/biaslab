export type TitrationResult = {
    delayDays: number
    equivalent: number
    dailyRate: number
    annualRate: number
}

export function impliedDailyRate(laterAmount: number, nowAmount: number, delayDays: number): number {
    if (nowAmount <= 0 || laterAmount <= 0 || delayDays <= 0) {
        return 0
    }

    return (laterAmount / nowAmount) ** (1 / delayDays) - 1
}

export function annualRate(dailyRate: number): number {
    if (dailyRate <= 0) {
        return 0
    }

    return (1 + dailyRate) ** 365 - 1
}

export function ladder(delayDays: number): ReadonlyArray<number> {
    if (delayDays >= 30) {
        return [105, 110, 120, 135, 150, 170, 200, 235, 275, 320]
    }

    return [100.5, 101, 102, 103, 105, 108, 112, 120, 135, 150]
}
