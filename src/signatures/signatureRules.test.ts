import { describe, expect, it } from "vitest"
import { mergeBoard, submissionId } from "./carvedLines"
import {
  characterCount,
  clipCharacters,
  signatureProblem,
  tidyInitials,
  tidySignatureText,
} from "./signatureRules"

describe("carved line rules", () => {
  it("counts what a reader sees, so Korean and English share one limit", () => {
    expect(characterCount("nailed it!")).toBe(10)
    expect(characterCount("드디어 표까지 했다!")).toBe(11)
    expect(characterCount("🎉🎉")).toBe(2)
    expect(clipCharacters("가나다라", 3)).toBe("가나다")
  })

  it("tidies spacing and invisible characters, and upper-cases initials", () => {
    expect(tidySignatureText("  nailed​   it! ")).toBe("nailed it!")
    const family = "👨\u200d👩\u200d👧\u200d👦"
    expect(tidySignatureText(family.repeat(6))).toBe(family.repeat(6))
    expect(characterCount(tidySignatureText(family.repeat(6)))).toBe(6)
    expect(tidyInitials(" j w ")).toBe("JW")
  })

  it("refuses links, contact details and lengths past the arcade limits", () => {
    expect(signatureProblem("JW", "nailed it!")).toBeNull()
    expect(signatureProblem("", "ㅋㅋㅋ")).toBeNull()
    expect(signatureProblem("ABCD", "hi")).toBe("initials")
    expect(signatureProblem("J.W", "hi")).toBe("initials")
    expect(signatureProblem("", "")).toBe("message")
    expect(signatureProblem("", "가".repeat(21))).toBe("message")
    for (const line of ["see nabi.com", "www.x", "https://a", "me@mail.kr", "@handle", "010-1234-5678"]) {
      expect(signatureProblem("", line)).toBe("contact")
    }
  })

  it("puts my own unapproved lines on my board, newest first, once each", () => {
    const approved = [
      { id: "a", initials: "AA", message: "old", createdAt: 1 },
      { id: "b", initials: "BB", message: "mine, approved", createdAt: 3 },
    ]
    const own = [
      { id: "b", initials: "BB", message: "mine, approved", createdAt: 3 },
      { id: "c", initials: "", message: "mine, waiting", createdAt: 2 },
    ]
    expect(mergeBoard(approved, own).map(({ id, mine }) => [id, mine])).toEqual([
      ["b", true],
      ["c", true],
      ["a", false],
    ])
  })

  it("keeps the submission id when the same line is sent again", () => {
    let next = 0
    const newId = () => `id-${(next += 1)}`
    const first = submissionId(null, "JW|nailed it!", newId)
    expect(submissionId(first, "JW|nailed it!", newId).id).toBe(first.id)
    expect(submissionId(first, "JW|nailed it!!", newId).id).not.toBe(first.id)
  })
})
