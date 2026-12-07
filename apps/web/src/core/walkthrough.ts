export type AnnotationTone = "yellow" | "red" | "green" | "blue"

export type CursorKind = "hand" | "pointer" | "thumbsDown"

export type StepAnnotation =
    | { kind: "cursor"; anchor: string; cursor?: CursorKind }
    | { kind: "mark"; anchor: string; tone?: AnnotationTone }
    | { kind: "squiggle"; anchor: string; tone?: AnnotationTone }
    | { kind: "glow"; anchor: string; tone?: AnnotationTone }
    | { kind: "burst"; anchor: string; emoji: string; count?: number }
    | { kind: "say"; anchor: string; text: string }
    | { kind: "spotlight"; anchors: ReadonlyArray<string>; dim?: number }

export type AnchorAnnotation = Exclude<StepAnnotation, { kind: "spotlight" }>

export type WalkthroughStep = {
    id: string
    text: string
    reveal?: ReadonlyArray<string>
    annotations: ReadonlyArray<StepAnnotation>
}

export type Walkthrough = {
    id: string
    steps: ReadonlyArray<WalkthroughStep>
}

const annotationTones: ReadonlyArray<AnnotationTone> = ["yellow", "red", "green", "blue"]

const cursorKinds: ReadonlyArray<CursorKind> = ["hand", "pointer", "thumbsDown"]

export function annotationKey(annotation: StepAnnotation): string {
    if (annotation.kind === "spotlight") {
        return `${annotation.kind}:${annotation.anchors.join("+")}`
    }

    return `${annotation.kind}:${annotation.anchor}`
}

export function clampStep(index: number, total: number): number {
    if (total <= 0 || !Number.isFinite(index)) {
        return 0
    }

    return Math.min(Math.max(Math.trunc(index), 0), total - 1)
}

export function stepAt(steps: ReadonlyArray<WalkthroughStep>, index: number): WalkthroughStep | undefined {
    if (steps.length === 0) {
        return undefined
    }

    return steps[clampStep(index, steps.length)]
}

export function parseStepParam(value: string | ReadonlyArray<string> | undefined): number {
    const raw = Array.isArray(value) ? value[0] : value
    if (!raw) {
        return 0
    }

    const parsed = Number.parseInt(raw, 10)
    return Number.isFinite(parsed) ? Math.max(parsed, 0) : 0
}

export function formatStepParam(index: number): string {
    return String(Math.max(0, Math.trunc(index)))
}

export function collectAnnotations(steps: ReadonlyArray<WalkthroughStep>): ReadonlyArray<StepAnnotation> {
    const seen = new Set<string>()
    const collected: Array<StepAnnotation> = []

    for (const step of steps) {
        for (const annotation of step.annotations) {
            const key = annotationKey(annotation)
            if (!seen.has(key)) {
                seen.add(key)
                collected.push(annotation)
            }
        }
    }

    return collected
}

export function validateWalkthrough(walkthrough: Walkthrough): ReadonlyArray<string> {
    const errors: Array<string> = []

    if (walkthrough.id.trim().length === 0) {
        errors.push("walkthrough id is empty")
    }

    if (walkthrough.steps.length === 0) {
        errors.push("walkthrough has no steps")
    }

    const stepIds = new Set<string>()
    for (const step of walkthrough.steps) {
        errors.push(...validateStep(step, stepIds))
    }

    return errors
}

function validateStep(step: WalkthroughStep, stepIds: Set<string>): ReadonlyArray<string> {
    const errors: Array<string> = []

    if (step.id.trim().length === 0) {
        errors.push("step id is empty")
    }

    if (stepIds.has(step.id)) {
        errors.push(`duplicate step id: ${step.id}`)
    }

    stepIds.add(step.id)

    if (step.text.trim().length === 0) {
        errors.push(`step ${step.id} has no text`)
    }

    if (step.reveal) {
        errors.push(...validateReveal(step.id, step.reveal))
    }

    for (const annotation of step.annotations) {
        errors.push(...validateAnnotation(step.id, annotation))
    }

    return errors
}

function validateReveal(stepId: string, revealIds: ReadonlyArray<string>): ReadonlyArray<string> {
    const errors: Array<string> = []
    const seen = new Set<string>()

    for (const reveal of revealIds) {
        if (reveal.trim().length === 0) {
            errors.push(`step ${stepId} has an empty reveal id`)
        }

        if (seen.has(reveal)) {
            errors.push(`step ${stepId} repeats reveal id: ${reveal}`)
        }

        seen.add(reveal)
    }

    return errors
}

function validateAnnotation(stepId: string, annotation: StepAnnotation): ReadonlyArray<string> {
    if (annotation.kind === "spotlight") {
        return validateSpotlight(stepId, annotation)
    }

    return [
        ...(annotation.anchor.trim().length === 0 ? [`step ${stepId} ${annotation.kind} has an empty anchor`] : []),
        ...validateAnnotationDetails(stepId, annotation),
    ]
}

function validateAnnotationDetails(
    stepId: string,
    annotation: Exclude<StepAnnotation, { kind: "spotlight" }>,
): ReadonlyArray<string> {
    switch (annotation.kind) {
        case "cursor":
            return validateCursor(stepId, annotation)
        case "mark":
        case "squiggle":
        case "glow":
            return validateTone(stepId, annotation)
        case "burst":
            return validateBurst(stepId, annotation)
        case "say":
            return validateSay(stepId, annotation)
        default: {
            const exhaustive: never = annotation
            return exhaustive
        }
    }
}

function validateCursor(
    stepId: string,
    annotation: Extract<StepAnnotation, { kind: "cursor" }>,
): ReadonlyArray<string> {
    if (annotation.cursor !== undefined && !cursorKinds.includes(annotation.cursor)) {
        return [`step ${stepId} cursor kind is unknown`]
    }

    return []
}

function validateTone(
    stepId: string,
    annotation: Extract<StepAnnotation, { kind: "mark" | "squiggle" | "glow" }>,
): ReadonlyArray<string> {
    if (annotation.tone !== undefined && !annotationTones.includes(annotation.tone)) {
        return [`step ${stepId} ${annotation.kind} tone is unknown`]
    }

    return []
}

function validateBurst(stepId: string, annotation: Extract<StepAnnotation, { kind: "burst" }>): ReadonlyArray<string> {
    const errors: Array<string> = []

    if (annotation.emoji.trim().length === 0) {
        errors.push(`step ${stepId} burst has no emoji`)
    }

    if (annotation.count !== undefined && (!Number.isInteger(annotation.count) || annotation.count < 1)) {
        errors.push(`step ${stepId} burst count is not a positive integer`)
    }

    return errors
}

function validateSay(stepId: string, annotation: Extract<StepAnnotation, { kind: "say" }>): ReadonlyArray<string> {
    if (annotation.text.trim().length === 0) {
        return [`step ${stepId} say has no text`]
    }

    return []
}

function validateSpotlight(
    stepId: string,
    annotation: Extract<StepAnnotation, { kind: "spotlight" }>,
): ReadonlyArray<string> {
    const errors: Array<string> = []

    if (annotation.anchors.length === 0) {
        errors.push(`step ${stepId} spotlight has no anchors`)
    }

    for (const anchor of annotation.anchors) {
        if (anchor.trim().length === 0) {
            errors.push(`step ${stepId} spotlight has an empty anchor`)
        }
    }

    if (annotation.dim !== undefined && (annotation.dim < 0 || annotation.dim > 1)) {
        errors.push(`step ${stepId} spotlight dim outside 0 to 1`)
    }

    return errors
}
