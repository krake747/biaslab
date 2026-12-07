export default function BackLink(props: { href: string; label: string }) {
    return (
        <p>
            <a href={props.href} class="underline">
                {props.label}
            </a>
        </p>
    )
}
