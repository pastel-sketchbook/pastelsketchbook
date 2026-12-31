import { Fragment, type ReactNode } from 'react'

// Match inline code first so markdown characters inside backticks stay literal.
// Then match **bold** and *italic* spans with non-whitespace inner boundaries.
const INLINE_TOKEN_RE =
  /(`[^`]+`|\*\*(?!\s)(?:(?!\*\*).)+?(?<!\s)\*\*|\*(?!\s)(?:(?!\*).)+?(?<!\s)\*)/g

function renderInlineNodes(text: string, keyPrefix: string): ReactNode[] {
  const nodes: ReactNode[] = []
  let lastIndex = 0
  let matchIndex = 0

  for (const match of text.matchAll(INLINE_TOKEN_RE)) {
    const start = match.index ?? 0
    if (start > lastIndex) {
      nodes.push(text.slice(lastIndex, start))
    }

    const token = match[0]
    const key = `${keyPrefix}-${matchIndex++}`

    if (token.startsWith('`') && token.endsWith('`')) {
      nodes.push(
        <code
          key={key}
          className="font-mono text-[0.9em] px-1 py-0.5 rounded bg-[#1B3022]/[0.06] text-[#1B3022]"
        >
          {token.slice(1, -1)}
        </code>
      )
    } else if (token.startsWith('**') && token.endsWith('**')) {
      nodes.push(
        <strong key={key} className="font-bold">
          {renderInlineNodes(token.slice(2, -2), `${key}-b`)}
        </strong>
      )
    } else if (token.startsWith('*') && token.endsWith('*')) {
      nodes.push(
        <em key={key} className="italic">
          {renderInlineNodes(token.slice(1, -1), `${key}-i`)}
        </em>
      )
    } else {
      nodes.push(token)
    }

    lastIndex = start + token.length
  }

  if (lastIndex < text.length) {
    nodes.push(text.slice(lastIndex))
  }

  return nodes
}

export function InlineMarkdown({ text }: { text: string }) {
  return <Fragment>{renderInlineNodes(text, 'md')}</Fragment>
}
