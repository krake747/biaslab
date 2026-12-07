import { AccountsScatter } from "../features/charts-spike/accounts-scatter"
import { Frame } from "../pattern/frame"
import { Heading } from "../ui/heading"

export default function ChartsSpikeRoute() {
    return (
        <Frame>
            <h1 class="text-2xl font-bold">Charts spike</h1>
            <p class="mt-2 text-sm">
                Throwaway page. Twelve made-up accounts, not real data. Tests the TanStack Charts DOM host inside Solid.
            </p>
            <section aria-labelledby="accounts-heading" class="mt-6">
                <Heading id="accounts-heading">Retention against revenue</Heading>
                <div class="mt-4">
                    <AccountsScatter />
                </div>
            </section>
        </Frame>
    )
}
