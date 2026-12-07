import { type ParentProps } from "solid-js"

import { cx } from "./cx"

export function Button(props: ParentProps<{ onClick: () => void; disabled?: boolean; class?: string }>) {
    return (
        <button
            type="button"
            onClick={props.onClick}
            disabled={props.disabled}
            class={cx("border px-4 py-2 font-semibold disabled:opacity-40", props.class)}
        >
            {props.children}
        </button>
    )
}
