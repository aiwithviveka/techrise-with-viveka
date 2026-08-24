import React from 'react'
import MarkdownRenderer from './MarkdownRenderer'
import CodePlayground from './CodePlayground'
import IntegratedLessonBlock from './IntegratedLessonBlock'

/**
 * LessonContent — renders the structured lesson for the active episode.
 *
 * Props:
 *   episode {object} — the active episode from episodes.js
 *
 * Supported block types (defined in episodes.js):
 *   concept  — integrated learning unit (explanation→prediction→playground→explanation)
 *   text     — prose paragraph (Markdown rendering)
 *   code     — Python code with interactive playground (1:1 code-to-runner)
 *   callout  — highlighted box (info | tip | warning | concept)
 */
export default function LessonContent({ episode }) {
  if (!episode) return null

  return (
    <article className="px-6 py-5 max-w-3xl">

      {/* ── Episode header ────────────────────────────── */}
      <header className="mb-5">
        <div className="flex items-center gap-3 mb-2">
          <span className="flex items-center justify-center w-8 h-8 rounded-full
                           bg-brand-accent text-white text-sm font-bold flex-shrink-0">
            {episode.number}
          </span>
          <h2 className="text-xl font-bold text-brand-highlight leading-tight">
            {episode.title}
          </h2>
        </div>
        <p className="text-brand-muted text-sm ml-11">{episode.tagline}</p>

        {/* Concept tags */}
        {episode.concepts?.length > 0 && (
          <div className="flex flex-wrap gap-1.5 mt-3 ml-11">
            {episode.concepts.map((c) => (
              <span key={c} className="tag">{c}</span>
            ))}
          </div>
        )}
      </header>

      {/* ── Lesson blocks ─────────────────────────────── */}
      <div className="space-y-4 ml-11">
        {episode.lessonBlocks?.map((block, i) => (
          <Block key={`${episode.id}-${i}-${block.type}`} block={block} episodeId={episode.id} />
        ))}
      </div>
    </article>
  )
}

// ── Block renderer ────────────────────────────────────────────────────────────

function Block({ block, episodeId }) {
  switch (block.type) {
    case 'concept':
      // New integrated lesson block format
      return <IntegratedLessonBlock block={block} episodeId={episodeId} />
    case 'text':
      return <TextBlock body={block.body} />
    case 'code':
      // Generate unique playground ID: ep01-topic-01, ep02-variables-03, etc.
      const playgroundId = `${episodeId}-${block.id || 'code-' + Math.random().toString(36).slice(2)}`
      return <CodePlayground id={playgroundId} code={block.body} />
    case 'callout':
      return <CalloutBlock variant={block.variant} body={block.body} />
    default:
      return null
  }
}

function TextBlock({ body }) {
  return (
    <div className="text-brand-text text-sm leading-relaxed">
      <MarkdownRenderer>{body}</MarkdownRenderer>
    </div>
  )
}

const CALLOUT_STYLES = {
  info:    { border: 'border-blue-500',   bg: 'bg-blue-950/40',  icon: 'ℹ️',  label: 'Info' },
  tip:     { border: 'border-green-500',  bg: 'bg-green-950/40', icon: '💡',  label: 'Tip' },
  warning: { border: 'border-amber-500',  bg: 'bg-amber-950/40', icon: '⚠️',  label: 'Note' },
  concept: { border: 'border-indigo-400', bg: 'bg-indigo-950/40',icon: '🧠',  label: 'Concept' },
}

function CalloutBlock({ variant = 'info', body }) {
  const style = CALLOUT_STYLES[variant] ?? CALLOUT_STYLES.info
  return (
    <div className={`border-l-4 ${style.border} ${style.bg} rounded-r-lg px-4 py-3`}>
      <span className="text-xs font-bold uppercase tracking-wider text-brand-muted block mb-1">
        {style.icon} {style.label}
      </span>
      <div className="text-sm text-brand-text leading-relaxed">
        <MarkdownRenderer>{body}</MarkdownRenderer>
      </div>
    </div>
  )
}
