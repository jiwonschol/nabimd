import { getCurriculumElements } from "../content/curriculumElements"
import { problemBank } from "../content/problemBank"
import { isMark, type MarkId } from "./marks"
import type { PracticeItem } from "./practiceItem"

/**
 * English mode serves the existing bank as it is (plan §4.3): every standard
 * problem whose marks are all among the twelve. One mark makes a single-mark
 * document; two or more make a mixed one. Nested lists and thematic breaks
 * are outside the twelve and stay unserved.
 */
/**
 * Level 2 prompts were written for recall ("From memory, write…"), but every
 * served document opens with its words already filled in, so the recall
 * phrase is dropped here rather than in the reviewed batch data.
 */
function fillModePrompt(prompt: string): string {
  return prompt.replace(/^From memory, (\w)/, (_, first: string) => first.toUpperCase())
}

export function englishItems(): PracticeItem[] {
  const items: PracticeItem[] = []
  for (const problem of problemBank) {
    if (problem.flavor !== "standard") continue
    const elements = getCurriculumElements(problem)
    if (elements.length === 0 || !elements.every(isMark)) continue
    const marks = elements as MarkId[]
    items.push({
      problem: { ...problem, prompt: fillModePrompt(problem.prompt) },
      marks: [marks[0]!, ...marks.slice(1)],
      mixed: marks.length > 1,
    })
  }
  return items
}
