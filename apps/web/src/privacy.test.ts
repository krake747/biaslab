import { readdirSync, readFileSync } from "node:fs"
import { join } from "node:path"
import { fileURLToPath } from "node:url"

import { expect, it } from "vitest"

const root = fileURLToPath(new URL("./", import.meta.url))

const banned = [
    { name: "fetch", pattern: /\bfetch\s*\(/ },
    { name: "XMLHttpRequest", pattern: /XMLHttpRequest/ },
    { name: "localStorage", pattern: /localStorage/ },
    { name: "sessionStorage", pattern: /sessionStorage/ },
    { name: "indexedDB", pattern: /indexedDB/ },
    { name: "cookie", pattern: /document\.cookie/ },
    { name: "sendBeacon", pattern: /sendBeacon/ },
    { name: "WebSocket", pattern: /new WebSocket/ },
    { name: "EventSource", pattern: /new EventSource/ },
]

function sources(directory: string): Array<string> {
    return readdirSync(directory, { withFileTypes: true }).flatMap((entry) =>
        entry.isDirectory() ? sources(join(directory, entry.name)) : [join(directory, entry.name)],
    )
}

function sourceFiles(): Array<string> {
    return sources(root).filter((file) => /\.(ts|tsx|js|mjs)$/.test(file) && !/\.test\.(ts|tsx)$/.test(file))
}

it("has source files to scan", () => {
    expect(sourceFiles().length > 10).toBe(true)
})

it("never reaches the network or storage from app code", () => {
    const files = sourceFiles()
    const hits = banned.flatMap((rule) =>
        files.filter((file) => rule.pattern.test(readFileSync(file, "utf8"))).map((file) => `${rule.name}: ${file}`),
    )

    expect(hits).toEqual([])
})
