import React from 'react'

/**
 * OutputPanel — displays the result of a Python execution.
 *
 * Props:
 *   output  {object|null}  — { text: string, isError: boolean } or null
 */
export default function OutputPanel({ output }) {
  return (
    <div className="flex flex-col h-full overflow-hidden">

      {/* ── Header ─────────────────────────────────────── */}
      <div className="flex items-center justify-between px-3 py-2
                      bg-brand-panel border-b border-brand-surface flex-shrink-0">
        <span className="text-xs font-semibold uppercase tracking-widest text-brand-muted">
          📤 Output
        </span>
        {output && (
          <span className={`text-xs font-medium px-2 py-0.5 rounded-full
            ${output.isError
              ? 'bg-red-900/40 text-red-400'
              : 'bg-green-900/40 text-green-400'}`}>
            {output.isError ? '✗ Error' : '✓ OK'}
          </span>
        )}
      </div>

      {/* ── Output area ────────────────────────────────── */}
      <div className="flex-1 overflow-auto p-4 font-mono text-sm bg-brand-dark">
        {!output ? (
          <EmptyState />
        ) : (
          <pre className={`whitespace-pre-wrap break-words leading-relaxed
            ${output.isError ? 'text-red-400' : 'text-brand-success'}`}>
            {output.text}
          </pre>
        )}
      </div>
    </div>
  )
}

function EmptyState() {
  return (
    <div className="flex flex-col items-center justify-center h-full text-center gap-3 py-8">
      <span className="text-3xl opacity-30">▶</span>
      <p className="text-brand-muted text-xs max-w-xs leading-relaxed">
        Write Python in the editor and click <strong className="text-brand-text">Run</strong> to
        see your output here.
      </p>
    </div>
  )
}
