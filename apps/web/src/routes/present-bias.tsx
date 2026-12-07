import { PresentBias } from "../features/present-bias/present-bias"
import { references } from "../features/present-bias/references"
import { Frame } from "../pattern/frame"
import { ModuleProgress, type Stage } from "../pattern/module-progress"
import { ModuleSection } from "../pattern/module-section"
import { ReferenceList } from "../pattern/reference-list"
import { Anchor } from "../ui/anchor"
import { Heading } from "../ui/heading"

export default function PresentBiasRoute() {
    const current: Stage = "experiment"

    return (
        <Frame>
            <Anchor href="/">Back to the lab</Anchor>
            <h1 class="mt-4 text-2xl font-bold">Present Bias</h1>
            <p class="mt-2 text-sm">Estimation · about 5 minutes</p>
            <div class="mt-4">
                <ModuleProgress current={current} />
            </div>
            <ModuleSection id="experiment-heading">
                <Heading id="experiment-heading">Experiment</Heading>
                <p class="mt-2">Two titrations: one day, then thirty. Nothing you enter leaves this page.</p>
                <div class="mt-6">
                    <PresentBias />
                </div>
            </ModuleSection>
            <ModuleSection id="explainer-heading">
                <Heading id="explainer-heading">Explainer and sources</Heading>
                <p class="mt-2">
                    Present bias means a short delay is discounted more steeply than a long one. The two implied rates
                    above are the test.
                </p>
                <p class="mt-2">
                    An exponential discounter applies one rate at every horizon, so both titrations should land near the
                    same daily rate. A hyperbolic discounter applies a steep rate to the first day and a shallower one
                    afterwards.
                </p>
            </ModuleSection>
            <ReferenceList refs={references} />
        </Frame>
    )
}
