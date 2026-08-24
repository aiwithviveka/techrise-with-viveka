import { useState, useEffect, useRef, useCallback } from 'react'

/**
 * usePyodide — loads Pyodide once for the lifetime of the app and exposes
 * a stable `runPython(code)` function that captures stdout/stderr.
 *
 * Returns:
 *   pyodideReady  {boolean}   — true once Pyodide has fully loaded
 *   pyodideError  {string|null} — non-null if loading failed
 *   runPython     {function}  — async (code: string) => { text: string, isError: boolean }
 */
export function usePyodide() {
  const [pyodideReady, setPyodideReady] = useState(false)
  const [pyodideError, setPyodideError] = useState(null)
  const pyodideRef = useRef(null)

  // Load Pyodide once on mount
  useEffect(() => {
    let cancelled = false

    async function load() {
      try {
        // Pyodide is loaded via CDN script tag approach at runtime.
        // We dynamically import the CDN build to avoid bundling the 10 MB wasm.
        if (!window.loadPyodide) {
          await injectPyodideScript()
        }

        const pyodide = await window.loadPyodide({
          indexURL: 'https://cdn.jsdelivr.net/pyodide/v0.26.2/full/',
        })

        if (cancelled) return

        // Redirect Python stdout / stderr to a JS buffer
        pyodide.runPython(`
import sys
import io

class _CaptureIO(io.StringIO):
    pass

sys.stdout = _CaptureIO()
sys.stderr = _CaptureIO()
`)

        pyodideRef.current = pyodide
        setPyodideReady(true)
      } catch (err) {
        if (!cancelled) {
          setPyodideError(err.message ?? 'Failed to load Python runtime.')
        }
      }
    }

    load()
    return () => { cancelled = true }
  }, [])

  /**
   * runPython — executes a string of Python code and returns captured output.
   * @param {string} code
   * @returns {Promise<{ text: string, isError: boolean }>}
   */
  const runPython = useCallback(async (code) => {
    const pyodide = pyodideRef.current
    if (!pyodide) {
      return { text: 'Python runtime is not ready yet.', isError: true }
    }

    try {
      // Reset capture buffers before each run
      pyodide.runPython(`
sys.stdout = _CaptureIO()
sys.stderr = _CaptureIO()
`)

      await pyodide.loadPackagesFromImports(code)
      pyodide.runPython(code)

      const stdout = pyodide.runPython('sys.stdout.getvalue()')
      const stderr = pyodide.runPython('sys.stderr.getvalue()')

      const text = [stdout, stderr].filter(Boolean).join('\n').trim()
      return {
        text: text || '(no output)',
        isError: !!stderr && !stdout,
      }
    } catch (err) {
      return {
        text: err.message ?? 'An unknown error occurred.',
        isError: true,
      }
    }
  }, [])

  return { pyodideReady, pyodideError, runPython }
}

// ── Helpers ──────────────────────────────────────────────────────────────────

/**
 * Injects the Pyodide CDN script tag and waits for it to load.
 * This avoids bundling Pyodide's large assets through Vite.
 */
function injectPyodideScript() {
  return new Promise((resolve, reject) => {
    const script = document.createElement('script')
    script.src = 'https://cdn.jsdelivr.net/pyodide/v0.26.2/full/pyodide.js'
    script.onload  = resolve
    script.onerror = () => reject(new Error('Failed to load Pyodide script from CDN.'))
    document.head.appendChild(script)
  })
}
