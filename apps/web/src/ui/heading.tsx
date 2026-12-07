import { type ParentProps } from "solid-js"

import { cx } from "./cx"

export function Heading(props: ParentProps<{ id: string; class?: string }>) {
    return (
        <h2 id={props.id} class={cx("text-xl font-bold", props.class)}>
            {props.children}
        </h2>
    )
}
