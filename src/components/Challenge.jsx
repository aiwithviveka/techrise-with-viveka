import React, { useState, useEffect } from 'react'
import CodeMirror from '@uiw/react-codemirror'
import { python } from '@codemirror/lang-python'
import { oneDark } from '@codemirror/theme-one-dark'
import { usePyodide } from '../hooks/usePyodide.js'

/**
 * Challenge — interactive coding challenge for the active episode.
 *
 * Students write code to satisfy the challenge instructions.
 * On Run, the code executes via Pyodide and the episode's `validate`
 * function checks the output.
 *
 * Props:
 *   episode   {object}   — active episode (provides challenge config)
 *   onOutput  {function} — called with { text, isError } for OutputPanel
 */
export default function Challenge({ episode, onOutput }) {
  const challenge = episode?.challenge
  const [code, setCode] = useState(challenge?.starterCode ?? '')
  const [running, setRunning] = useState(false)
  const [result, setResult] = useState(null)   // null | 'pass' | 'fail'
  const [showHint, setShowHint] = useState(false)
  const { pyodideReady, runPython } = usePyodide()

  // Reset when episode changes
  useEffect(() => {
    setCode(challenge?.starterCode ?? '')
    setResult(null)
    setShowHint(false)
  }, [episode?.id])

  async function handleRun() {
    if (!pyodideReady || running || !challenge) return
    setRunning(true)
    setResult(null)
    onOutput({ text: '⏳ Running challenge…', isError: false })

    const execResult = await runPython(code)
    onOutput(execResult)

    if (!execResult.isError) {
      const passed = challenge.validate(execResult.text)
      setResult(passed ? 'pass' : 'fail')
    } else {
      setResult('fail')
    }

    setRunning(false)
  }

  function handleReset() {
    setCode(challenge?.starterCode ?? '')
    setResult(null)
    setShowHint(false)
    onOutput(null)
  }

  if (!challenge) {
    return (
      <div className="flex items-center justify-center h-full text-brand-muted text-sm">
        No challenge for this episode yet.
      </div>
    )
  }

  return (
    <div className="flex flex-col h-full overflow-hidden">

      {/* ── Instructions ───────────────────────────────── */}
      <div className="flex-shrink-0 px-4 py-3 bg-brand-panel border-b border-brand-surface">
        <div className="flex items-start justify-between gap-3">
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-brand-muted block mb-1">
              ⚡ Challenge
            </span>
            <p className="text-sm text-brand-text whitespace-pre-line leading-relaxed">
              {challenge.instructions}
            </p>
          </div>

          {/* Result badge */}
          {result && (
            <span className={`flex-shrink-0 mt-1 px-3 py-1 rounded-full text-xs font-bold
              ${result === 'pass'
                ? 'bg-green-900/50 text-green-300 border border-green-700'
                : 'bg-red-900/50 text-red-300 border border-red-700'}`}>
              {result === 'pass' ? '✓ Passed!' : '✗ Not quite'}
            </span>
          )}
        </div>
      </div>

      {/* ── Challenge editor ───────────────────────────── */}
      <div className="flex-1 overflow-auto">
        <CodeMirror
          value={code}
          onChange={setCode}
          theme={oneDark}
          extensions={[python()]}
          basicSetup={{
            lineNumbers: true,
            highlightActiveLine: true,
            indentOnInput: true,
            bracketMatching: true,
            autocompletion: true,
            tabSize: 4,
          }}
          style={{ height: '100%', fontSize: '0.875rem' }}
        />
      </div>

      {/* ── Toolbar ────────────────────────────────────── */}
      <div className="flex items-center justify-between px-3 py-2
                      bg-brand-panel border-t border-brand-surface flex-shrink-0">
        <div className="flex items-center gap-2">
          <button onClick={handleReset} className="btn-ghost text-xs">
            ↺ Reset
          </button>
          {challenge.hint && (
            <button
              onClick={() => setShowHint((h) => !h)}
              className="btn-ghost text-xs text-brand-warn"
            >
              {showHint ? '🙈 Hide hint' : '💡 Hint'}
            </button>
          )}
        </div>

        <button
          onClick={handleRun}
          disabled={!pyodideReady || running}
          className="btn-primary text-xs"
        >
          {running ? '⏳ Running…' : '▶ Run Challenge'}
        </button>
      </div>

      {/* ── Hint ───────────────────────────────────────── */}
      {showHint && challenge.hint && (
        <div className="px-4 py-2 bg-amber-950/30 border-t border-amber-700/40 flex-shrink-0">
          <p className="text-xs text-amber-300 leading-relaxed">
            💡 <strong>Hint:</strong> {challenge.hint}
          </p>
        </div>
      )}
    </div>
  )
}
