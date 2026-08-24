import React, { useState, useRef, useEffect } from 'react'
import { usePyodide } from '../hooks/usePyodide'
import CodeMirror from '@uiw/react-codemirror'
import { python } from '@codemirror/lang-python'
import { oneDark } from '@codemirror/theme-one-dark'

/**
 * CodePlayground: Independent, reusable Python code execution environment
 * Each executable example gets its own instance with independent state
 */
export default function CodePlayground({ id = 'playground-default', code: initialCode = '' }) {
  const { pyodideReady, pyodideError, runPython } = usePyodide()
  const [code, setCode] = useState(initialCode)
  const [output, setOutput] = useState('')
  const [isRunning, setIsRunning] = useState(false)
  const [error, setError] = useState('')
  const [status, setStatus] = useState('ready')
  const outputRef = useRef(null)

  // DEBUG: Log when component mounts or code changes
  useEffect(() => {
    console.log('🐍 CodePlayground mounted/updated:', { id, codeLength: initialCode.length, pyodideReady })
  }, [id, initialCode, pyodideReady])

  // Sync code when initialCode prop changes
  useEffect(() => {
    setCode(initialCode)
    setOutput('')
    setError('')
    setStatus('ready')
  }, [initialCode])

  // Status display text
  const statusText = {
    ready: '● Python Ready',
    running: '⏳ Running...',
    success: '✓ Run completed',
    error: '❌ Error',
  }

  // Status indicator color
  const statusColor = {
    ready: 'text-green-500',
    running: 'text-yellow-500',
    success: 'text-green-500',
    error: 'text-red-500',
  }

  // Handle Run button click
  const handleRun = async () => {
    if (!pyodideReady || isRunning) return

    setIsRunning(true)
    setStatus('running')
    setError('')
    setOutput('')

    try {
      const result = await runPython(code)
      setOutput(result.text || '')
      setError(result.error || '')
      setStatus(result.error ? 'error' : 'success')

      if (outputRef.current) {
        setTimeout(() => {
          outputRef.current.scrollTop = outputRef.current.scrollHeight
        }, 0)
      }
    } catch (err) {
      setError(err.message)
      setStatus('error')
    } finally {
      setIsRunning(false)
    }
  }

  // Handle Reset button click
  const handleReset = () => {
    setCode(initialCode)
    setOutput('')
    setError('')
    setStatus('ready')
  }

  // Handle Copy button click
  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code)
    } catch (err) {
      console.error('Failed to copy:', err)
    }
  }

  return (
    <div className="space-y-2">
      {/* CODE EDITOR CONTAINER */}
      <div className="border border-brand-surface rounded-lg bg-brand-darker overflow-hidden">
        {/* Header */}
        <div className="bg-brand-surface px-4 py-3 flex items-center justify-between border-b border-brand-surface">
          <div className="flex items-center gap-2">
            <span className="text-sm font-mono text-brand-muted">🐍 Python Playground</span>
          </div>
          <div className="flex items-center gap-2">
            {!pyodideReady && !pyodideError && (
              <span className="text-xs font-medium text-yellow-500 animate-pulse">
                ⏳ Loading Python...
              </span>
            )}
            {pyodideError && (
              <span className="text-xs font-medium text-red-500">
                ❌ Python unavailable
              </span>
            )}
            {pyodideReady && (
              <span className={`text-xs font-medium ${statusColor[status]}`}>
                {statusText[status]}
              </span>
            )}
          </div>
        </div>

        {/* Code Editor */}
        <div className="relative" style={{ minHeight: '180px', maxHeight: '380px' }}>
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
              tabSize: 2,
            }}
            style={{ height: '100%', fontSize: '0.875rem' }}
          />
        </div>
      </div>

      {/* CONTROL PANEL - BETWEEN CODE AND OUTPUT */}
      <div className="flex gap-2 p-2">
        <button
          onClick={handleRun}
          disabled={!pyodideReady || isRunning}
          title={!pyodideReady ? 'Waiting for Python runtime...' : 'Run code'}
          className="px-3 py-1 bg-red-600 text-white text-xs font-bold rounded hover:bg-red-700 active:scale-95 disabled:bg-gray-500 disabled:opacity-60 disabled:cursor-wait transition"
        >
          ▶ RUN
        </button>
        <button
          onClick={handleReset}
          disabled={isRunning}
          className="px-3 py-1 bg-green-600 text-white text-xs font-bold rounded hover:bg-green-700 active:scale-95 disabled:bg-gray-500 disabled:opacity-60 disabled:cursor-not-allowed transition"
        >
          ↻ RESET
        </button>
        <button
          onClick={handleCopy}
          className="px-3 py-1 bg-blue-600 text-white text-xs font-bold rounded hover:bg-blue-700 active:scale-95 transition"
        >
          📋 COPY
        </button>
      </div>

      {/* OUTPUT CONTAINER */}
      <div className="border border-brand-surface rounded-lg bg-brand-darker overflow-hidden">
        <div className="px-4 py-2 bg-brand-surface border-b border-brand-surface text-xs font-mono text-brand-muted">
          OUTPUT
        </div>
        <div
          ref={outputRef}
          className="px-4 py-3 bg-brand-darker font-mono text-sm text-brand-text overflow-y-auto"
          style={{ minHeight: '80px', maxHeight: '150px' }}
        >
          {error ? (
            <div className="text-red-400 whitespace-pre-wrap">{error}</div>
          ) : output ? (
            <div className="text-green-300 whitespace-pre-wrap">{output}</div>
          ) : !pyodideReady ? (
            <div className="text-brand-muted italic">Waiting for Python runtime to load...</div>
          ) : (
            <div className="text-brand-muted italic">Run the code to see the result.</div>
          )}
        </div>
      </div>

      {/* Pyodide Error Alert */}
      {pyodideError && (
        <div className="px-4 py-3 bg-red-950/40 border border-red-500 text-red-300 text-xs rounded">
          <strong>Python Runtime Error:</strong> {pyodideError}
        </div>
      )}
    </div>
  )
}
