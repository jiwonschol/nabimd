import { readFileSync } from "node:fs"
import { createRequire } from "node:module"
import { join } from "node:path"
import { describe, expect, it } from "vitest"
import { signatureProblem } from "./signatureRules"

// The real migration in real SQLite: every line the shared rules accept must
// fit the table's own limits, which count code points, not visible characters.
// Loaded at run time: Vite's jsdom test bundle refuses to bundle node:sqlite
// on Node 22, where it is a newer built-in.
const { DatabaseSync } = createRequire(join(process.cwd(), "package.json"))(
  "node:sqlite",
) as typeof import("node:sqlite")

function freshTable() {
  const database = new DatabaseSync(":memory:")
  database.exec(
    readFileSync(join(process.cwd(), "migrations/0003_create_signatures.sql"), "utf8"),
  )
  const insert = database.prepare(
    "INSERT INTO signatures (id, initials, message, status, created_at) VALUES (?, ?, ?, 'pending', 0)",
  )
  return (initials: string, message: string) => insert.run(crypto.randomUUID(), initials, message)
}

describe("signatures table", () => {
  it("stores every line the rules accept, down to twenty of the longest emoji", () => {
    const insert = freshTable()
    const longestEmoji = "👨🏽‍👩🏽‍👧🏽‍👦🏽"
    for (const [initials, message] of [
      ["가나다", "가".repeat(20)],
      ["JW", "👨‍👩‍👧‍👦".repeat(20)],
      ["", longestEmoji.repeat(20)],
    ] as const) {
      expect(signatureProblem(initials, message)).toBeNull()
      expect(() => insert(initials, message)).not.toThrow()
    }
  })

  it("refuses a letter piled with combining marks before it reaches the table", () => {
    const piled = "a" + "́".repeat(300)
    expect(signatureProblem("", piled)).toBe("message")
  })

  it("keeps initials within the table's code-point limit", () => {
    // Old Hangul jamo join into one visible character of many code points.
    expect(signatureProblem("ᄀ".repeat(17), "hi")).toBe("initials")
    const insert = freshTable()
    expect(signatureProblem("ᄀ".repeat(16), "hi")).toBeNull()
    expect(() => insert("ᄀ".repeat(16), "hi")).not.toThrow()
  })
})
