export type LabModule = {
    slug: string
    title: string
    promise: string
    status: "live" | "coming"
    minutes: number
    nature: "estimation" | "demo"
    path: string | undefined
}

export const modules: Array<LabModule> = [
    {
        slug: "prospect-theory",
        title: "Prospect Theory Playground",
        promise: "Two live charts and a ten-question bet game about gains, losses, and odds.",
        status: "live",
        minutes: 10,
        nature: "estimation",
        path: "/prospect-theory",
    },
    {
        slug: "overconfidence",
        title: "Overconfidence Calibration",
        promise: "Ten interval estimates. How often does reality land inside your 90%?",
        status: "coming",
        minutes: 10,
        nature: "estimation",
        path: undefined,
    },
    {
        slug: "present-bias",
        title: "Present Bias",
        promise: "Two titrations find the discount rate where now stops beating later.",
        status: "coming",
        minutes: 5,
        nature: "estimation",
        path: undefined,
    },
    {
        slug: "disposition",
        title: "Disposition Effect Game",
        promise: "Ten seeded stocks. Which winners do you sell, which losers do you keep?",
        status: "coming",
        minutes: 10,
        nature: "estimation",
        path: undefined,
    },
    {
        slug: "anchoring",
        title: "Anchoring Demo",
        promise: "One random number, one estimate. See the published pull of anchors.",
        status: "coming",
        minutes: 3,
        nature: "demo",
        path: undefined,
    },
    {
        slug: "mental-accounting",
        title: "Mental Accounting Demo",
        promise: "The lost-ticket question, both wordings, against the published split.",
        status: "coming",
        minutes: 3,
        nature: "demo",
        path: undefined,
    },
]
