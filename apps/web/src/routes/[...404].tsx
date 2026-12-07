import { Frame } from "../pattern/frame"
import { Anchor } from "../ui/anchor"

export default function NotFoundRoute() {
    return (
        <Frame>
            <section aria-labelledby="missing-heading">
                <h1 id="missing-heading" class="text-2xl font-bold">
                    Nothing here
                </h1>
                <p class="mt-4">
                    <Anchor href="/">Back to home</Anchor>
                </p>
            </section>
        </Frame>
    )
}
