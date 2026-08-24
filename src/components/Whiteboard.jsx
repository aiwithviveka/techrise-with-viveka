import React, {
  useRef, useEffect, useState, useCallback, useLayoutEffect,
} from 'react'
import {
  renderScene, hitTest, getResizeHandle,
  moveShape, resizeShape, makeShape, updateShapeEnd, uid,
  copyShapes, pasteShapes, duplicateShapes,
  bringToFront, sendToBack,
  makeGroup, ungroupShape,
  toggleSelection, selectAll,
} from '../lib/canvasEngine.js'

// ─── Constants ────────────────────────────────────────────────────────────────

const COLORS = [
  { label: 'Black',  value: '#111827' },
  { label: 'Navy',   value: '#1d4ed8' },
  { label: 'Indigo', value: '#6366f1' },
  { label: 'Green',  value: '#16a34a' },
  { label: 'Red',    value: '#dc2626' },
  { label: 'Orange', value: '#ea580c' },
  { label: 'Purple', value: '#9333ea' },
  { label: 'Pink',   value: '#db2777' },
  { label: 'White',  value: '#ffffff' },
]

const STROKE_SIZES = [1, 2, 4, 7, 12]

const FREEHAND_TOOLS = ['pen', 'highlighter', 'eraser']
const SHAPE_TOOLS    = ['line', 'arrow', 'rect', 'rounded-rect', 'square', 'ellipse', 'circle', 'triangle', 'diamond']

const TOOL_ICONS = {
  select:         '↖',
  pen:            '✏️',
  highlighter:    '🖌',
  eraser:         '🧹',
  line:           '╱',
  arrow:          '→',
  rect:           '▭',
  'rounded-rect': '▢',
  square:         '■',
  ellipse:        '⬭',
  circle:         '○',
  triangle:       '△',
  diamond:        '◇',
  text:           'T',
}

const CURSOR_MAP = {
  select: 'default', pen: 'crosshair', highlighter: 'crosshair',
  eraser: 'cell', text: 'text', line: 'crosshair', arrow: 'crosshair',
  rect: 'crosshair', 'rounded-rect': 'crosshair', square: 'crosshair',
  ellipse: 'crosshair', circle: 'crosshair', triangle: 'crosshair', diamond: 'crosshair',
}

// ─── Whiteboard ───────────────────────────────────────────────────────────────

export default function Whiteboard({ episode }) {
  const canvasRef    = useRef(null)
  const containerRef = useRef(null)

  // ── Tool state ───────────────────────────────────────────────────────────
  const [tool,        setTool]       = useState('pen')
  const [color,       setColor]      = useState(COLORS[0].value)
  const [strokeWidth, setStroke]     = useState(2)
  const [fill,        setFill]       = useState('none')
  const [opacity,     setOpacity]    = useState(1)
  const [fontSize,    setFontSize]   = useState(16)

  // ── Canvas / scene state ──────────────────────────────────────────────────
  const bgRef         = useRef(null)
  const shapesRef     = useRef([])
  const previewRef    = useRef(null)
  const [canvasSize, setCanvasSize] = useState({ w: 0, h: 0 })
  const snapshotRef   = useRef(null)

  // ── Selection state (multi-selection support) ────────────────────────────
  const [selectedIds, setSelectedIds] = useState([])
  const dragModeRef   = useRef(null)   // null | 'move' | resize-handle string
  const dragStartRef  = useRef(null)

  // ── Freehand drawing ──────────────────────────────────────────────────────
  const isDrawingRef  = useRef(false)
  const lastPtRef     = useRef(null)

  // ── History ───────────────────────────────────────────────────────────────
  const historyRef    = useRef([])
  const redoRef       = useRef([])

  // ── Text editing ──────────────────────────────────────────────────────────
  const [textInput,   setTextInput]  = useState(null)  // { x, y, shapeId? }
  const [editingText, setEditingText] = useState(null) // { shapeId, text }

  // ── Clipboard ─────────────────────────────────────────────────────────────
  const clipboardRef  = useRef([])

  // ─── Resize observer ──────────────────────────────────────────────────────
  useLayoutEffect(() => {
    const el = containerRef.current
    if (!el) return
    const ro = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const { width, height } = entry.contentRect
        if (width > 0 && height > 0) {
          const canvas = canvasRef.current
          if (canvas && canvas.width > 0) snapshotRef.current = canvas.toDataURL()
          setCanvasSize({ w: Math.floor(width), h: Math.floor(height) })
        }
      }
    })
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  // ─── Reinitialise canvas after resize ────────────────────────────────────
  useEffect(() => {
    if (!canvasSize.w || !canvasSize.h) return
    const canvas = canvasRef.current
    if (!canvas) return
    canvas.width  = canvasSize.w
    canvas.height = canvasSize.h
    const ctx = canvas.getContext('2d')
    ctx.fillStyle = '#ffffff'
    ctx.fillRect(0, 0, canvas.width, canvas.height)
    bgRef.current = ctx.getImageData(0, 0, canvas.width, canvas.height)
    if (snapshotRef.current) {
      const img = new Image()
      img.onload = () => {
        ctx.drawImage(img, 0, 0)
        bgRef.current = ctx.getImageData(0, 0, canvas.width, canvas.height)
        redraw()
      }
      img.src = snapshotRef.current
    } else {
      redraw()
    }
  }, [canvasSize]) // eslint-disable-line

  // ─── Clear on episode change ──────────────────────────────────────────────
  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas || !canvas.width) return
    const ctx = canvas.getContext('2d')
    ctx.fillStyle = '#ffffff'
    ctx.fillRect(0, 0, canvas.width, canvas.height)
    bgRef.current      = ctx.getImageData(0, 0, canvas.width, canvas.height)
    shapesRef.current  = []
    previewRef.current = null
    historyRef.current = []
    redoRef.current    = []
    snapshotRef.current = null
    setSelectedIds([])
    setTextInput(null)
    setEditingText(null)
    redraw()
  }, [episode?.id]) // eslint-disable-line

  // ─── Redraw ───────────────────────────────────────────────────────────────
  const redraw = useCallback(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    renderScene(canvas, bgRef.current, shapesRef.current, previewRef.current, selectedIds)
  }, [selectedIds])

  useEffect(() => { redraw() }, [redraw])

  // ─── History ──────────────────────────────────────────────────────────────
  const saveHistory = useCallback(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx  = canvas.getContext('2d')
    historyRef.current.push({
      bg:     ctx.getImageData(0, 0, canvas.width, canvas.height),
      shapes: JSON.parse(JSON.stringify(shapesRef.current)),
    })
    if (historyRef.current.length > 60) historyRef.current.shift()
    redoRef.current = []
  }, [])

  const undo = useCallback(() => {
    if (!historyRef.current.length) return
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx  = canvas.getContext('2d')
    redoRef.current.push({
      bg:     ctx.getImageData(0, 0, canvas.width, canvas.height),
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
    const ctx  = canvas.getContext('2d')
    historyRef.current.push({
      bg:     ctx.getImageData(0, 0, canvas.width, canvas.height),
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
    ctx.fillStyle = '#ffffff'
    ctx.fillRect(0, 0, canvas.width, canvas.height)
    bgRef.current     = ctx.getImageData(0, 0, canvas.width, canvas.height)
    shapesRef.current = []
    setSelectedIds([])
    setTextInput(null)
    setEditingText(null)
    redraw()
  }, [saveHistory, redraw])

  // ─── Selection actions ────────────────────────────────────────────────────
  const deleteSelected = useCallback(() => {
    if (!selectedIds.length) return
    saveHistory()
    shapesRef.current = shapesRef.current.filter((s) => !selectedIds.includes(s.id))
    setSelectedIds([])
    redraw()
  }, [selectedIds, saveHistory, redraw])

  const copySelected = useCallback(() => {
    clipboardRef.current = copyShapes(shapesRef.current, selectedIds)
  }, [selectedIds])

  const cutSelected = useCallback(() => {
    copySelected()
    deleteSelected()
  }, [copySelected, deleteSelected])

  const paste = useCallback(() => {
    if (!clipboardRef.current.length) return
    saveHistory()
    const pasted = pasteShapes(clipboardRef.current)
    shapesRef.current = [...shapesRef.current, ...pasted]
    setSelectedIds(pasted.map((s) => s.id))
    redraw()
  }, [saveHistory, redraw])

  const duplicate = useCallback(() => {
    if (!selectedIds.length) return
    saveHistory()
    const duped = duplicateShapes(shapesRef.current, selectedIds)
    shapesRef.current = [...shapesRef.current, ...duped]
    setSelectedIds(duped.map((s) => s.id))
    redraw()
  }, [selectedIds, saveHistory, redraw])

  const selectAllShapes = useCallback(() => {
    setSelectedIds(selectAll(shapesRef.current))
  }, [])

  const groupSelected = useCallback(() => {
    if (selectedIds.length < 2) return
    saveHistory()
    const group = makeGroup(shapesRef.current, selectedIds)
    if (!group) return
    shapesRef.current = shapesRef.current.filter((s) => !selectedIds.includes(s.id))
    shapesRef.current.push(group)
    setSelectedIds([group.id])
    redraw()
  }, [selectedIds, saveHistory, redraw])

  const ungroupSelected = useCallback(() => {
    if (selectedIds.length !== 1) return
    const shape = shapesRef.current.find((s) => s.id === selectedIds[0])
    if (!shape || shape.type !== 'group') return
    saveHistory()
    const ungrouped = ungroupShape(shape)
    shapesRef.current = shapesRef.current.filter((s) => s.id !== shape.id)
    shapesRef.current.push(...ungrouped)
    setSelectedIds(ungrouped.map((s) => s.id))
    redraw()
  }, [selectedIds, saveHistory, redraw])

  const bringSelectedToFront = useCallback(() => {
    if (!selectedIds.length) return
    saveHistory()
    shapesRef.current = bringToFront(shapesRef.current, selectedIds)
    redraw()
  }, [selectedIds, saveHistory, redraw])

  const sendSelectedToBack = useCallback(() => {
    if (!selectedIds.length) return
    saveHistory()
    shapesRef.current = sendToBack(shapesRef.current, selectedIds)
    redraw()
  }, [selectedIds, saveHistory, redraw])

  // ─── Pointer position ─────────────────────────────────────────────────────
  function getPos(e) {
    const canvas = canvasRef.current
    const rect   = canvas.getBoundingClientRect()
    const src    = e.touches ? e.touches[0] : e
    return {
      x: (src.clientX - rect.left) * (canvas.width  / rect.width),
      y: (src.clientY - rect.top)  * (canvas.height / rect.height),
    }
  }

  // ─── Mouse down ───────────────────────────────────────────────────────────
  const onMouseDown = useCallback((e) => {
    if (e.button !== 0) return
    e.preventDefault()
    const pos = getPos(e)

    // TEXT TOOL — show input
    if (tool === 'text') {
      setTextInput({ x: pos.x, y: pos.y })
      return
    }

    // SELECT TOOL
    if (tool === 'select') {
      // Check resize handles on single-selected shape first
      if (selectedIds.length === 1) {
        const sel = shapesRef.current.find((s) => s.id === selectedIds[0])
        const handle = sel ? getResizeHandle(sel, pos.x, pos.y) : null
        if (handle) {
          saveHistory()
          dragModeRef.current  = handle
          dragStartRef.current = { x: pos.x, y: pos.y, shape: { ...sel } }
          return
        }
      }
      // Hit test
      const hit = hitTest(shapesRef.current, pos.x, pos.y)
      if (hit) {
        // Shift-click toggles multi-selection
        if (e.shiftKey) {
          setSelectedIds((prev) => toggleSelection(prev, hit.id))
        } else {
          if (!selectedIds.includes(hit.id)) setSelectedIds([hit.id])
          saveHistory()
          dragModeRef.current  = 'move'
          dragStartRef.current = { x: pos.x, y: pos.y, shapes: selectedIds.includes(hit.id)
            ? shapesRef.current.filter((s) => selectedIds.includes(s.id)).map((s) => ({ ...s }))
            : [{ ...hit }]
          }
        }
      } else {
        if (!e.shiftKey) setSelectedIds([])
        dragModeRef.current = null
      }
      return
    }

    // ERASER (freehand)
    if (tool === 'eraser') {
      saveHistory()
      isDrawingRef.current = true
      lastPtRef.current    = pos
      return
    }

    // PEN / HIGHLIGHTER (freehand)
    if (tool === 'pen' || tool === 'highlighter') {
      saveHistory()
      isDrawingRef.current = true
      lastPtRef.current    = pos
      return
    }

    // SHAPE TOOLS — start drag preview
    saveHistory()
    previewRef.current = makeShape(tool, pos.x, pos.y, pos.x, pos.y, {
      color, strokeWidth, fill, opacity,
    })
    isDrawingRef.current = true
    lastPtRef.current    = pos
    redraw()
  }, [tool, color, strokeWidth, fill, opacity, selectedIds, saveHistory, redraw])

  // ─── Mouse move ───────────────────────────────────────────────────────────
  const onMouseMove = useCallback((e) => {
    if (!isDrawingRef.current && dragModeRef.current === null) return
    e.preventDefault()
    const pos  = getPos(e)

    // SELECT — move or resize
    if (tool === 'select' && dragModeRef.current) {
      const { x: sx, y: sy } = dragStartRef.current
      const dx = pos.x - sx, dy = pos.y - sy
      if (dragModeRef.current === 'move') {
        // Move all selected shapes
        const origShapes = dragStartRef.current.shapes
        shapesRef.current = shapesRef.current.map((s) => {
          const orig = origShapes.find((o) => o.id === s.id)
          return orig ? moveShape(orig, dx, dy) : s
        })
      } else {
        // Resize single selected shape
        const orig = dragStartRef.current.shape
        shapesRef.current = shapesRef.current.map((s) =>
          s.id === orig.id ? resizeShape(orig, dragModeRef.current, dx, dy) : s
        )
      }
      redraw()
      return
    }

    const canvas = canvasRef.current
    const ctx    = canvas.getContext('2d')

    // ERASER
    if (tool === 'eraser' && isDrawingRef.current) {
      const last = lastPtRef.current
      ctx.putImageData(bgRef.current, 0, 0)
      ctx.globalCompositeOperation = 'destination-out'
      ctx.beginPath()
      ctx.moveTo(last.x, last.y)
      ctx.lineTo(pos.x, pos.y)
      ctx.strokeStyle = 'rgba(0,0,0,1)'
      ctx.lineWidth   = strokeWidth * 4
      ctx.lineCap     = 'round'
      ctx.stroke()
      ctx.globalCompositeOperation = 'source-over'
      bgRef.current    = ctx.getImageData(0, 0, canvas.width, canvas.height)
      renderScene(canvas, bgRef.current, shapesRef.current, null, selectedIds)
      lastPtRef.current = pos
      return
    }

    // PEN
    if (tool === 'pen' && isDrawingRef.current) {
      const last = lastPtRef.current
      ctx.globalCompositeOperation = 'source-over'
      ctx.beginPath()
      ctx.moveTo(last.x, last.y)
      ctx.lineTo(pos.x, pos.y)
      ctx.strokeStyle = color
      ctx.lineWidth   = strokeWidth
      ctx.lineCap     = 'round'
      ctx.lineJoin    = 'round'
      ctx.globalAlpha = opacity
      ctx.stroke()
      ctx.globalAlpha = 1
      bgRef.current    = ctx.getImageData(0, 0, canvas.width, canvas.height)
      lastPtRef.current = pos
      return
    }

    // HIGHLIGHTER
    if (tool === 'highlighter' && isDrawingRef.current) {
      const last = lastPtRef.current
      ctx.globalCompositeOperation = 'source-over'
      ctx.beginPath()
      ctx.moveTo(last.x, last.y)
      ctx.lineTo(pos.x, pos.y)
      ctx.strokeStyle = color
      ctx.lineWidth   = strokeWidth * 3
      ctx.lineCap     = 'round'
      ctx.lineJoin    = 'round'
      ctx.globalAlpha = 0.35
      ctx.stroke()
      ctx.globalAlpha = 1
      bgRef.current    = ctx.getImageData(0, 0, canvas.width, canvas.height)
      lastPtRef.current = pos
      return
    }

    // SHAPE PREVIEW
    if (previewRef.current && isDrawingRef.current) {
      previewRef.current = updateShapeEnd(previewRef.current, pos.x, pos.y)
      renderScene(canvas, bgRef.current, shapesRef.current, previewRef.current, selectedIds)
    }
  }, [tool, color, strokeWidth, opacity, selectedIds, redraw])

  // ─── Mouse up ─────────────────────────────────────────────────────────────
  const onMouseUp = useCallback((e) => {
    if (e) e.preventDefault()

    if (tool === 'select') {
      dragModeRef.current = null
      dragStartRef.current = null
      return
    }

    if (previewRef.current) {
      const s = previewRef.current
      const tooSmall = ['line','arrow'].includes(s.type)
        ? Math.hypot((s.x2 ?? 0) - (s.x1 ?? 0), (s.y2 ?? 0) - (s.y1 ?? 0)) < 5
        : Math.abs(s.w ?? 0) < 5 || Math.abs(s.h ?? 0) < 5
      if (!tooSmall) {
        shapesRef.current = [...shapesRef.current, s]
      }
      previewRef.current   = null
    }

    isDrawingRef.current = false
    lastPtRef.current    = null
    redraw()
  }, [tool, redraw])

  // ─── Double-click — edit text ─────────────────────────────────────────────
  const onDoubleClick = useCallback((e) => {
    e.preventDefault()
    const pos = getPos(e)
    const hit = hitTest(shapesRef.current, pos.x, pos.y)
    if (!hit) return

    if (hit.type === 'text') {
      // Edit standalone text
      setEditingText({ shapeId: hit.id, text: hit.text ?? '' })
      return
    }

    // Edit text-in-shape — show input overlay
    setTextInput({ x: pos.x, y: pos.y, shapeId: hit.id })
  }, [])

  // ─── Text commit ──────────────────────────────────────────────────────────
  const commitText = useCallback((text) => {
    if (!text.trim()) {
      setTextInput(null)
      return
    }
    saveHistory()
    if (textInput.shapeId) {
      // Add text to existing shape
      shapesRef.current = shapesRef.current.map((s) =>
        s.id === textInput.shapeId ? { ...s, text, fontSize, textColor: color } : s
      )
    } else {
      // Create new standalone text
      shapesRef.current = [...shapesRef.current, makeShape('text', textInput.x, textInput.y, 0, 0, {
        color, fontSize, opacity, text,
      })]
    }
    setTextInput(null)
    redraw()
  }, [textInput, color, fontSize, opacity, saveHistory, redraw])

  const commitTextEdit = useCallback((newText) => {
    if (!editingText) return
    saveHistory()
    shapesRef.current = shapesRef.current.map((s) =>
      s.id === editingText.shapeId ? { ...s, text: newText } : s
    )
    setEditingText(null)
    redraw()
  }, [editingText, saveHistory, redraw])

  // ─── Keyboard ─────────────────────────────────────────────────────────────
  useEffect(() => {
    function onKey(e) {
      const tag = document.activeElement?.tagName
      if (tag === 'TEXTAREA' || tag === 'INPUT') return

      if ((e.key === 'Delete' || e.key === 'Backspace') && selectedIds.length) deleteSelected()
      if ((e.ctrlKey || e.metaKey) && e.key === 'z') { e.preventDefault(); undo() }
      if ((e.ctrlKey || e.metaKey) && e.key === 'y') { e.preventDefault(); redo() }
      if ((e.ctrlKey || e.metaKey) && e.key === 'c') { e.preventDefault(); copySelected() }
      if ((e.ctrlKey || e.metaKey) && e.key === 'x') { e.preventDefault(); cutSelected() }
      if ((e.ctrlKey || e.metaKey) && e.key === 'v') { e.preventDefault(); paste() }
      if ((e.ctrlKey || e.metaKey) && e.key === 'd') { e.preventDefault(); duplicate() }
      if ((e.ctrlKey || e.metaKey) && e.key === 'a') { e.preventDefault(); selectAllShapes() }
      if ((e.ctrlKey || e.metaKey) && e.key === 'g') { e.preventDefault(); e.shiftKey ? ungroupSelected() : groupSelected() }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [selectedIds, deleteSelected, undo, redo, copySelected, cutSelected, paste, duplicate, selectAllShapes, groupSelected, ungroupSelected])

  // ─── Cursor ───────────────────────────────────────────────────────────────
  const cursor = dragModeRef.current === 'move' ? 'move'
    : dragModeRef.current ? 'nwse-resize'
    : (CURSOR_MAP[tool] ?? 'crosshair')

  // ─── Render ───────────────────────────────────────────────────────────────
  return (
    <div className="flex flex-col h-full overflow-hidden bg-brand-panel">

      {/* Header */}
      <div className="flex items-center justify-between px-3 py-1.5
                      border-b border-brand-surface flex-shrink-0">
        <span className="text-xs font-semibold uppercase tracking-widest text-brand-muted">
          🖊 Whiteboard
        </span>
        <span className="text-xs text-brand-muted italic">blank canvas</span>
      </div>

      {/* Toolbar */}
      <WBToolbar
        tool={tool} setTool={setTool}
        color={color} setColor={setColor}
        strokeWidth={strokeWidth} setStroke={setStroke}
        fill={fill} setFill={setFill}
        opacity={opacity} setOpacity={setOpacity}
        fontSize={fontSize} setFontSize={setFontSize}
        undo={undo} redo={redo} clear={clear}
        deleteSelected={deleteSelected}
        copySelected={copySelected}
        cutSelected={cutSelected}
        paste={paste}
        duplicate={duplicate}
        groupSelected={groupSelected}
        ungroupSelected={ungroupSelected}
        bringToFront={bringSelectedToFront}
        sendToBack={sendSelectedToBack}
        selectedCount={selectedIds.length}
      />

      {/* Canvas area */}
      <div ref={containerRef} className="relative flex-1 overflow-hidden" style={{ background: '#ffffff' }}>
        <canvas
          ref={canvasRef}
          className="absolute inset-0"
          style={{ cursor, touchAction: 'none', background: 'transparent' }}
          onMouseDown={onMouseDown}
          onMouseMove={onMouseMove}
          onMouseUp={onMouseUp}
          onMouseLeave={onMouseUp}
          onDoubleClick={onDoubleClick}
          onTouchStart={onMouseDown}
          onTouchMove={onMouseMove}
          onTouchEnd={onMouseUp}
        />

        {/* Floating text input */}
        {textInput && (
          <TextInputOverlay
            x={textInput.x} y={textInput.y}
            color={color} fontSize={fontSize}
            initialText={textInput.shapeId ? shapesRef.current.find((s) => s.id === textInput.shapeId)?.text ?? '' : ''}
            onCommit={commitText}
            canvasRef={canvasRef}
          />
        )}

        {/* Text edit dialog */}
        {editingText && (
          <TextEditDialog
            initialText={editingText.text}
            onCommit={commitTextEdit}
            onCancel={() => setEditingText(null)}
          />
        )}
      </div>

      {/* Status bar */}
      <div className="flex items-center gap-3 px-3 py-1
                      bg-brand-panel border-t border-brand-surface flex-shrink-0">
        <span className="flex items-center gap-1.5 text-xs text-brand-muted">
          <span className="w-3 h-3 rounded-full inline-block border border-slate-400"
                style={{ backgroundColor: tool === 'eraser' ? '#fff' : color }} />
          {TOOL_ICONS[tool] ?? tool}
          {selectedIds.length > 0 && (
            <span className="text-brand-accent ml-2">
              · {selectedIds.length} selected · Del to delete
            </span>
          )}
        </span>
        <span className="text-xs text-brand-muted ml-auto opacity-60">
          Ctrl+C/X/V/D · Ctrl+Z/Y · Ctrl+A · Ctrl+G
        </span>
      </div>
    </div>
  )
}

// ─── Toolbar ──────────────────────────────────────────────────────────────────

function WBToolbar({
  tool, setTool, color, setColor, strokeWidth, setStroke,
  fill, setFill, opacity, setOpacity, fontSize, setFontSize,
  undo, redo, clear, deleteSelected, copySelected, cutSelected, paste, duplicate,
  groupSelected, ungroupSelected, bringToFront, sendToBack, selectedCount,
}) {
  const [showFillPicker, setShowFillPicker] = useState(false)
  const [showMore, setShowMore] = useState(false)

  const FILL_PRESETS = [
    { label: 'None',  value: 'none' },
    { label: 'White', value: '#ffffff' },
    { label: 'Yellow',value: '#fef08a' },
    { label: 'Blue',  value: '#bfdbfe' },
    { label: 'Green', value: '#bbf7d0' },
    { label: 'Pink',  value: '#fce7f3' },
  ]

  return (
    <div className="flex flex-col gap-1 px-2 py-1.5 border-b border-brand-surface
                    flex-shrink-0 bg-brand-panel overflow-x-auto">

      {/* Row 1 — freehand + select */}
      <div className="flex items-center gap-1 flex-wrap">
        <span className="text-[10px] text-brand-muted uppercase tracking-wider mr-1 w-10 flex-shrink-0">Draw</span>
        {['select','pen','highlighter','eraser'].map((t) => (
          <TB key={t} active={tool === t} onClick={() => setTool(t)} title={
            t === 'select' ? 'Select / Move / Resize (Shift+click multi-select)' :
            t === 'highlighter' ? 'Highlighter (semi-transparent)' :
            t.charAt(0).toUpperCase() + t.slice(1)
          }>{TOOL_ICONS[t]}</TB>
        ))}
      </div>

      {/* Row 2 — shapes */}
      <div className="flex items-center gap-1 flex-wrap">
        <span className="text-[10px] text-brand-muted uppercase tracking-wider mr-1 w-10 flex-shrink-0">Shape</span>
        {SHAPE_TOOLS.map((t) => (
          <TB key={t} active={tool === t} onClick={() => setTool(t)} title={
            t === 'rounded-rect' ? 'Rounded Rectangle' :
            t.charAt(0).toUpperCase() + t.slice(1)
          }>{TOOL_ICONS[t]}</TB>
        ))}
        <TB active={tool === 'text'} onClick={() => setTool('text')} title="Text (double-click shape to add text inside)">{TOOL_ICONS.text}</TB>
      </div>

      {/* Row 3 — style controls */}
      <div className="flex items-center gap-2 flex-wrap">
        <span className="text-[10px] text-brand-muted uppercase tracking-wider mr-1 w-10 flex-shrink-0">Style</span>

        {/* Stroke width */}
        <div className="flex items-center gap-1">
          {[1,2,4,7,12].map((s) => (
            <button key={s} onClick={() => setStroke(s)} title={`Stroke ${s}px`}
              className={`flex items-center justify-center w-6 h-6 rounded transition-colors
                ${strokeWidth === s ? 'bg-brand-accent' : 'bg-brand-surface hover:bg-brand-accent/40'}`}>
              <span className="rounded-full bg-white inline-block"
                    style={{ width: Math.min(s * 1.5, 14), height: Math.min(s * 1.5, 14) }} />
            </button>
          ))}
        </div>

        <VDiv />

        {/* Opacity */}
        <div className="flex items-center gap-1">
          <span className="text-[10px] text-brand-muted">α</span>
          <input type="range" min="0.1" max="1" step="0.1" value={opacity}
            onChange={(e) => setOpacity(Number(e.target.value))}
            className="w-16 accent-indigo-400 h-1" title="Opacity" />
          <span className="text-[10px] text-brand-muted w-6">{Math.round(opacity * 100)}%</span>
        </div>

        <VDiv />

        {/* Font size (text tool only) */}
        {tool === 'text' && (
          <>
            <div className="flex items-center gap-1">
              <span className="text-[10px] text-brand-muted">Sz</span>
              <select value={fontSize} onChange={(e) => setFontSize(Number(e.target.value))}
                className="bg-brand-surface text-brand-text text-xs rounded px-1 py-0.5 border border-brand-surface">
                {[10,12,14,16,20,24,32,40].map((s) => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
            <VDiv />
          </>
        )}

        {/* Fill */}
        <div className="relative">
          <button onClick={() => setShowFillPicker((v) => !v)} title="Fill color"
            className="flex items-center gap-1 px-2 h-6 rounded bg-brand-surface
                       text-xs text-brand-text hover:bg-brand-accent/40 transition-colors">
            <span className="w-3 h-3 rounded border border-slate-400 inline-block"
                  style={{ backgroundColor: fill === 'none' ? 'transparent' : fill,
                           backgroundImage: fill === 'none' ? 'repeating-linear-gradient(45deg,#aaa 0,#aaa 1px,transparent 0,transparent 50%)' : 'none',
                           backgroundSize: '4px 4px' }} />
            <span>Fill</span>
          </button>
          {showFillPicker && (
            <div className="absolute top-7 left-0 z-50 bg-brand-panel border border-brand-surface
                            rounded-lg shadow-xl p-2 flex gap-1.5 flex-wrap min-w-[140px]">
              {FILL_PRESETS.map((fp) => (
                <button key={fp.value} onClick={() => { setFill(fp.value); setShowFillPicker(false) }}
                  title={fp.label}
                  className={`w-6 h-6 rounded border-2 transition-transform
                    ${fill === fp.value ? 'border-brand-accent scale-110' : 'border-brand-surface hover:scale-105'}`}
                  style={{
                    backgroundColor: fp.value === 'none' ? 'transparent' : fp.value,
                    backgroundImage: fp.value === 'none' ? 'repeating-linear-gradient(45deg,#888 0,#888 1px,transparent 0,transparent 50%)' : 'none',
                    backgroundSize: '4px 4px',
                  }} />
              ))}
            </div>
          )}
        </div>

        <VDiv />

        {/* Color swatches */}
        <div className="flex gap-1 flex-wrap">
          {COLORS.map((c) => (
            <button key={c.value} onClick={() => setColor(c.value)} title={c.label}
              className={`w-5 h-5 rounded-full border-2 transition-transform
                ${color === c.value ? 'border-white scale-125' : 'border-transparent hover:scale-110'}`}
              style={{ backgroundColor: c.value, boxShadow: c.value === '#ffffff' ? 'inset 0 0 0 1px #94a3b8' : 'none' }} />
          ))}
        </div>

        <VDiv />

        {/* Actions */}
        <TB onClick={undo}  title="Undo (Ctrl+Z)">↩</TB>
        <TB onClick={redo}  title="Redo (Ctrl+Y)">↪</TB>
        {selectedCount > 0 && (
          <>
            <TB onClick={deleteSelected} title="Delete (Del)" danger>✕</TB>
            <TB onClick={copySelected}   title="Copy (Ctrl+C)">📋</TB>
            <TB onClick={duplicate}      title="Duplicate (Ctrl+D)">⎘</TB>
          </>
        )}
        {selectedCount > 1 && <TB onClick={groupSelected} title="Group (Ctrl+G)">📦</TB>}
        {selectedCount === 1 && <TB onClick={ungroupSelected} title="Ungroup (Ctrl+Shift+G)">📂</TB>}
        <TB onClick={clear} title="Clear whiteboard" danger>🗑</TB>

        {/* More menu */}
        <div className="relative">
          <TB onClick={() => setShowMore((v) => !v)} title="More actions">⋯</TB>
          {showMore && (
            <div className="absolute top-7 right-0 z-50 bg-brand-panel border border-brand-surface
                            rounded-lg shadow-xl p-1 min-w-[140px]">
              <button onClick={() => { bringToFront(); setShowMore(false) }}
                className="w-full text-left px-3 py-1.5 rounded text-xs text-brand-text
                           hover:bg-brand-surface transition-colors">
                Bring to Front
              </button>
              <button onClick={() => { sendToBack(); setShowMore(false) }}
                className="w-full text-left px-3 py-1.5 rounded text-xs text-brand-text
                           hover:bg-brand-surface transition-colors">
                Send to Back
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

// ─── Text input overlay ───────────────────────────────────────────────────────

function TextInputOverlay({ x, y, color, fontSize, initialText, onCommit, canvasRef }) {
  const [val, setVal] = useState(initialText)
  const inputRef = useRef(null)

  useEffect(() => { inputRef.current?.focus() }, [])

  const canvas = canvasRef.current
  const rect   = canvas?.getBoundingClientRect() ?? { left: 0, top: 0, width: 1, height: 1 }
  const scaleX = rect.width  / (canvas?.width  || 1)
  const scaleY = rect.height / (canvas?.height || 1)
  const domX   = rect.left + x * scaleX
  const domY   = rect.top  + y * scaleY

  return (
    <div style={{ position: 'fixed', left: domX, top: domY, zIndex: 9999 }}>
      <textarea
        ref={inputRef}
        value={val}
        onChange={(e) => setVal(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); onCommit(val) }
          if (e.key === 'Escape') onCommit('')
        }}
        onBlur={() => onCommit(val)}
        placeholder="Type here… (Enter to confirm, Shift+Enter for new line)"
        className="border border-brand-accent rounded px-2 py-1 outline-none shadow-lg resize-none"
        style={{
          color,
          fontSize,
          fontFamily: 'Inter, sans-serif',
          background: 'rgba(255,255,255,0.95)',
          minWidth: 160,
          minHeight: 32,
        }}
        rows={2}
      />
      <p className="text-[10px] text-brand-muted mt-0.5">Enter to confirm · Esc to cancel · Shift+Enter new line</p>
    </div>
  )
}

// ─── Text edit dialog ─────────────────────────────────────────────────────────

function TextEditDialog({ initialText, onCommit, onCancel }) {
  const [val, setVal] = useState(initialText)
  const inputRef = useRef(null)

  useEffect(() => { inputRef.current?.focus() }, [])

  return (
    <div className="absolute inset-0 z-[9999] flex items-center justify-center"
         style={{ background: 'rgba(0,0,0,0.5)' }}
         onClick={onCancel}>
      <div className="bg-brand-panel border border-brand-surface rounded-xl shadow-2xl p-4 w-80"
           onClick={(e) => e.stopPropagation()}>
        <h3 className="text-sm font-semibold text-brand-text mb-2">Edit Text</h3>
        <textarea
          ref={inputRef}
          value={val}
          onChange={(e) => setVal(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); onCommit(val) }
            if (e.key === 'Escape') onCancel()
          }}
          className="w-full bg-brand-dark border border-brand-surface rounded px-3 py-2 text-sm
                     text-brand-text outline-none focus:border-brand-accent resize-none"
          rows={4}
        />
        <div className="flex gap-2 mt-3">
          <button onClick={() => onCommit(val)}
            className="flex-1 px-3 py-1.5 rounded bg-brand-accent text-white text-xs font-semibold
                       hover:bg-indigo-500 transition-colors">
            Save (Ctrl+Enter)
          </button>
          <button onClick={onCancel}
            className="px-3 py-1.5 rounded bg-brand-surface text-brand-text text-xs font-semibold
                       hover:bg-brand-accent/30 transition-colors">
            Cancel (Esc)
          </button>
        </div>
      </div>
    </div>
  )
}

// ─── Tiny helpers ─────────────────────────────────────────────────────────────

function TB({ children, active, onClick, title, danger }) {
  return (
    <button onClick={onClick} title={title}
      className={`min-w-[26px] h-6 px-1.5 flex items-center justify-center rounded text-xs font-medium
        transition-colors
        ${danger
          ? 'bg-brand-surface text-red-400 hover:bg-red-900/40'
          : active
            ? 'bg-brand-accent text-white'
            : 'bg-brand-surface text-brand-text hover:bg-brand-accent/50'}`}>
      {children}
    </button>
  )
}

function VDiv() {
  return <span className="w-px h-4 bg-brand-surface mx-0.5 flex-shrink-0" />
}
