import { type ParentProps } from "solid-js"

import { cx } from "./cx"

export function Button(props: ParentProps<{ onClick: () => void; class?: string }>) {
    return (
        <button type="button" onClick={props.onClick} class={cx("border px-4 py-2 font-semibold", props.class)}>
            {props.children}
        </button>
    )
}
