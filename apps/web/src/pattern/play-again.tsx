export default function PlayAgain(props: { onReplay: () => void }) {
    return (
        <p class="mt-8">
            <button type="button" onClick={props.onReplay} class="border px-4 py-2 font-semibold">
                Play again
            </button>
        </p>
    )
}
