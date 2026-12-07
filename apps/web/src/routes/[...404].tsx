import Frame from "../pattern/frame";

export default function NotFoundRoute() {
    return (
        <Frame>
            <section aria-labelledby="missing-heading">
                <h1 id="missing-heading" class="text-2xl font-bold">
                    Nothing here
                </h1>
                <p class="mt-4">
                    <a href="/" class="underline">
                        Back to home
                    </a>
                </p>
            </section>
        </Frame>
    );
}
