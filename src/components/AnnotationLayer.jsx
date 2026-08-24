import React, {
  useRef, useEffect, useState, useCallback,
  useLayoutEffect, forwardRef, useImperativeHandle,
} from 'react'
import {
  renderScene, hitTest, getResizeHandle,
  moveShape, resizeShape, makeShape, updateShapeEnd,
} from '../lib/canvasEngine.js'

/**
 * AnnotationLayer
 *
 * Transparent canvas overlay over the entire center column.
 * Supports the same shape/freehand tools as the Whiteboard.
 *
 * CONTRACT (unchanged from original):
 *   active   — boolean, toggles pointer-events
 *   tool     — current drawing tool string
 *   color    — stroke color
 *   penSize  — stroke width
 *   fill     — fill color or 'none'
 *   opacity  — 0–1
 *   ref      — exposes { undo, redo, clear } to App.jsx toolbar
 *
 * INDEPENDENCE:
 *   Clearing this layer does NOT affect Whiteboard.
 *   Clearing Whiteboard does NOT affect this layer.
 *   Code/lesson content is NEVER modified by drawing here.
 */
const AnnotationLayer = forwardRef(function AnnotationLayer(
  { active, tool, color, penSize, fill = 'none', opacity = 1 },
  ref,
) {
  const canvasRef    = useRef(null)
  const containerRef = useRef(null)

  const bgRef        = useRef(null)   // transparent baked strokes
  const shapesRef    = useRef([])
  const previewRef   = useRef(null)
  const snapshotRef  = useRef(null)
  const [size, setSize]           = useState({ w: 0, h: 0 })
  const [selectedIds, setSelectedIds] = useState([])  // multi-selection support

  const isDrawingRef  = useRef(false)
  const lastPtRef     = useRef(null)
  const dragModeRef   = useRef(null)
  const dragStartRef  = useRef(null)

  const historyRef   = useRef([])
  const redoRef      = useRef([])

  const [textInput, setTextInput] = useState(null)

  // ── Resize observer ────────────────────────────────────────────────────
  useLayoutEffect(() => {
    const el = containerRef.current
    if (!el) return
    const ro = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const { width, height } = entry.contentRect
        if (width > 0 && height > 0) {
          const canvas = canvasRef.current
          if (canvas && canvas.width > 0) snapshotRef.current = canvas.toDataURL()
          setSize({ w: Math.floor(width), h: Math.floor(height) })
        }
      }
    })
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  // ── Reinitialise canvas after resize ──────────────────────────────────
  useEffect(() => {
    if (!size.w || !size.h) return
    const canvas = canvasRef.current
    if (!canvas) return
    canvas.width  = size.w
    canvas.height = size.h
    // Annotation canvas is transparent — no fill
    bgRef.current = null
    if (snapshotRef.current) {
      const img = new Image()
      img.onload = () => {
        const ctx = canvas.getContext('2d')
        ctx.drawImage(img, 0, 0)
        bgRef.current = ctx.getImageData(0, 0, canvas.width, canvas.height)
        redraw()
      }
      img.src = snapshotRef.current
    } else {
      redraw()
    }
  }, [size]) // eslint-disable-line

  // ── Redraw ────────────────────────────────────────────────────────────
  const redraw = useCallback(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    ctx.clearRect(0, 0, canvas.width, canvas.height)
    if (bgRef.current) ctx.putImageData(bgRef.current, 0, 0)
    renderScene(canvas, null, shapesRef.current, previewRef.current, selectedIds)
  }, [selectedIds])

  useEffect(() => { redraw() }, [redraw])

  // ── History ───────────────────────────────────────────────────────────
  const saveHistory = useCallback(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    historyRef.current.push({
      bg:     bgRef.current ? ctx.getImageData(0, 0, canvas.width, canvas.height) : null,
      shapes: JSON.parse(JSON.stringify(shapesRef.current)),
    })
    if (historyRef.current.length > 60) historyRef.current.shift()
    redoRef.current = []
  }, [])

  const undo = useCallback(() => {
    if (!historyRef.current.length) return
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    redoRef.current.push({
      bg:     bgRef.current ? ctx.getImageData(0, 0, canvas.width, canvas.height) : null,
      shapes: JSON.parse(JSON.stringify(shapesRef.current)),
    })
    const prev = historyRef.current.pop()
    bgRef.current     = prev.bg
    shapesRef.current = prev.shapes
    setSelectedIds([])
    redraw()
  }, [redraw])

  const redo = useCallback(() => {
    if (!redoRef.current.length) return
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    historyRef.current.push({
      bg:     bgRef.current ? ctx.getImageData(0, 0, canvas.width, canvas.height) : null,
      shapes: JSON.parse(JSON.stringify(shapesRef.current)),
    })
    const next = redoRef.current.pop()
    bgRef.current     = next.bg
    shapesRef.current = next.shapes
    setSelectedIds([])
    redraw()
  }, [redraw])

  const clear = useCallback(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    saveHistory()
    const ctx = canvas.getContext('2d')
    ctx.clearRect(0, 0, canvas.width, canvas.height)
    bgRef.current     = null
    shapesRef.current = []
    snapshotRef.current = null
    setSelectedIds([])
    redraw()
  }, [saveHistory, redraw])

  // Expose to App.jsx toolbar
  useImperativeHandle(ref, () => ({ undo, redo, clear }), [undo, redo, clear])

  // ── Pointer position ──────────────────────────────────────────────────
  function getPos(e) {
    const canvas = canvasRef.current
    const rect   = canvas.getBoundingClientRect()
    const src    = e.touches ? e.touches[0] : e
    return {
      x: (src.clientX - rect.left) * (canvas.width  / rect.width),
      y: (src.clientY - rect.top)  * (canvas.height / rect.height),
    }
  }

  // ── Pointer down ──────────────────────────────────────────────────────
  const onPointerDown = useCallback((e) => {
    if (!active) return
    e.preventDefault()
    const pos = getPos(e)

    if (tool === 'text') { setTextInput({ x: pos.x, y: pos.y }); return }

    if (tool === 'select') {
      const selectedId = selectedIds[0]  // annotation layer uses simple single-selection
      if (selectedId) {
        const sel    = shapesRef.current.find((s) => s.id === selectedId)
        const handle = sel ? getResizeHandle(sel, pos.x, pos.y) : null
        if (handle) {
          saveHistory()
          dragModeRef.current  = handle
          dragStartRef.current = { x: pos.x, y: pos.y, shape: { ...sel } }
          return
        }
      }
      const hit = hitTest(shapesRef.current, pos.x, pos.y)
      if (hit) {
        setSelectedIds([hit.id])
        saveHistory()
        dragModeRef.current  = 'move'
        dragStartRef.current = { x: pos.x, y: pos.y, shape: { ...hit } }
      } else {
        setSelectedIds([])
        dragModeRef.current = null
      }
      return
    }

    saveHistory()
    isDrawingRef.current = true
    lastPtRef.current    = pos

    if (tool !== 'pen' && tool !== 'highlighter' && tool !== 'eraser') {
      previewRef.current = makeShape(tool, pos.x, pos.y, pos.x, pos.y, {
        color, strokeWidth: penSize, fill, opacity,
      })
      redraw()
    }
  }, [active, tool, color, penSize, fill, opacity, selectedIds, saveHistory, redraw])

  // ── Pointer move ──────────────────────────────────────────────────────
  const onPointerMove = useCallback((e) => {
    if (!active) return
    if (!isDrawingRef.current && dragModeRef.current === null) return
    e.preventDefault()
    const pos    = getPos(e)
    const canvas = canvasRef.current
    const ctx    = canvas.getContext('2d')

    if (tool === 'select' && dragModeRef.current) {
      const { x: sx, y: sy, shape: orig } = dragStartRef.current
      const dx = pos.x - sx, dy = pos.y - sy
      shapesRef.current = shapesRef.current.map((s) => {
        if (s.id !== orig.id) return s
        return dragModeRef.current === 'move'
          ? moveShape(orig, dx, dy)
          : resizeShape(orig, dragModeRef.current, dx, dy)
      })
      redraw()
      return
    }

    if (tool === 'eraser' && isDrawingRef.current) {
      const last = lastPtRef.current
      if (bgRef.current) ctx.putImageData(bgRef.current, 0, 0)
      else ctx.clearRect(0, 0, canvas.width, canvas.height)
      ctx.globalCompositeOperation = 'destination-out'
      ctx.beginPath()
      ctx.moveTo(last.x, last.y)
      ctx.lineTo(pos.x, pos.y)
      ctx.strokeStyle = 'rgba(0,0,0,1)'
      ctx.lineWidth   = penSize * 5
      ctx.lineCap     = 'round'
      ctx.stroke()
      ctx.globalCompositeOperation = 'source-over'
      bgRef.current = ctx.getImageData(0, 0, canvas.width, canvas.height)
      renderScene(canvas, null, shapesRef.current, null, selectedIds)
      lastPtRef.current = pos
      return
    }

    if (tool === 'pen' && isDrawingRef.current) {
      const last = lastPtRef.current
      ctx.globalCompositeOperation = 'source-over'
      ctx.globalAlpha = opacity
      ctx.beginPath()
      ctx.moveTo(last.x, last.y)
      ctx.lineTo(pos.x, pos.y)
      ctx.strokeStyle = color
      ctx.lineWidth   = penSize
      ctx.lineCap     = 'round'
      ctx.lineJoin    = 'round'
      ctx.stroke()
      ctx.globalAlpha = 1
      bgRef.current   = ctx.getImageData(0, 0, canvas.width, canvas.height)
      lastPtRef.current = pos
      return
    }

    if (tool === 'highlighter' && isDrawingRef.current) {
      const last = lastPtRef.current
      ctx.globalCompositeOperation = 'source-over'
      ctx.globalAlpha = 0.35
      ctx.beginPath()
      ctx.moveTo(last.x, last.y)
      ctx.lineTo(pos.x, pos.y)
      ctx.strokeStyle = color
      ctx.lineWidth   = penSize * 3
      ctx.lineCap     = 'round'
      ctx.lineJoin    = 'round'
      ctx.stroke()
      ctx.globalAlpha = 1
      bgRef.current   = ctx.getImageData(0, 0, canvas.width, canvas.height)
      lastPtRef.current = pos
      return
    }

    if (previewRef.current && isDrawingRef.current) {
      previewRef.current = updateShapeEnd(previewRef.current, pos.x, pos.y)
      redraw()
    }
  }, [active, tool, color, penSize, opacity, selectedIds, redraw])

  // ── Pointer up ────────────────────────────────────────────────────────
  const onPointerUp = useCallback((e) => {
    if (!active) return
    if (e) e.preventDefault()

    if (tool === 'select') {
      dragModeRef.current  = null
      dragStartRef.current = null
      return
    }

    if (previewRef.current) {
      const s = previewRef.current
      const tooSmall = ['line','arrow'].includes(s.type)
        ? Math.hypot((s.x2 ?? 0) - (s.x1 ?? 0), (s.y2 ?? 0) - (s.y1 ?? 0)) < 5
        : Math.abs(s.w ?? 0) < 5 || Math.abs(s.h ?? 0) < 5
      if (!tooSmall) shapesRef.current = [...shapesRef.current, s]
      previewRef.current = null
    }

    isDrawingRef.current = false
    lastPtRef.current    = null
    redraw()
  }, [active, tool, redraw])

  // ── Text commit ───────────────────────────────────────────────────────
  const commitText = useCallback((text) => {
    if (text.trim()) {
      saveHistory()
      shapesRef.current = [...shapesRef.current, makeShape('text', textInput.x, textInput.y, 0, 0, {
        color, fontSize: 16, opacity, text,
      })]
      redraw()
    }
    setTextInput(null)
  }, [textInput, color, opacity, saveHistory, redraw])

  // ── Keyboard (only when active) ───────────────────────────────────────
  useEffect(() => {
    if (!active) return
    function onKey(e) {
      if ((e.ctrlKey || e.metaKey) && e.key === 'z') { e.preventDefault(); undo() }
      if ((e.ctrlKey || e.metaKey) && e.key === 'y') { e.preventDefault(); redo() }
      if ((e.key === 'Delete' || e.key === 'Backspace') && selectedIds.length > 0) {
        saveHistory()
        shapesRef.current = shapesRef.current.filter((s) => !selectedIds.includes(s.id))
        setSelectedIds([])
        redraw()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [active, undo, redo, selectedIds, saveHistory, redraw])

  // ── Cursor ────────────────────────────────────────────────────────────
  const CURSOR_MAP = {
    select: 'default', pen: 'crosshair', highlighter: 'crosshair',
    eraser: 'cell', text: 'text', line: 'crosshair', arrow: 'crosshair',
    rect: 'crosshair', 'rounded-rect': 'crosshair', square: 'crosshair',
    ellipse: 'crosshair', circle: 'crosshair', triangle: 'crosshair', diamond: 'crosshair',
  }
  const cursor = active ? (CURSOR_MAP[tool] ?? 'crosshair') : 'default'

  // ── Render ────────────────────────────────────────────────────────────
  return (
    <div
      ref={containerRef}
      className="absolute inset-0 z-50"
      style={{ pointerEvents: active ? 'auto' : 'none' }}
    >
      <canvas
        ref={canvasRef}
        className="absolute inset-0"
        style={{
          cursor,
          touchAction: 'none',
          background: 'transparent',
          outline:      active ? '2px solid rgba(251,146,60,0.6)' : 'none',
          outlineOffset: '-2px',
        }}
        onMouseDown={onPointerDown}
        onMouseMove={onPointerMove}
        onMouseUp={onPointerUp}
        onMouseLeave={onPointerUp}
        onTouchStart={onPointerDown}
        onTouchMove={onPointerMove}
        onTouchEnd={onPointerUp}
      />

      {/* Active badge */}
      {active && (
        <div className="absolute top-2 left-1/2 -translate-x-1/2 z-60
                        px-3 py-1 rounded-full text-xs font-semibold
                        bg-orange-500/90 text-white shadow-lg
                        pointer-events-none select-none">
          ✍ Annotation mode — draw over lesson content
        </div>
      )}

      {/* Floating text input for annotation */}
      {active && textInput && (
        <AnnoTextInput
          x={textInput.x} y={textInput.y}
          color={color} canvasRef={canvasRef}
          onCommit={commitText}
        />
      )}
    </div>
  )
})

export default AnnotationLayer

// ─── Inline text input for annotation ────────────────────────────────────────

function AnnoTextInput({ x, y, color, canvasRef, onCommit }) {
  const [val, setVal]  = useState('')
  const inputRef       = useRef(null)
  useEffect(() => { inputRef.current?.focus() }, [])

  const canvas = canvasRef.current
  const rect   = canvas?.getBoundingClientRect() ?? { left: 0, top: 0, width: 1, height: 1 }
  const scaleX = rect.width  / (canvas?.width  || 1)
  const scaleY = rect.height / (canvas?.height || 1)
  const domX   = rect.left + x * scaleX
  const domY   = rect.top  + y * scaleY

  return (
    <div style={{ position: 'fixed', left: domX, top: domY, zIndex: 9999 }}>
      <input ref={inputRef} value={val} onChange={(e) => setVal(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Enter') { e.preventDefault(); onCommit(val) }
          if (e.key === 'Escape') onCommit('')
        }}
        onBlur={() => onCommit(val)}
        placeholder="Annotation text…"
        className="border border-orange-400 rounded px-2 py-1 outline-none shadow-lg"
        style={{ color, fontSize: 16, fontFamily: 'Inter, sans-serif',
                 background: 'rgba(255,255,255,0.95)', minWidth: 140 }} />
      <p className="text-[10px] text-brand-muted mt-0.5">Enter to place · Esc to cancel</p>
    </div>
  )
}
