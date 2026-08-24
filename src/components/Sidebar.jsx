import React from 'react'

/**
 * Sidebar — episode navigation panel.
 *
 * Props:
 *   episodes        {array}    — full episode list from curriculum
 *   activeEpisodeId {string}   — id of the currently viewed episode
 *   onSelect        {function} — called with episode id when user clicks
 */
export default function Sidebar({ episodes, activeEpisodeId, onSelect }) {
  return (
    <aside className="flex flex-col w-64 flex-shrink-0 bg-brand-panel border-r border-brand-surface overflow-hidden">

      {/* ── Course header ──────────────────────────────── */}
      <div className="px-4 py-5 border-b border-brand-surface">
        <div className="flex items-center gap-2 mb-1">
          <span className="text-lg">🤖</span>
          <span className="text-xs font-bold uppercase tracking-widest text-brand-accent">
            Foundation
          </span>
        </div>
        <h1 className="text-sm font-bold text-brand-text leading-snug">
          Python for<br />Agentic AI Engineers
        </h1>
        <p className="mt-1 text-xs text-brand-muted">
          {episodes.length} episodes
        </p>
      </div>

      {/* ── Episode list ───────────────────────────────── */}
      <nav className="flex-1 overflow-y-auto py-2">
        {episodes.map((ep) => {
          const isActive = ep.id === activeEpisodeId
          return (
            <button
              key={ep.id}
              onClick={() => onSelect(ep.id)}
              className={`
                w-full text-left px-4 py-3 flex items-start gap-3 group
                transition-colors duration-100
                ${isActive
                  ? 'bg-brand-dark border-l-2 border-brand-accent'
                  : 'border-l-2 border-transparent hover:bg-brand-surface hover:border-brand-surface'
                }
              `}
            >
              {/* Episode number badge */}
              <span className={`
                flex-shrink-0 w-6 h-6 rounded-full flex items-center justify-center
                text-xs font-bold mt-0.5
                ${isActive
                  ? 'bg-brand-accent text-white'
                  : 'bg-brand-surface text-brand-muted group-hover:bg-brand-accent group-hover:text-white'
                }
                transition-colors duration-100
              `}>
                {ep.number}
              </span>

              {/* Title + tagline */}
              <span className="flex flex-col min-w-0">
                <span className={`text-sm font-medium leading-snug truncate
                  ${isActive ? 'text-brand-highlight' : 'text-brand-text'}`}>
                  {ep.title}
                </span>
                <span className="text-xs text-brand-muted leading-snug mt-0.5 line-clamp-2">
                  {ep.tagline}
                </span>
              </span>
            </button>
          )
        })}
      </nav>

      {/* ── Footer ────────────────────────────────────── */}
      <div className="px-4 py-3 border-t border-brand-surface">
        <p className="text-xs text-brand-muted text-center">
          Python runs in your browser via WebAssembly
        </p>
      </div>
    </aside>
  )
}
