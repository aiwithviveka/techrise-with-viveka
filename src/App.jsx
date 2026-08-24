import React, { useState, useRef, useCallback, useEffect } from 'react'
import Sidebar from './components/Sidebar.jsx'
import LessonContent from './components/LessonContent.jsx'
import Whiteboard from './components/Whiteboard.jsx'
import Challenge from './components/Challenge.jsx'
import AnnotationLayer from './components/AnnotationLayer.jsx'
import { episodes } from './curriculum/episodes.js'

// ── Annotation constants ──────────────────────────────────────────────────────
const ANNO_COLORS = [
  { label: 'Orange', value: '#f97316' },
  { label: 'Red',    value: '#ef4444' },
  { label: 'Yellow', value: '#eab308' },
  { label: 'Green',  value: '#22c55e' },
  { label: 'Blue',   value: '#3b82f6' },
  { label: 'Purple', value: '#a855f7' },
  { label: 'Black',  value: '#111827' },
]
const ANNO_SIZES = [2, 4, 7, 12]

// Shape tools available in annotation mode
const ANNO_SHAPE_TOOLS = [
  { id: 'select',       icon: '↖', label: 'Select / Move' },
  { id: 'pen',          icon: '✏️', label: 'Pen' },
  { id: 'highlighter',  icon: '🖌', label: 'Highlighter' },
  { id: 'eraser',       icon: '🧹', label: 'Eraser' },
  { id: 'line',         icon: '╱',  label: 'Line' },
  { id: 'arrow',        icon: '→',  label: 'Arrow' },
  { id: 'rect',         icon: '▭',  label: 'Rectangle' },
  { id: 'rounded-rect', icon: '▢',  label: 'Rounded Rectangle' },
  { id: 'square',       icon: '■',  label: 'Square' },
  { id: 'ellipse',      icon: '⬭',  label: 'Ellipse' },
  { id: 'circle',       icon: '○',  label: 'Circle' },
  { id: 'text',         icon: 'T',  label: 'Text' },
]

// Whiteboard width constraints
const WB_MIN_PX     = 200
const WB_MAX_PX     = 800
const WB_DEFAULT_PX = 380

export default function App() {
  // ── Episode ────────────────────────────────────────────────────────────────
  const [activeEpisodeId, setActiveEpisodeId] = useState(episodes[0]?.id ?? null)
  const activeEpisode = episodes.find((ep) => ep.id === activeEpisodeId) ?? episodes[0]

  // ── Whiteboard resize ──────────────────────────────────────────────────────
  const [wbWidth, setWbWidth]  = useState(WB_DEFAULT_PX)
  const isDraggingRef          = useRef(false)
  const dragStartXRef          = useRef(0)
  const dragStartWbRef         = useRef(WB_DEFAULT_PX)

  // ── Annotation state ───────────────────────────────────────────────────────
  const [annoActive,  setAnnoActive]  = useState(false)
  const [annoTool,    setAnnoTool]    = useState('pen')
  const [annoColor,   setAnnoColor]   = useState(ANNO_COLORS[0].value)
  const [annoSize,    setAnnoSize]    = useState(ANNO_SIZES[1])
  const [annoFill,    setAnnoFill]    = useState('none')
  const [annoOpacity, setAnnoOpacity] = useState(1)
  const annoLayerRef                  = useRef(null)

  // ── Resize drag ────────────────────────────────────────────────────────────
  const onDividerMouseDown = useCallback((e) => {
    e.preventDefault()
    isDraggingRef.current  = true
    dragStartXRef.current  = e.clientX
    dragStartWbRef.current = wbWidth
    document.body.style.cursor     = 'col-resize'
    document.body.style.userSelect = 'none'
  }, [wbWidth])

  useEffect(() => {
    function onMouseMove(e) {
      if (!isDraggingRef.current) return
      const delta    = dragStartXRef.current - e.clientX
      const newWidth = Math.min(WB_MAX_PX, Math.max(WB_MIN_PX, dragStartWbRef.current + delta))
      setWbWidth(newWidth)
    }
    function onMouseUp() {
      if (!isDraggingRef.current) return
      isDraggingRef.current          = false
      document.body.style.cursor     = ''
      document.body.style.userSelect = ''
    }
    window.addEventListener('mousemove', onMouseMove)
    window.addEventListener('mouseup',   onMouseUp)
    return () => {
      window.removeEventListener('mousemove', onMouseMove)
      window.removeEventListener('mouseup',   onMouseUp)
    }
  }, [])

  // ── Render ─────────────────────────────────────────────────────────────────
  return (
    <div className="flex h-screen overflow-hidden bg-brand-dark">

      {/* Col 1 — Sidebar */}
      <Sidebar
        episodes={episodes}
        activeEpisodeId={activeEpisodeId}
        onSelect={(id) => setActiveEpisodeId(id)}
      />

      {/* Col 2 — Center */}
      <div className="flex flex-col flex-1 overflow-hidden min-w-0 relative">

        {/* Annotation toolbar */}
        <AnnotationToolbar
          active={annoActive}
          tool={annoTool}
          color={annoColor}
          penSize={annoSize}
          fill={annoFill}
          opacity={annoOpacity}
          onToggle={() => setAnnoActive((v) => !v)}
          onToolChange={setAnnoTool}
          onColorChange={(c) => { setAnnoColor(c) }}
          onSizeChange={setAnnoSize}
          onFillChange={setAnnoFill}
          onOpacityChange={setAnnoOpacity}
          onUndo={() => annoLayerRef.current?.undo()}
          onRedo={() => annoLayerRef.current?.redo()}
          onClear={() => annoLayerRef.current?.clear()}
        />

        {/* Content area (annotation canvas sits over this) */}
        <div className="flex flex-col flex-1 overflow-hidden relative min-h-0">

          {/* Lesson content with integrated playgrounds (no separate CodeEditor) */}
          <section className="flex-shrink-0 overflow-y-auto border-b border-brand-surface min-w-0"
                   style={{ maxHeight: '70%' }}>
            <LessonContent episode={activeEpisode} />
          </section>

          {/* Challenge section */}
          <section className="flex-1 min-h-0 overflow-hidden">
            <Challenge episode={activeEpisode} />
          </section>

          {/* Independent annotation overlay — never modifies code/content */}
          <AnnotationLayer
            ref={annoLayerRef}
            active={annoActive}
            tool={annoTool}
            color={annoColor}
            penSize={annoSize}
            fill={annoFill}
            opacity={annoOpacity}
          />
        </div>
      </div>

      {/* Resize divider */}
      <div
        onMouseDown={onDividerMouseDown}
        className="flex-shrink-0 w-1.5 cursor-col-resize bg-brand-surface
                   hover:bg-brand-accent transition-colors duration-150 relative group"
        title="Drag to resize whiteboard"
      >
        <div className="absolute inset-y-0 left-0 right-0 flex flex-col
                        items-center justify-center gap-1 pointer-events-none">
          {[0,1,2].map((i) => (
            <span key={i} className="w-1 h-1 rounded-full bg-brand-muted group-hover:bg-white transition-colors" />
          ))}
        </div>
      </div>

      {/* Col 3 — Whiteboard */}
      <div className="flex-shrink-0 flex flex-col overflow-hidden" style={{ width: wbWidth }}>
        <Whiteboard episode={activeEpisode} />
      </div>
    </div>
  )
}

// ─── Annotation Toolbar ───────────────────────────────────────────────────────

function AnnotationToolbar({
  active, tool, color, penSize, fill, opacity,
  onToggle, onToolChange, onColorChange, onSizeChange,
  onFillChange, onOpacityChange, onUndo, onRedo, onClear,
}) {
  return (
    <div className={`flex flex-wrap items-center gap-1.5 px-3 py-1.5 flex-shrink-0
                     border-b border-brand-surface transition-colors duration-200
                     ${active ? 'bg-orange-950/60 border-orange-700/50' : 'bg-brand-panel'}`}>

      {/* Toggle */}
      <button onClick={onToggle}
        title={active ? 'Exit annotation mode' : 'Annotate lesson content'}
        className={`flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-semibold
                    transition-all duration-150 flex-shrink-0
                    ${active
                      ? 'bg-orange-500 text-white shadow-md shadow-orange-900/40'
                      : 'bg-brand-surface text-brand-muted hover:text-brand-text hover:bg-brand-accent/30'}`}>
        <span>✍</span>
        <span>{active ? 'Annotating' : 'Annotate'}</span>
      </button>

      {active && (
        <>
          <ATDiv />

          {/* Shape tools */}
          {ANNO_SHAPE_TOOLS.map((t) => (
            <ATBtn key={t.id} active={tool === t.id}
              onClick={() => onToolChange(t.id)} title={t.label}>
              {t.icon}
            </ATBtn>
          ))}

          <ATDiv />

          {/* Stroke sizes */}
          {ANNO_SIZES.map((s) => (
            <button key={s} onClick={() => onSizeChange(s)} title={`Size ${s}`}
              className={`flex items-center justify-center w-6 h-6 rounded-md transition-colors
                ${penSize === s ? 'bg-orange-500' : 'bg-brand-surface hover:bg-orange-500/40'}`}>
              <span className="rounded-full bg-white inline-block"
                    style={{ width: Math.min(s * 1.6, 14), height: Math.min(s * 1.6, 14) }} />
            </button>
          ))}

          <ATDiv />

          {/* Opacity */}
          <span className="text-[10px] text-orange-300">α</span>
          <input type="range" min="0.1" max="1" step="0.1" value={opacity}
            onChange={(e) => onOpacityChange(Number(e.target.value))}
            className="w-14 accent-orange-400 h-1" title="Opacity" />

          <ATDiv />

          {/* Colors */}
          {ANNO_COLORS.map((c) => (
            <button key={c.value} onClick={() => onColorChange(c.value)} title={c.label}
              className={`w-5 h-5 rounded-full border-2 transition-transform
                ${color === c.value ? 'border-white scale-125' : 'border-transparent hover:scale-110'}`}
              style={{ backgroundColor: c.value,
                       boxShadow: c.value === '#111827' ? 'inset 0 0 0 1px #94a3b8' : 'none' }} />
          ))}

          <ATDiv />

          {/* Undo / Redo / Clear */}
          <ATBtn onClick={onUndo}  title="Undo (Ctrl+Z)">↩</ATBtn>
          <ATBtn onClick={onRedo}  title="Redo (Ctrl+Y)">↪</ATBtn>
          <ATBtn onClick={onClear} title="Clear annotations (does not clear whiteboard)" danger>Clear ✕</ATBtn>

          <span className="text-xs text-orange-300 font-medium ml-1 hidden xl:block">
            Annotating · code unchanged
          </span>
        </>
      )}

      {!active && (
        <span className="text-xs text-brand-muted ml-1">
          Circle · box · arrow · highlight code — without modifying it
        </span>
      )}
    </div>
  )
}

function ATBtn({ children, active, onClick, title, danger }) {
  return (
    <button onClick={onClick} title={title}
      className={`min-w-[24px] h-6 px-1 flex items-center justify-center rounded text-xs font-medium
        transition-colors
        ${danger
          ? 'bg-brand-surface text-red-400 hover:bg-red-900/40'
          : active
            ? 'bg-orange-500 text-white'
            : 'bg-brand-surface text-brand-text hover:bg-orange-500/40'}`}>
      {children}
    </button>
  )
}

function ATDiv() {
  return <span className="w-px h-4 bg-brand-surface mx-0.5 flex-shrink-0" />
}
