import { type ParentProps } from "solid-js"

import { cx } from "./cx"

export function Anchor(props: ParentProps<{ href: string; class?: string }>) {
    return (
        <a href={props.href} class={cx("underline", props.class)}>
            {props.children}
        </a>
    )
}
