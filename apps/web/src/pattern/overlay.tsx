import { type Accessor, For, Show, createEffect, createMemo, createSignal, onSettled } from "solid-js"

import type { AnchorRect } from "../core/rect"
import {
    type AnchorAnnotation,
    type AnnotationTone,
    type CursorKind,
    type StepAnnotation,
    annotationKey,
} from "../core/walkthrough"
import { cx } from "../ui/cx"
import { useAnchors } from "./anchor"
import { squigglePath } from "./squiggle"
import { useWalkthrough } from "./walkthrough"

const emptyRect: AnchorRect = { top: 0, left: 0, width: 0, height: 0 }

const tones: Record<AnnotationTone, { fill: string; stroke: string }> = {
    yellow: { fill: "rgba(250, 204, 21, 0.24)", stroke: "rgba(202, 138, 4, 0.8)" },
    red: { fill: "rgba(239, 68, 68, 0.2)", stroke: "rgba(220, 38, 38, 0.8)" },
    green: { fill: "rgba(34, 197, 94, 0.2)", stroke: "rgba(22, 163, 74, 0.8)" },
    blue: { fill: "rgba(59, 130, 246, 0.2)", stroke: "rgba(37, 99, 235, 0.8)" },
}

const itemClass = (reducedMotion: boolean) =>
    cx("walkthrough-annotation absolute top-0 left-0", reducedMotion && "walkthrough-annotation-static")

const centredRect = (rect: AnchorRect, minWidth: number, minHeight: number): AnchorRect => {
    const width = Math.max(rect.width, minWidth)
    const height = Math.max(rect.height, minHeight)

    return {
        top: rect.top + rect.height / 2 - height / 2,
        left: rect.left + rect.width / 2 - width / 2,
        width,
        height,
    }
}

const paddedRect = (rect: AnchorRect, minWidth: number, minHeight: number): AnchorRect => {
    if (rect.width === 0 && rect.height === 0) {
        return centredRect(rect, minWidth, minHeight)
    }

    return {
        top: rect.top - 3,
        left: rect.left - 6,
        width: rect.width + 12,
        height: rect.height + 6,
    }
}

export function OverlayLayer() {
    const state = useWalkthrough()
    const anchors = useAnchors()
    const rects = () => anchors?.rects() ?? new Map<string, AnchorRect>()

    return (
        <div class="pointer-events-none absolute inset-0 z-20 overflow-visible" aria-hidden="true">
            <For each={state.annotations()}>
                {(annotation) =>
                    annotation.kind === "spotlight" ? (
                        <SpotlightItem
                            annotation={annotation}
                            active={() => state.active().has(annotationKey(annotation))}
                            rects={rects}
                            reducedMotion={state.reducedMotion}
                        />
                    ) : (
                        <AnnotationItem
                            annotation={annotation}
                            active={() => state.active().has(annotationKey(annotation))}
                            rects={rects}
                            reducedMotion={state.reducedMotion}
                        />
                    )
                }
            </For>
        </div>
    )
}

function AnnotationItem(props: {
    annotation: AnchorAnnotation
    active: () => boolean
    rects: () => ReadonlyMap<string, AnchorRect>
    reducedMotion: () => boolean
}) {
    const rect = () => props.rects().get(props.annotation.anchor) ?? emptyRect
    const visible = () => props.active() && props.rects().has(props.annotation.anchor)

    return (
        <>
            <Show when={asCursor(props.annotation)}>
                {(annotation) => (
                    <CursorItem
                        rect={rect}
                        visible={visible}
                        reducedMotion={props.reducedMotion}
                        cursor={annotation().cursor}
                    />
                )}
            </Show>
            <Show when={asMark(props.annotation)}>
                {(annotation) => (
                    <MarkItem
                        rect={rect}
                        visible={visible}
                        reducedMotion={props.reducedMotion}
                        tone={annotation().tone}
                    />
                )}
            </Show>
            <Show when={asSquiggle(props.annotation)}>
                {(annotation) => (
                    <SquiggleItem
                        rect={rect}
                        visible={visible}
                        reducedMotion={props.reducedMotion}
                        tone={annotation().tone}
                    />
                )}
            </Show>
            <Show when={asGlow(props.annotation)}>
                {(annotation) => (
                    <GlowItem
                        rect={rect}
                        visible={visible}
                        reducedMotion={props.reducedMotion}
                        tone={annotation().tone}
                    />
                )}
            </Show>
            <Show when={asBurst(props.annotation)}>
                {(annotation) => (
                    <BurstItem
                        rect={rect}
                        visible={visible}
                        reducedMotion={props.reducedMotion}
                        emoji={annotation().emoji}
                        count={annotation().count}
                    />
                )}
            </Show>
            <Show when={asSay(props.annotation)}>
                {(annotation) => (
                    <SayItem
                        rect={rect}
                        visible={visible}
                        reducedMotion={props.reducedMotion}
                        text={annotation().text}
                    />
                )}
            </Show>
        </>
    )
}

const asCursor = (annotation: AnchorAnnotation) => (annotation.kind === "cursor" ? annotation : undefined)
const asMark = (annotation: AnchorAnnotation) => (annotation.kind === "mark" ? annotation : undefined)
const asSquiggle = (annotation: AnchorAnnotation) => (annotation.kind === "squiggle" ? annotation : undefined)
const asGlow = (annotation: AnchorAnnotation) => (annotation.kind === "glow" ? annotation : undefined)
const asBurst = (annotation: AnchorAnnotation) => (annotation.kind === "burst" ? annotation : undefined)
const asSay = (annotation: AnchorAnnotation) => (annotation.kind === "say" ? annotation : undefined)

function CursorItem(props: {
    rect: Accessor<AnchorRect>
    visible: () => boolean
    reducedMotion: () => boolean
    cursor: CursorKind | undefined
}) {
    return (
        <div
            class={itemClass(props.reducedMotion())}
            data-cursor={props.cursor ?? "hand"}
            style={{
                transform: `translate3d(${props.rect().left + props.rect().width / 2 - 12}px, ${
                    props.rect().top + props.rect().height
                }px, 0)`,
                opacity: props.visible() ? 1 : 0,
                filter: props.visible() ? "blur(0px)" : "blur(4px)",
            }}
        >
            <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true">
                <path
                    d="M5 2.5l13.5 7.5-6 1.2-3.2 6.1L5 2.5z"
                    fill="#1c1917"
                    stroke="#ffffff"
                    stroke-width="1.4"
                    stroke-linejoin="round"
                />
            </svg>
        </div>
    )
}

function MarkItem(props: {
    rect: Accessor<AnchorRect>
    visible: () => boolean
    reducedMotion: () => boolean
    tone: AnnotationTone | undefined
}) {
    const tone = () => tones[props.tone ?? "yellow"]
    const box = () => paddedRect(props.rect(), 18, 14)

    return (
        <div
            class={cx(itemClass(props.reducedMotion()), "rounded border")}
            style={{
                transform: `translate3d(${box().left}px, ${box().top}px, 0)`,
                width: `${box().width}px`,
                height: `${box().height}px`,
                opacity: props.visible() ? 1 : 0,
                "background-color": tone().fill,
                "border-color": tone().stroke,
            }}
        />
    )
}

function SquiggleItem(props: {
    rect: Accessor<AnchorRect>
    visible: () => boolean
    reducedMotion: () => boolean
    tone: AnnotationTone | undefined
}) {
    const tone = () => tones[props.tone ?? "red"]
    const width = () => Math.max(props.rect().width, 48)
    const left = () => props.rect().left + props.rect().width / 2 - width() / 2
    const top = () => props.rect().top + props.rect().height

    return (
        <svg
            class={cx(itemClass(props.reducedMotion()), "overflow-visible")}
            width={width()}
            height="8"
            viewBox={`0 0 ${width()} 8`}
            style={{
                transform: `translate3d(${left()}px, ${top()}px, 0)`,
                opacity: props.visible() ? 1 : 0,
                filter: props.visible() ? "blur(0px)" : "blur(4px)",
            }}
        >
            <path
                d={squigglePath(width())}
                fill="none"
                stroke={tone().stroke}
                stroke-width="1.6"
                stroke-linecap="round"
            />
        </svg>
    )
}

function GlowItem(props: {
    rect: Accessor<AnchorRect>
    visible: () => boolean
    reducedMotion: () => boolean
    tone: AnnotationTone | undefined
}) {
    const tone = () => tones[props.tone ?? "yellow"]
    const box = () => centredRect(props.rect(), 34, 22)

    return (
        <div
            class={itemClass(props.reducedMotion())}
            style={{
                transform: `translate3d(${box().left}px, ${box().top}px, 0)`,
                width: `${box().width}px`,
                height: `${box().height}px`,
                opacity: props.visible() ? 0.7 : 0,
                background: `radial-gradient(circle, ${tone().fill} 0%, transparent 70%)`,
                filter: "blur(6px)",
            }}
        />
    )
}

function SayItem(props: {
    rect: Accessor<AnchorRect>
    visible: () => boolean
    reducedMotion: () => boolean
    text: string
}) {
    return (
        <div
            class={itemClass(props.reducedMotion())}
            style={{
                transform: `translate3d(${props.rect().left + props.rect().width + 10}px, ${props.rect().top - 12}px, 0)`,
                opacity: props.visible() ? 1 : 0,
                filter: props.visible() ? "blur(0px)" : "blur(4px)",
            }}
        >
            <div class="rounded border bg-white px-2 py-1 text-xs font-semibold shadow">{props.text}</div>
        </div>
    )
}

function BurstItem(props: {
    rect: Accessor<AnchorRect>
    visible: () => boolean
    reducedMotion: () => boolean
    emoji: string
    count: number | undefined
}) {
    const [generation, setGeneration] = createSignal(0)
    const [settled, setSettled] = createSignal(true)
    let timer: ReturnType<typeof setTimeout> | undefined

    createEffect(
        () => props.visible(),
        (visible, previous) => {
            if (visible && !previous) {
                setGeneration((value) => value + 1)
                setSettled(false)
                if (timer) {
                    clearTimeout(timer)
                }
                timer = setTimeout(() => setSettled(true), 1400)
            }
        },
    )

    onSettled(() => () => {
        if (timer) {
            clearTimeout(timer)
        }
    })

    const particles = createMemo(() => {
        const total = Math.max(1, props.count ?? 5)
        const current = generation()

        return Array.from({ length: total }, (_, index) => ({
            id: `${current}-${index}`,
            x: (Math.random() - 0.5) * 90,
            y: -40 - Math.random() * 60,
            delay: Math.random() * 180,
        }))
    })

    return (
        <Show when={!props.reducedMotion() && !settled()}>
            <div
                class="absolute top-0 left-0"
                style={{
                    transform: `translate3d(${props.rect().left + props.rect().width / 2}px, ${props.rect().top}px, 0)`,
                    opacity: props.visible() ? 1 : 0,
                }}
            >
                <For each={particles()}>
                    {(particle) => (
                        <span
                            class="walkthrough-burst absolute top-0 left-0 text-lg"
                            style={{
                                "--burst-x": `${particle.x}px`,
                                "--burst-y": `${particle.y}px`,
                                "animation-delay": `${particle.delay}ms`,
                            }}
                        >
                            {props.emoji}
                        </span>
                    )}
                </For>
            </div>
        </Show>
    )
}

function SpotlightItem(props: {
    annotation: Extract<StepAnnotation, { kind: "spotlight" }>
    active: () => boolean
    rects: () => ReadonlyMap<string, AnchorRect>
    reducedMotion: () => boolean
}) {
    return (
        <For each={props.annotation.anchors}>
            {(anchor) => {
                const rect = () => props.rects().get(anchor) ?? emptyRect
                const visible = () => props.active() && props.rects().has(anchor)

                return (
                    <div
                        class={cx(itemClass(props.reducedMotion()), "rounded border-2 border-stone-900/40")}
                        style={{
                            transform: `translate3d(${rect().left - 4}px, ${rect().top - 4}px, 0)`,
                            width: `${rect().width + 8}px`,
                            height: `${rect().height + 8}px`,
                            opacity: visible() ? 1 : 0,
                        }}
                    />
                )
            }}
        </For>
    )
}
