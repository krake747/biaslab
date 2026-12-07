import type { Walkthrough } from "../../core/walkthrough"

export const prospectWalkthrough: Walkthrough = {
    id: "prospect-theory",
    steps: [
        {
            id: "start",
            text: "Prospect theory replaces the straight line of expected value with a curve.",
            reveal: [],
            annotations: [],
        },
        {
            id: "axes",
            text: "Outcomes run from losses on the left to gains on the right.",
            reveal: [],
            annotations: [{ kind: "cursor", anchor: "value-chart" }],
        },
        {
            id: "textbook",
            text: "The dashed line is the 1992 estimate: a gain curve and a steeper loss curve.",
            reveal: ["textbook"],
            annotations: [{ kind: "glow", anchor: "value-chart", tone: "yellow" }],
        },
        {
            id: "yours",
            text: "Your sliders bend the solid curve. It starts at the 1992 medians.",
            reveal: ["textbook", "yours"],
            annotations: [{ kind: "cursor", anchor: "value-chart" }],
        },
        {
            id: "reference",
            text: "The reference point sits at zero. Gains and losses are read from there, not from wealth.",
            reveal: ["textbook", "yours"],
            annotations: [
                { kind: "cursor", anchor: "chart:yours:0", cursor: "pointer" },
                { kind: "mark", anchor: "chart:yours:0", tone: "blue" },
            ],
        },
        {
            id: "kink",
            text: "Below zero the curve drops faster than it rises above it. That bend is loss aversion.",
            reveal: ["textbook", "yours"],
            annotations: [
                { kind: "squiggle", anchor: "chart:yours:-100", tone: "red" },
                { kind: "say", anchor: "chart:yours:-100", text: "steeper" },
                { kind: "burst", anchor: "chart:yours:-100", emoji: "⚠️", count: 3 },
            ],
        },
    ],
}
