type Explainer = {
    id: string
    title: string
    paperIds: Array<string>
    book: string
    body: string
    quote?: { text: string; citation: string }
    figure?: { kind: "reference-sets" } | { kind: "editing-phases" }
}

export const explainers: Array<Explainer> = [
    {
        id: "reference-dependence",
        title: "Reference dependence",
        paperIds: ["kt1979"],
        book: "Ch. 25 Bernoulli's Errors, p. 226, problems 3 and 4 on p. 236; Ch. 26 Prospect Theory, p. 234 and p. 237",
        body: "Outcomes are judged as gains or losses from a reference point, usually the status quo. The same euro can feel like a win or a loss depending on what you expected. That is why a pay rise can disappoint when a colleague gets more.",
        figure: { kind: "reference-sets" },
    },
    {
        id: "loss-aversion",
        title: "Loss aversion",
        paperIds: ["kt1979", "tk1992"],
        book: "Ch. 26 Prospect Theory, p. 239; Ch. 27 The Endowment Effect, p. 244; Ch. 28 Bad Events, p. 253",
        body: "Losses weigh more than equal gains. The 1992 estimate puts the ratio near 2.25, so losing 100 euros hurts roughly like winning 225. The median below the chart is the same estimate, shown with its uncertainty.",
        quote: {
            text: "losses loom larger than gains",
            citation: "Thinking, Fast and Slow, Ch. 26, p. 239",
        },
    },
    {
        id: "diminishing-sensitivity",
        title: "Diminishing sensitivity",
        paperIds: ["kt1979", "tk1992"],
        book: "Ch. 26 Prospect Theory, pp. 237-238 and p. 240",
        body: "The value curve flattens as amounts grow. A second 100 euros moves you less than the first, on both sides of the reference point. This is the same idea as diminishing marginal utility, applied to gains and losses separately.",
    },
    {
        id: "probability-weighting",
        title: "Probability weighting",
        paperIds: ["kt1979", "tk1992", "prelec1998", "gonzalez1999"],
        book: "Ch. 29 The Fourfold Pattern, p. 261, weights on pp. 264-265",
        body: "People do not treat odds linearly. Small chances get more weight than they deserve and large chances less, so the decision weight curve is steep near 0 and near 1. The book reports weights of 8.1 at 2 percent and 87.1 at 98 percent, from a curve with one shape parameter.",
    },
    {
        id: "fourfold-pattern",
        title: "The fourfold pattern",
        paperIds: ["kt1979", "tk1992"],
        book: "Ch. 29 The Fourfold Pattern, p. 267; Ch. 30 Rare Events, p. 271",
        body: "The pattern combines weighting and curvature. People are risk seeking for small-chance gains and large-chance losses, and risk averse for large-chance gains and small-chance losses. The four bets in this module are taken from that pattern.",
    },
    {
        id: "framing",
        title: "Framing",
        paperIds: ["tk1981"],
        book: "Ch. 34 Frames and Reality, p. 307 and p. 311; Ch. 31 Risk Policies, p. 282",
        body: "Wording changes choices when the outcomes do not change. The Asian disease problem gave opposite majorities for two descriptions of the same programmes. A gain frame invites caution, a loss frame invites risk.",
    },
    {
        id: "certainty-effect",
        title: "The certainty effect",
        paperIds: ["kt1979"],
        book: "Ch. 29 The Fourfold Pattern, pp. 263-264",
        body: "A sure outcome is weighted more than the same probability inside a gamble. In the 1979 problems, 82 percent took a sure 2,400 over a gamble, and 83 percent took the gamble once the sure option was removed, even though the comparison was the same. The sample was 72 students, so treat the percentages as the paper's result, not a law of nature.",
    },
    {
        id: "editing-evaluation",
        title: "Editing and evaluation",
        paperIds: ["kt1979"],
        book: "Not named in the book",
        body: "The 1979 theory runs in two phases. An editing phase codes outcomes as gains or losses, combines equal outcomes, and cancels shared parts, then an evaluation phase values what remains. The 1992 cumulative version drops the editing phase and values the whole prospect directly.",
        figure: { kind: "editing-phases" },
    },
    {
        id: "1979-versus-1992",
        title: "1979 versus 1992",
        paperIds: ["kt1979", "tk1992", "barberis2013"],
        book: "Notes to Ch. 30, p. 421",
        body: "The 1979 version weights each probability on its own, covers at most two non-zero outcomes, and can predict choices that are dominated. The 1992 version weights cumulative probabilities, takes any number of outcomes, separates the curves for gains and losses, and removes the dominance problem. This playground uses the 1992 shapes.",
    },
]
