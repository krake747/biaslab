export type AnchorRect = {
    top: number
    left: number
    width: number
    height: number
}

export function toStageRect(stage: AnchorRect, element: AnchorRect): AnchorRect {
    return {
        top: element.top - stage.top,
        left: element.left - stage.left,
        width: element.width,
        height: element.height,
    }
}
