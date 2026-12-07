type SliderProps = {
    id: string
    label: string
    min: number
    max: number
    step: number
    value: number
    onInput: (value: number) => void
}

export function Slider(props: SliderProps) {
    return (
        <div class="flex flex-col gap-1">
            <label for={props.id} class="flex items-baseline justify-between gap-2 text-sm font-semibold">
                {props.label} <output for={props.id}>{props.value.toFixed(2)}</output>
            </label>
            <input
                id={props.id}
                type="range"
                min={props.min}
                max={props.max}
                step={props.step}
                value={props.value}
                onInput={(event) => props.onInput(Number(event.currentTarget.value))}
            />
        </div>
    )
}
