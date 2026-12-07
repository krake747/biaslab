import { createContext, createSignal, useContext } from "solid-js"

import { type AnchorRect, toStageRect } from "../core/rect"

type AnchorResolver = () => AnchorRect | undefined

type AnchorRegistry = {
    register: (id: string, resolve: AnchorResolver) => () => void
    measure: () => void
    rects: () => ReadonlyMap<string, AnchorRect>
    setStage: (element: HTMLElement | undefined) => void
}

export const AnchorContext = createContext<AnchorRegistry | null>(null)

export function useAnchors(): AnchorRegistry | null {
    return useContext(AnchorContext)
}

export function createAnchorRegistry(): AnchorRegistry {
    const resolvers = new Map<string, AnchorResolver>()
    const [rects, setRects] = createSignal<ReadonlyMap<string, AnchorRect>>(new Map())
    let stage: HTMLElement | undefined

    const measure = () => {
        if (!stage) {
            return
        }

        const stageRect = stage.getBoundingClientRect()
        const next = new Map<string, AnchorRect>()
        for (const [id, resolve] of resolvers) {
            const rect = resolve()
            if (rect) {
                next.set(id, toStageRect(stageRect, rect))
            }
        }

        setRects(next)
    }

    const register = (id: string, resolve: AnchorResolver) => {
        resolvers.set(id, resolve)
        return () => {
            if (resolvers.get(id) === resolve) {
                resolvers.delete(id)
            }
        }
    }

    const setStage = (element: HTMLElement | undefined) => {
        stage = element
    }

    return { register, measure, rects, setStage }
}

export function anchor(id: string) {
    const registry = useAnchors()
    return (element: Element) => {
        if (!registry) {
            return
        }

        registry.register(id, () => (element.isConnected ? element.getBoundingClientRect() : undefined))
    }
}
