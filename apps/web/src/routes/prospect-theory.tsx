import Frame from "../pattern/frame"

export default function ProspectTheoryRoute() {
    return (
        <Frame>
            <p>
                <a href="/" class="underline">
                    Back to the lab
                </a>
            </p>
            <h1 class="mt-4 text-2xl font-bold">Prospect Theory Playground</h1>
            <p class="mt-2 text-sm">Estimation · about 10 minutes</p>
            <section aria-labelledby="experiment-heading" class="mt-8">
                <h2 id="experiment-heading" class="text-xl font-bold">
                    Experiment
                </h2>
                <p class="mt-2">Two live charts and a ten-question bet game land here.</p>
            </section>
            <section aria-labelledby="results-heading" class="mt-8">
                <h2 id="results-heading" class="text-xl font-bold">
                    Results
                </h2>
                <p class="mt-2">Your curve against the textbook one, with ranges that stay honest about uncertainty.</p>
            </section>
            <section aria-labelledby="explainer-heading" class="mt-8">
                <h2 id="explainer-heading" class="text-xl font-bold">
                    Explainer and sources
                </h2>
                <p class="mt-2">What the experiment shows, with citations to the papers and book chapters behind it.</p>
            </section>
        </Frame>
    )
}
