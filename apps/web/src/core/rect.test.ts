import { describe, expect, it } from "vitest"

import { toStageRect } from "./rect"

describe("toStageRect", () => {
    it("subtracts the stage offset", () => {
        const stage = { top: 100, left: 40, width: 600, height: 400 }
        const element = { top: 160, left: 90, width: 120, height: 30 }
        expect(toStageRect(stage, element)).toEqual({ top: 60, left: 50, width: 120, height: 30 })
    })

    it("keeps an element at the stage origin", () => {
        const stage = { top: 10, left: 20, width: 300, height: 200 }
        expect(toStageRect(stage, stage)).toEqual({ top: 0, left: 0, width: 300, height: 200 })
    })

    it("keeps negative offsets for elements above the stage", () => {
        const stage = { top: 100, left: 100, width: 300, height: 200 }
        const element = { top: 80, left: 70, width: 10, height: 10 }
        expect(toStageRect(stage, element).top).toBe(-20)
        expect(toStageRect(stage, element).left).toBe(-30)
    })
})
