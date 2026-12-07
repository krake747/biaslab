export type Account = {
    id: string
    name: string
    segment: "startup" | "mid" | "enterprise"
    monthlyRevenue: number
    retention: number
    seats: number
}

export const sampleAccounts: Array<Account> = [
    {
        id: "a1",
        name: "Alpha Studio",
        segment: "startup",
        monthlyRevenue: 2400,
        retention: 0.62,
        seats: 4,
    },
    {
        id: "a2",
        name: "Beta Works",
        segment: "startup",
        monthlyRevenue: 3800,
        retention: 0.71,
        seats: 7,
    },
    {
        id: "a3",
        name: "Cobalt Labs",
        segment: "startup",
        monthlyRevenue: 5200,
        retention: 0.58,
        seats: 11,
    },
    {
        id: "a4",
        name: "Delta Ops",
        segment: "startup",
        monthlyRevenue: 7100,
        retention: 0.8,
        seats: 16,
    },
    {
        id: "a5",
        name: "Evergreen",
        segment: "mid",
        monthlyRevenue: 12400,
        retention: 0.74,
        seats: 38,
    },
    { id: "a6", name: "Fathom", segment: "mid", monthlyRevenue: 16800, retention: 0.86, seats: 52 },
    {
        id: "a7",
        name: "Granite",
        segment: "mid",
        monthlyRevenue: 21500,
        retention: 0.68,
        seats: 74,
    },
    { id: "a8", name: "Harbor", segment: "mid", monthlyRevenue: 27300, retention: 0.91, seats: 96 },
    {
        id: "a9",
        name: "Ironclad",
        segment: "enterprise",
        monthlyRevenue: 38900,
        retention: 0.77,
        seats: 180,
    },
    {
        id: "a10",
        name: "Juniper",
        segment: "enterprise",
        monthlyRevenue: 45600,
        retention: 0.94,
        seats: 240,
    },
    {
        id: "a11",
        name: "Keystone",
        segment: "enterprise",
        monthlyRevenue: 61200,
        retention: 0.83,
        seats: 320,
    },
    {
        id: "a12",
        name: "Lighthouse",
        segment: "enterprise",
        monthlyRevenue: 88400,
        retention: 0.96,
        seats: 410,
    },
]
