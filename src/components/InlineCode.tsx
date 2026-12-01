import { Fragment } from "react"

// A fence (three or more backticks, with any language name stuck to it) is a
// mark of its own; only single backticks pair up into a code span. Without the
// first branch, "줄에 ``` 를 … 위쪽 ``` 뒤에" pairs the inner backticks and
// shows the words between the fences as code.
const CODE_PART = /(`{3,}[^\s`]*|`[^`]+`)/g

/**
 * Shows `backtick` spans of a dictionary or data sentence as code, so a
 * sentence like "예: `- 우유`" reads with the mark in the code font.
 */
export function InlineCode({ text }: { text: string }) {
  const parts = text.split(CODE_PART)
  return (
    <>
      {parts.map((part, index) =>
        part.startsWith("```") ? (
          <code key={index}>{part}</code>
        ) : part.length > 2 && part.startsWith("`") && part.endsWith("`") ? (
          <code key={index}>{part.slice(1, -1)}</code>
        ) : (
          <Fragment key={index}>{part}</Fragment>
        ),
      )}
    </>
  )
}
