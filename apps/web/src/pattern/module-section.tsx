import { type ParentProps } from "solid-js"

export default function ModuleSection(props: ParentProps<{ id: string; title: string }>) {
    return (
        <section aria-labelledby={props.id} class="mt-8">
            <h2 id={props.id} class="text-xl font-bold">
                {props.title}
            </h2>
            <div class="mt-2">{props.children}</div>
        </section>
    )
}
