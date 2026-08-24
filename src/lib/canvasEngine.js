/**
 * canvasEngine.js
 *
 * Shared canvas drawing utilities used by both Whiteboard and AnnotationLayer.
 *
 * Design:
 *   - "Strokes" (pen / highlighter / eraser) are baked directly into a
 *     persistent background ImageData — they are fast and simple.
 *
 *   - "Shapes" (rect, circle, arrow, text, …) are stored as plain JS objects
 *     in a shapes array.  The canvas is re-rendered from scratch on every
 *     pointer-move while a shape is being previewed, and after every commit.
 *
 *   - The caller owns the shapes array and history stacks.
 *     This module provides pure functions only — no React, no state.
 *
 * NEW FEATURES:
 *   - Multi-selection (selectedIds array instead of single selectedId)
 *   - Text-in-shape (shape.text property for labeled shapes)
 *   - Grouping (group type wraps child shapes)
 *   - Clipboard (copy/cut/paste/duplicate helpers)
 *   - Z-order (bring to front / send to back)
 */

// ─── Shape types ──────────────────────────────────────────────────────────────
export const SHAPE_TYPES = [
  'pen', 'highlighter', 'eraser',
  'line', 'arrow',
  'rect', 'rounded-rect', 'square',
  'ellipse', 'circle',
  'triangle', 'diamond',
  'text',
  'group',  // NEW: group of shapes
]

// ─── Render the full scene onto a canvas ─────────────────────────────────────
/**
 * renderScene(canvas, bgImageData, shapes, previewShape, selectedIds)
 *
 * bgImageData  — ImageData containing all baked pen/highlighter strokes
 * shapes       — array of committed shape objects
 * previewShape — shape being drawn right now (not yet committed), or null
 * selectedIds  — array of IDs of selected shapes (supports multi-selection)
 */
export function renderScene(canvas, bgImageData, shapes, previewShape, selectedIds = []) {
  const ctx = canvas.getContext('2d')
  ctx.clearRect(0, 0, canvas.width, canvas.height)

  // 1. Background strokes
  if (bgImageData) {
    ctx.putImageData(bgImageData, 0, 0)
  }

  // 2. Committed shapes
  for (const shape of shapes) {
    const isSelected = selectedIds.includes(shape.id)
    drawShape(ctx, shape, isSelected)
  }

  // 3. Live preview shape
  if (previewShape) {
    drawShape(ctx, previewShape, false)
  }

  // 4. Combined selection boundary if multiple shapes selected
  if (selectedIds.length > 1) {
    drawMultiSelectionBoundary(ctx, shapes, selectedIds)
  }
}

// ─── Draw a single shape ──────────────────────────────────────────────────────
export function drawShape(ctx, shape, selected) {
  if (!shape) return
  ctx.save()
  ctx.globalAlpha = shape.opacity ?? 1

  switch (shape.type) {
    case 'line':       drawLine(ctx, shape);          break
    case 'arrow':      drawArrow(ctx, shape);         break
    case 'rect':       drawRect(ctx, shape, 0);       break
    case 'rounded-rect': drawRect(ctx, shape, 10);   break
    case 'square':     drawRect(ctx, shape, 0);       break
    case 'ellipse':    drawEllipse(ctx, shape);       break
    case 'circle':     drawEllipse(ctx, shape);       break
    case 'triangle':   drawTriangle(ctx, shape);      break
    case 'diamond':    drawDiamond(ctx, shape);       break
    case 'text':       drawText(ctx, shape);          break
    case 'group':      drawGroup(ctx, shape);         break
    default: break
  }

  // Draw text-in-shape if present (after the shape but before selection handles)
  if (shape.text && shape.type !== 'text') {
    drawTextInShape(ctx, shape)
  }

  // Selection handles (not for text standalone or groups)
  if (selected && shape.type !== 'text' && shape.type !== 'group') {
    drawSelectionHandles(ctx, shape)
  }

  ctx.restore()
}

// ── Primitives ────────────────────────────────────────────────────────────────

function applyStroke(ctx, shape) {
  ctx.strokeStyle = shape.color ?? '#111827'
  ctx.lineWidth   = shape.strokeWidth ?? 2
  ctx.lineCap     = 'round'
  ctx.lineJoin    = 'round'
  ctx.globalCompositeOperation = 'source-over'
}

function applyFill(ctx, shape) {
  if (shape.fill && shape.fill !== 'none') {
    ctx.fillStyle = shape.fill
  }
}

function drawLine(ctx, shape) {
  applyStroke(ctx, shape)
  ctx.beginPath()
  ctx.moveTo(shape.x1, shape.y1)
  ctx.lineTo(shape.x2, shape.y2)
  ctx.stroke()
}

function drawArrow(ctx, shape) {
  applyStroke(ctx, shape)
  const { x1, y1, x2, y2 } = shape
  const sw = shape.strokeWidth ?? 2

  ctx.beginPath()
  ctx.moveTo(x1, y1)
  ctx.lineTo(x2, y2)
  ctx.stroke()

  // Arrowhead
  const angle    = Math.atan2(y2 - y1, x2 - x1)
  const headLen  = Math.max(12, sw * 4)
  const spread   = Math.PI / 7

  ctx.beginPath()
  ctx.moveTo(x2, y2)
  ctx.lineTo(
    x2 - headLen * Math.cos(angle - spread),
    y2 - headLen * Math.sin(angle - spread),
  )
  ctx.lineTo(
    x2 - headLen * Math.cos(angle + spread),
    y2 - headLen * Math.sin(angle + spread),
  )
  ctx.closePath()
  ctx.fillStyle = shape.color ?? '#111827'
  ctx.fill()
}

function drawRect(ctx, shape, radius) {
  const { x, y, w, h } = normRect(shape)
  applyStroke(ctx, shape)
  applyFill(ctx, shape)

  ctx.beginPath()
  if (radius > 0) {
    roundedRect(ctx, x, y, w, h, radius)
  } else {
    ctx.rect(x, y, w, h)
  }

  if (shape.fill && shape.fill !== 'none') ctx.fill()
  ctx.stroke()
}

function drawEllipse(ctx, shape) {
  const { x, y, w, h } = normRect(shape)
  applyStroke(ctx, shape)
  applyFill(ctx, shape)

  ctx.beginPath()
  ctx.ellipse(x + w / 2, y + h / 2, Math.abs(w / 2), Math.abs(h / 2), 0, 0, Math.PI * 2)

  if (shape.fill && shape.fill !== 'none') ctx.fill()
  ctx.stroke()
}

function drawTriangle(ctx, shape) {
  const { x, y, w, h } = normRect(shape)
  applyStroke(ctx, shape)
  applyFill(ctx, shape)

  ctx.beginPath()
  ctx.moveTo(x + w / 2, y)        // apex
  ctx.lineTo(x + w,     y + h)    // bottom-right
  ctx.lineTo(x,         y + h)    // bottom-left
  ctx.closePath()

  if (shape.fill && shape.fill !== 'none') ctx.fill()
  ctx.stroke()
}

function drawDiamond(ctx, shape) {
  const { x, y, w, h } = normRect(shape)
  applyStroke(ctx, shape)
  applyFill(ctx, shape)

  ctx.beginPath()
  ctx.moveTo(x + w / 2, y)         // top
  ctx.lineTo(x + w,     y + h / 2) // right
  ctx.lineTo(x + w / 2, y + h)     // bottom
  ctx.lineTo(x,         y + h / 2) // left
  ctx.closePath()

  if (shape.fill && shape.fill !== 'none') ctx.fill()
  ctx.stroke()
}

function drawText(ctx, shape) {
  ctx.font      = `${shape.bold ? 'bold ' : ''}${shape.fontSize ?? 16}px Inter, sans-serif`
  ctx.fillStyle = shape.color ?? '#111827'
  ctx.globalCompositeOperation = 'source-over'

  const lines = (shape.text ?? '').split('\n')
  const lineH = (shape.fontSize ?? 16) * 1.35
  lines.forEach((line, i) => {
    ctx.fillText(line, shape.x, shape.y + i * lineH)
  })

  // Selection outline for text
  if (shape._selected) {
    const maxW = Math.max(...lines.map((l) => ctx.measureText(l).width))
    ctx.strokeStyle = '#6366f1'
    ctx.lineWidth   = 1
    ctx.setLineDash([4, 3])
    ctx.strokeRect(shape.x - 4, shape.y - (shape.fontSize ?? 16) - 2, maxW + 8, lines.length * lineH + 4)
    ctx.setLineDash([])
  }
}

// ── Selection handles ─────────────────────────────────────────────────────────
function drawSelectionHandles(ctx, shape) {
  const bb = getBoundingBox(shape)
  if (!bb) return

  ctx.save()
  ctx.globalAlpha = 1
  ctx.strokeStyle = '#6366f1'
  ctx.lineWidth   = 1.5
  ctx.setLineDash([4, 3])
  ctx.strokeRect(bb.x - 4, bb.y - 4, bb.w + 8, bb.h + 8)
  ctx.setLineDash([])

  // Corner handles
  const handles = [
    [bb.x - 4,          bb.y - 4],
    [bb.x + bb.w / 2,   bb.y - 4],
    [bb.x + bb.w + 4,   bb.y - 4],
    [bb.x + bb.w + 4,   bb.y + bb.h / 2],
    [bb.x + bb.w + 4,   bb.y + bb.h + 4],
    [bb.x + bb.w / 2,   bb.y + bb.h + 4],
    [bb.x - 4,          bb.y + bb.h + 4],
    [bb.x - 4,          bb.y + bb.h / 2],
  ]
  ctx.fillStyle = '#ffffff'
  for (const [hx, hy] of handles) {
    ctx.beginPath()
    ctx.arc(hx, hy, 4, 0, Math.PI * 2)
    ctx.fill()
    ctx.stroke()
  }
  ctx.restore()
}

// ─── Hit testing ──────────────────────────────────────────────────────────────
/**
 * Returns the topmost shape at (px, py), or null.
 * Shapes array is tested in reverse (topmost drawn = last in array).
 */
export function hitTest(shapes, px, py) {
  for (let i = shapes.length - 1; i >= 0; i--) {
    if (shapeContains(shapes[i], px, py)) return shapes[i]
  }
  return null
}

function shapeContains(shape, px, py) {
  const PAD = 8
  const bb  = getBoundingBox(shape)
  if (!bb) return false
  return (
    px >= bb.x - PAD && px <= bb.x + bb.w + PAD &&
    py >= bb.y - PAD && py <= bb.y + bb.h + PAD
  )
}

// ─── Bounding box ─────────────────────────────────────────────────────────────
export function getBoundingBox(shape) {
  switch (shape.type) {
    case 'line':
    case 'arrow': {
      const x = Math.min(shape.x1, shape.x2)
      const y = Math.min(shape.y1, shape.y2)
      return { x, y, w: Math.abs(shape.x2 - shape.x1), h: Math.abs(shape.y2 - shape.y1) }
    }
    case 'rect':
    case 'rounded-rect':
    case 'square':
    case 'ellipse':
    case 'circle':
    case 'triangle':
    case 'diamond': {
      const r = normRect(shape)
      return { x: r.x, y: r.y, w: r.w, h: r.h }
    }
    case 'text': {
      const est = (shape.text?.length ?? 1) * (shape.fontSize ?? 16) * 0.6
      const lh  = (shape.fontSize ?? 16) * 1.35
      const lines = (shape.text ?? '').split('\n').length
      return { x: shape.x, y: shape.y - (shape.fontSize ?? 16), w: est, h: lines * lh }
    }
    default:
      return null
  }
}

// ─── Resize handles ───────────────────────────────────────────────────────────
const HANDLE_RADIUS = 6

export function getResizeHandle(shape, px, py) {
  const bb = getBoundingBox(shape)
  if (!bb) return null

  const handles = {
    'nw': [bb.x - 4,         bb.y - 4],
    'n':  [bb.x + bb.w / 2,  bb.y - 4],
    'ne': [bb.x + bb.w + 4,  bb.y - 4],
    'e':  [bb.x + bb.w + 4,  bb.y + bb.h / 2],
    'se': [bb.x + bb.w + 4,  bb.y + bb.h + 4],
    's':  [bb.x + bb.w / 2,  bb.y + bb.h + 4],
    'sw': [bb.x - 4,         bb.y + bb.h + 4],
    'w':  [bb.x - 4,         bb.y + bb.h / 2],
  }

  for (const [dir, [hx, hy]] of Object.entries(handles)) {
    const dx = px - hx, dy = py - hy
    if (Math.sqrt(dx * dx + dy * dy) <= HANDLE_RADIUS + 2) return dir
  }
  return null
}

// ─── Shape mutation helpers ───────────────────────────────────────────────────
export function moveShape(shape, dx, dy) {
  const s = { ...shape }
  switch (s.type) {
    case 'line':
    case 'arrow':
      s.x1 += dx; s.y1 += dy; s.x2 += dx; s.y2 += dy
      break
    case 'text':
      s.x += dx; s.y += dy
      break
    default:
      s.x += dx; s.y += dy
      break
  }
  return s
}

export function resizeShape(shape, handle, dx, dy) {
  const s = { ...shape }
  switch (s.type) {
    case 'line':
    case 'arrow':
      if (handle === 'nw' || handle === 'w' || handle === 'sw') { s.x1 += dx; s.y1 += dy }
      else { s.x2 += dx; s.y2 += dy }
      break
    default: {
      // normalise to x,y,w,h then apply handle
      let { x, y, w, h } = normRect(s)
      if (handle.includes('n')) { y += dy; h -= dy }
      if (handle.includes('s')) { h += dy }
      if (handle.includes('w')) { x += dx; w -= dx }
      if (handle.includes('e')) { w += dx }
      s.x = x; s.y = y
      s.w = Math.max(10, w); s.h = Math.max(10, h)
      break
    }
  }
  return s
}

// ─── Utilities ────────────────────────────────────────────────────────────────

/** Normalise a shape's x/y/w/h so w and h are always positive */
function normRect(shape) {
  let { x, y, w, h } = shape
  if (w < 0) { x += w; w = -w }
  if (h < 0) { y += h; h = -h }
  return { x, y, w, h }
}

function roundedRect(ctx, x, y, w, h, r) {
  r = Math.min(r, w / 2, h / 2)
  ctx.moveTo(x + r, y)
  ctx.arcTo(x + w, y,     x + w, y + h, r)
  ctx.arcTo(x + w, y + h, x,     y + h, r)
  ctx.arcTo(x,     y + h, x,     y,     r)
  ctx.arcTo(x,     y,     x + w, y,     r)
  ctx.closePath()
}

/** Generate a unique id for each shape */
export function uid() {
  return Math.random().toString(36).slice(2, 10)
}

/** Build a fresh shape object from the current tool settings */
export function makeShape(type, x1, y1, x2, y2, opts = {}) {
  const base = {
    id:          uid(),
    type,
    color:       opts.color       ?? '#111827',
    strokeWidth: opts.strokeWidth ?? 2,
    fill:        opts.fill        ?? 'none',
    opacity:     opts.opacity     ?? 1,
  }

  switch (type) {
    case 'line':
    case 'arrow':
      return { ...base, x1, y1, x2, y2 }

    case 'square':
    case 'circle': {
      // constrain to equal dimensions
      const side = Math.min(Math.abs(x2 - x1), Math.abs(y2 - y1))
      return { ...base, x: x1, y: y1, w: (x2 < x1 ? -side : side), h: (y2 < y1 ? -side : side) }
    }

    case 'text':
      return { ...base, x: x1, y: y1, text: opts.text ?? '', fontSize: opts.fontSize ?? 16, bold: opts.bold ?? false }

    default:
      return { ...base, x: x1, y: y1, w: x2 - x1, h: y2 - y1 }
  }
}

/** Update a shape's end point during drag preview */
export function updateShapeEnd(shape, x2, y2) {
  const s = { ...shape }
  switch (s.type) {
    case 'line':
    case 'arrow':
      s.x2 = x2; s.y2 = y2
      break
    case 'square':
    case 'circle': {
      const side = Math.min(Math.abs(x2 - s.x), Math.abs(y2 - s.y))
      s.w = (x2 < s.x ? -side : side)
      s.h = (y2 < s.y ? -side : side)
      break
    }
    default:
      s.w = x2 - s.x
      s.h = y2 - s.y
      break
  }
  return s
}


// ─── Group support ────────────────────────────────────────────────────────────

function drawGroup(ctx, group) {
  if (!group.children) return
  for (const child of group.children) {
    drawShape(ctx, child, false)
  }
}

export function makeGroup(shapes, ids) {
  const children = shapes.filter((s) => ids.includes(s.id))
  if (children.length === 0) return null
  return {
    id: uid(),
    type: 'group',
    children,
    opacity: 1,
  }
}

export function ungroupShape(group) {
  return group.type === 'group' && group.children ? group.children : [group]
}

// ─── Text-in-shape support ────────────────────────────────────────────────────

function drawTextInShape(ctx, shape) {
  if (!shape.text) return
  const bb = getBoundingBox(shape)
  if (!bb) return

  ctx.save()
  ctx.globalAlpha = 1
  ctx.font = `${shape.bold ? 'bold ' : ''}${shape.fontSize ?? 16}px Inter, sans-serif`
  ctx.fillStyle = shape.textColor ?? shape.color ?? '#111827'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'

  const lines = shape.text.split('\n')
  const lineH = (shape.fontSize ?? 16) * 1.3
  const totalH = lines.length * lineH
  const startY = bb.y + bb.h / 2 - totalH / 2 + lineH / 2

  lines.forEach((line, i) => {
    ctx.fillText(line, bb.x + bb.w / 2, startY + i * lineH)
  })
  ctx.restore()
}

// ─── Multi-selection boundary ─────────────────────────────────────────────────

function drawMultiSelectionBoundary(ctx, shapes, selectedIds) {
  const selected = shapes.filter((s) => selectedIds.includes(s.id))
  if (selected.length === 0) return

  const boxes = selected.map(getBoundingBox).filter(Boolean)
  if (boxes.length === 0) return

  const minX = Math.min(...boxes.map((b) => b.x))
  const minY = Math.min(...boxes.map((b) => b.y))
  const maxX = Math.max(...boxes.map((b) => b.x + b.w))
  const maxY = Math.max(...boxes.map((b) => b.y + b.h))

  ctx.save()
  ctx.globalAlpha = 1
  ctx.strokeStyle = '#6366f1'
  ctx.lineWidth = 2
  ctx.setLineDash([6, 4])
  ctx.strokeRect(minX - 6, minY - 6, maxX - minX + 12, maxY - minY + 12)
  ctx.setLineDash([])
  ctx.restore()
}

// ─── Clipboard helpers ────────────────────────────────────────────────────────

export function copyShapes(shapes, ids) {
  return shapes.filter((s) => ids.includes(s.id)).map((s) => deepClone(s))
}

export function pasteShapes(clipboard, offsetX = 20, offsetY = 20) {
  return clipboard.map((s) => {
    const cloned = deepClone(s)
    cloned.id = uid()
    // Offset pasted shapes
    if (cloned.x !== undefined) { cloned.x += offsetX; cloned.y += offsetY }
    if (cloned.x1 !== undefined) { cloned.x1 += offsetX; cloned.y1 += offsetY; cloned.x2 += offsetX; cloned.y2 += offsetY }
    return cloned
  })
}

export function duplicateShapes(shapes, ids) {
  const toCopy = shapes.filter((s) => ids.includes(s.id))
  return pasteShapes(toCopy, 20, 20)
}

function deepClone(obj) {
  return JSON.parse(JSON.stringify(obj))
}

// ─── Z-order helpers ──────────────────────────────────────────────────────────

export function bringToFront(shapes, ids) {
  const selected = shapes.filter((s) => ids.includes(s.id))
  const rest     = shapes.filter((s) => !ids.includes(s.id))
  return [...rest, ...selected]
}

export function sendToBack(shapes, ids) {
  const selected = shapes.filter((s) => ids.includes(s.id))
  const rest     = shapes.filter((s) => !ids.includes(s.id))
  return [...selected, ...rest]
}

// ─── Multi-hit test ───────────────────────────────────────────────────────────

export function hitTestAll(shapes, px, py) {
  const hits = []
  for (let i = shapes.length - 1; i >= 0; i--) {
    if (shapeContains(shapes[i], px, py)) hits.push(shapes[i])
  }
  return hits
}

// ─── Selection helpers ────────────────────────────────────────────────────────

export function toggleSelection(selectedIds, id) {
  return selectedIds.includes(id)
    ? selectedIds.filter((sid) => sid !== id)
    : [...selectedIds, id]
}

export function selectAll(shapes) {
  return shapes.map((s) => s.id)
}
