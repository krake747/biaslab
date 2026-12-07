import { Walkthrough, WalkthroughCaption, WalkthroughControls, useWalkthrough } from "../../pattern/walkthrough"
import { WalkthroughStage } from "../../pattern/walkthrough-stage"
import { ValueChart } from "./value-chart"
import { prospectWalkthrough } from "./walkthrough"

function ChartStage() {
    const state = useWalkthrough()

    return <ValueChart reveal={state.step()?.reveal} />
}

export function ProspectWalkthrough() {
    return (
        <Walkthrough steps={prospectWalkthrough.steps}>
            <WalkthroughCaption />
            <WalkthroughControls />
            <WalkthroughStage>
                <ChartStage />
            </WalkthroughStage>
        </Walkthrough>
    )
}
