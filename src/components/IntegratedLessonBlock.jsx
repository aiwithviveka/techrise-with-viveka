import React, { useState } from 'react'
import MarkdownRenderer from './MarkdownRenderer'
import CodePlayground from './CodePlayground'

/**
 * IntegratedLessonBlock: A complete learning unit combining concept explanation,
 * prediction, interactive playground, observation, and reflection.
 *
 * Props:
 *   block {object} — A structured learning block with:
 *     {
 *       type: 'concept',
 *       title: string,
 *       explanation: string (markdown),
 *       prediction: string (question),
 *       playground: {
 *         id: string (unique identifier),
 *         code: string (python code)
 *       },
 *       whatHappened: string (markdown explanation of output),
 *       breakIt: string (suggested modification),
 *       agentifyIt: string (agentic connection),
 *       checkpoint?: string (optional checkpoint text)
 *     }
 *   episodeId {string} — Used for playground ID uniqueness
 */
export default function IntegratedLessonBlock({ block, episodeId }) {
  if (!block || block.type !== 'concept') {
    console.warn('🔴 IntegratedLessonBlock: Block is null or not concept type!', { block: block?.type })
    return null
  }

  console.log('🟢 IntegratedLessonBlock rendering:', { title: block.title, hasPlayground: !!block.playground })

  const [revealedSections, setRevealedSections] = useState({
    whatHappened: false,
    breakIt: false,
    agentifyIt: false,
  })

  const toggleSection = (section) => {
    setRevealedSections((prev) => ({
      ...prev,
      [section]: !prev[section],
    }))
  }

  // Generate unique playground ID
  const playgroundId = `${episodeId}-${block.playground?.id || 'concept-' + Math.random().toString(36).slice(2)}`

  return (
    <div className="mb-8 bg-brand-darker border border-brand-surface rounded-lg p-6">
      {/* ── Concept Title ────────────────────────────────────────────────────── */}
      <div className="mb-5">
        <h3 className="text-lg font-bold text-brand-highlight mb-2 flex items-center gap-2">
          <span>🧠</span>
          {block.title}
        </h3>
      </div>

      {/* ── Explanation ──────────────────────────────────────────────────────── */}
      <div className="mb-5 text-sm leading-relaxed text-brand-text">
        <MarkdownRenderer>{block.explanation}</MarkdownRenderer>
      </div>

      {/* ── Prediction ───────────────────────────────────────────────────────── */}
      <div className="mb-6 bg-brand-surface border-l-4 border-brand-accent rounded px-4 py-3">
        <div className="text-xs font-bold uppercase tracking-wider text-brand-accent mb-2">
          🔮 Predict
        </div>
        <p className="text-sm text-brand-text">
          <MarkdownRenderer>{block.prediction}</MarkdownRenderer>
        </p>
      </div>

      {/* ── Python Playground ────────────────────────────────────────────────── */}
      <div className="mb-6">
        <CodePlayground 
          id={playgroundId} 
          code={block.playground?.code || ''} 
        />
      </div>

      {/* ── What Happened ────────────────────────────────────────────────────── */}
      <div className="mb-4">
        <button
          onClick={() => toggleSection('whatHappened')}
          className="w-full text-left px-4 py-3 bg-brand-surface hover:bg-brand-surface/80 rounded-lg transition flex items-center justify-between"
        >
          <span className="text-sm font-medium text-brand-text flex items-center gap-2">
            <span>🔍</span>
            What Happened?
          </span>
          <span className={`text-xs text-brand-muted transition transform ${revealedSections.whatHappened ? 'rotate-180' : ''}`}>
            ▼
          </span>
        </button>
        {revealedSections.whatHappened && (
          <div className="mt-3 px-4 py-3 bg-brand-darker border-l-4 border-green-500 rounded text-sm text-brand-text leading-relaxed">
            <MarkdownRenderer>{block.whatHappened}</MarkdownRenderer>
          </div>
        )}
      </div>

      {/* ── Break It ─────────────────────────────────────────────────────────── */}
      <div className="mb-4">
        <button
          onClick={() => toggleSection('breakIt')}
          className="w-full text-left px-4 py-3 bg-brand-surface hover:bg-brand-surface/80 rounded-lg transition flex items-center justify-between"
        >
          <span className="text-sm font-medium text-brand-text flex items-center gap-2">
            <span>🔧</span>
            Break It
          </span>
          <span className={`text-xs text-brand-muted transition transform ${revealedSections.breakIt ? 'rotate-180' : ''}`}>
            ▼
          </span>
        </button>
        {revealedSections.breakIt && (
          <div className="mt-3 px-4 py-3 bg-brand-darker border-l-4 border-amber-500 rounded text-sm text-brand-text leading-relaxed">
            <MarkdownRenderer>{block.breakIt}</MarkdownRenderer>
          </div>
        )}
      </div>

      {/* ── Agentify It ──────────────────────────────────────────────────────── */}
      <div className="mb-4">
        <button
          onClick={() => toggleSection('agentifyIt')}
          className="w-full text-left px-4 py-3 bg-brand-surface hover:bg-brand-surface/80 rounded-lg transition flex items-center justify-between"
        >
          <span className="text-sm font-medium text-brand-text flex items-center gap-2">
            <span>🤖</span>
            Agentify It
          </span>
          <span className={`text-xs text-brand-muted transition transform ${revealedSections.agentifyIt ? 'rotate-180' : ''}`}>
            ▼
          </span>
        </button>
        {revealedSections.agentifyIt && (
          <div className="mt-3 px-4 py-3 bg-brand-darker border-l-4 border-indigo-500 rounded text-sm text-brand-text leading-relaxed">
            <MarkdownRenderer>{block.agentifyIt}</MarkdownRenderer>
          </div>
        )}
      </div>

      {/* ── Checkpoint (optional) ─────────────────────────────────────────────── */}
      {block.checkpoint && (
        <div className="mt-6 pt-4 border-t border-brand-surface">
          <div className="text-xs font-bold uppercase tracking-wider text-brand-muted mb-2">
            ✓ Checkpoint
          </div>
          <p className="text-sm text-brand-muted leading-relaxed">
            <MarkdownRenderer>{block.checkpoint}</MarkdownRenderer>
          </p>
        </div>
      )}
    </div>
  )
}
