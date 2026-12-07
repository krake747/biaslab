import { Show, createSignal } from "solid-js"

import { type Answer } from "../features/prospect-theory/answers"
import { Game } from "../features/prospect-theory/game"
import { Results } from "../features/prospect-theory/results"
import { ValueChart } from "../features/prospect-theory/value-chart"
import { WeightingChart } from "../features/prospect-theory/weighting-chart"
import { Frame } from "../pattern/frame"
import { ModuleProgress, type Stage } from "../pattern/module-progress"
import { ModuleSection } from "../pattern/module-section"
import { ReferenceList, type Reference } from "../pattern/reference-list"
import { Anchor } from "../ui/anchor"
import { Heading } from "../ui/heading"

const refs: Array<Reference> = [
    {
        id: "tk79",
        label: "Kahneman and Tversky 1979, Econometrica 47(2):263–291.",
        doi: "10.2307/1914185",
    },
    {
        id: "tk92",
        label: "Tversky and Kahneman 1992, Journal of Risk and Uncertainty 5(4):297–323.",
        doi: "10.1007/BF00122574",
    },
]

export default function ProspectTheoryRoute() {
    const [answers, setAnswers] = createSignal<Array<Answer>>([])

    const current: Stage = "experiment"

    return (
        <Frame>
            <Anchor href="/">Back to the lab</Anchor>
            <h1 class="mt-4 text-2xl font-bold">Prospect Theory Playground</h1>
            <p class="mt-2 text-sm">Estimation · about 10 minutes</p>
            <div class="mt-4">
                <ModuleProgress current={current} />
            </div>
            <ModuleSection id="experiment-heading">
                <Heading id="experiment-heading">Experiment</Heading>
                <p class="mt-2">
                    Two live charts and a ten-question bet game land here. Nothing you enter leaves this page.
                </p>
                <div class="mt-6">
                    <ValueChart />
                    <WeightingChart />
                    <Game onComplete={setAnswers} />
                </div>
            </ModuleSection>
            <ModuleSection id="results-heading">
                <Heading id="results-heading">Results</Heading>
                <Show
                    when={answers().length === 10}
                    fallback={<p class="mt-2">Play the ten questions above to see your curve and ranges here.</p>}
                >
                    <Results answers={answers()} />
                </Show>
            </ModuleSection>
            <ModuleSection id="explainer-heading">
                <Heading id="explainer-heading">Explainer and sources</Heading>
                <p class="mt-2">What the experiment shows, with citations to the papers and book chapters behind it.</p>
            </ModuleSection>
            <ReferenceList refs={refs} />
        </Frame>
    )
}
