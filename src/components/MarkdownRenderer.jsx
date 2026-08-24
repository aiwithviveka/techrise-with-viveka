import React from 'react'

/**
 * MarkdownRenderer: Converts Markdown text to JSX
 * Supports: headings, bold, italic, code, lists, blockquotes, paragraphs
 */
export default function MarkdownRenderer({ children }) {
  if (!children || typeof children !== 'string') {
    return <>{children}</>
  }

  const lines = children.split('\n')
  const blocks = []
  let i = 0

  while (i < lines.length) {
    const line = lines[i]

    // Skip empty lines (but preserve one for spacing)
    if (!line.trim()) {
      i++
      continue
    }

    // H1
    if (line.startsWith('# ')) {
      blocks.push(
        <h1 key={`h1-${i}`} className="text-3xl font-bold mt-6 mb-4 text-brand-primary">
          {parseInline(line.replace(/^# /, ''))}
        </h1>
      )
      i++
      continue
    }

    // H2
    if (line.startsWith('## ')) {
      blocks.push(
        <h2 key={`h2-${i}`} className="text-2xl font-bold mt-5 mb-3 text-brand-primary">
          {parseInline(line.replace(/^## /, ''))}
        </h2>
      )
      i++
      continue
    }

    // H3
    if (line.startsWith('### ')) {
      blocks.push(
        <h3 key={`h3-${i}`} className="text-xl font-bold mt-4 mb-2 text-brand-primary">
          {parseInline(line.replace(/^### /, ''))}
        </h3>
      )
      i++
      continue
    }

    // Blockquote
    if (line.startsWith('> ')) {
      let blockquoteText = line.replace(/^> /, '')
      i++
      while (i < lines.length && lines[i].startsWith('> ')) {
        blockquoteText += '\n' + lines[i].replace(/^> /, '')
        i++
      }
      blocks.push(
        <blockquote key={`blockquote-${i}`} className="border-l-4 border-brand-accent pl-4 py-2 my-3 bg-brand-surface rounded text-brand-muted italic">
          {parseInline(blockquoteText)}
        </blockquote>
      )
      continue
    }

    // Unordered list
    if (line.startsWith('- ') || line.startsWith('* ')) {
      const listItems = []
      while (i < lines.length && (lines[i].startsWith('- ') || lines[i].startsWith('* '))) {
        const itemText = lines[i].replace(/^[\-*] /, '')
        listItems.push(
          <li key={`li-${i}`} className="ml-4">
            {parseInline(itemText)}
          </li>
        )
        i++
      }
      blocks.push(
        <ul key={`ul-${i}`} className="list-disc my-3 pl-6 text-brand-text">
          {listItems}
        </ul>
      )
      continue
    }

    // Ordered list
    if (/^\d+\. /.test(line)) {
      const listItems = []
      let counter = 1
      while (i < lines.length && /^\d+\. /.test(lines[i])) {
        const itemText = lines[i].replace(/^\d+\. /, '')
        listItems.push(
          <li key={`li-${i}`} className="ml-4">
            {parseInline(itemText)}
          </li>
        )
        i++
        counter++
      }
      blocks.push(
        <ol key={`ol-${i}`} className="list-decimal my-3 pl-6 text-brand-text">
          {listItems}
        </ol>
      )
      continue
    }

    // Regular paragraph
    blocks.push(
      <p key={`p-${i}`} className="my-3 text-brand-text leading-relaxed">
        {parseInline(line)}
      </p>
    )
    i++
  }

  return <div className="space-y-0">{blocks}</div>
}

/**
 * parseInline: Parse inline Markdown (bold, italic, code, links)
 */
function parseInline(text) {
  if (!text || typeof text !== 'string') return text

  const parts = []
  let remaining = text
  let key = 0

  while (remaining.length > 0) {
    // Bold: **text**
    const boldMatch = remaining.match(/^\*\*(.+?)\*\*/)
    if (boldMatch) {
      parts.push(
        <strong key={`bold-${key++}`} className="font-bold text-brand-primary">
          {boldMatch[1]}
        </strong>
      )
      remaining = remaining.slice(boldMatch[0].length)
      continue
    }

    // Italic: *text* or _text_
    const italicMatch = remaining.match(/^[*_](.+?)[*_]/)
    if (italicMatch && !remaining.startsWith('**')) {
      parts.push(
        <em key={`italic-${key++}`} className="italic text-brand-accent">
          {italicMatch[1]}
        </em>
      )
      remaining = remaining.slice(italicMatch[0].length)
      continue
    }

    // Inline code: `text`
    const codeMatch = remaining.match(/^`([^`]+)`/)
    if (codeMatch) {
      parts.push(
        <code key={`code-${key++}`} className="bg-brand-surface px-2 py-1 rounded text-sm font-mono text-brand-accent">
          {codeMatch[1]}
        </code>
      )
      remaining = remaining.slice(codeMatch[0].length)
      continue
    }

    // Link: [text](url)
    const linkMatch = remaining.match(/^\[([^\]]+)\]\(([^\)]+)\)/)
    if (linkMatch) {
      parts.push(
        <a
          key={`link-${key++}`}
          href={linkMatch[2]}
          target="_blank"
          rel="noopener noreferrer"
          className="text-brand-accent underline hover:text-brand-primary transition"
        >
          {linkMatch[1]}
        </a>
      )
      remaining = remaining.slice(linkMatch[0].length)
      continue
    }

    // Plain text up to next special character
    const plainMatch = remaining.match(/^[^\*`\[]+/)
    if (plainMatch) {
      parts.push(plainMatch[0])
      remaining = remaining.slice(plainMatch[0].length)
      continue
    }

    // Fallback: take one character
    parts.push(remaining[0])
    remaining = remaining.slice(1)
  }

  return parts
}
