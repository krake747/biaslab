import { Show, createSignal } from "solid-js"

import BackLink from "../pattern/back-link"
import Frame from "../pattern/frame"
import ModuleSection from "../pattern/module-section"
import PlayAgain from "../pattern/play-again"
import ReferenceList, { type Reference } from "../pattern/reference-list"
import Steps, { type Stage } from "../pattern/steps"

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
    const [runs, setRuns] = createSignal(1)
    const current: Stage = "experiment"

    return (
        <Frame>
            <BackLink href="/" label="Back to the lab" />
            <h1 class="mt-4 text-2xl font-bold">Prospect Theory Playground</h1>
            <p class="mt-2 text-sm">Estimation · about 10 minutes</p>
            <div class="mt-4">
                <Steps current={current} />
            </div>
            <ModuleSection id="experiment" title="Experiment">
                <p>Two live charts and a ten-question bet game land here. Nothing you enter leaves this page.</p>
            </ModuleSection>
            <ModuleSection id="results" title="Results">
                <Show when={runs() > 0} fallback={<p>No run yet. Play again starts a fresh one.</p>}>
                    <p>Run {runs()} of the stub. Real curves and ranges arrive with the game.</p>
                </Show>
            </ModuleSection>
            <ModuleSection id="explainer" title="Explainer and sources">
                <p>What the experiment shows, with citations to the papers and book chapters behind it.</p>
            </ModuleSection>
            <ReferenceList refs={refs} />
            <PlayAgain onReplay={() => setRuns(0)} />
        </Frame>
    )
}
