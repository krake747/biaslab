import { type ParentProps } from "solid-js"

export function ModuleSection(props: ParentProps<{ id: string }>) {
    return (
        <section aria-labelledby={props.id} class="mt-8">
            {props.children}
        </section>
    )
}
