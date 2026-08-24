# Troubleshooting: Build Execution Issues

## Quick Diagnostics

### 1. Check Dev Server Status
```bash
# Dev server should be running on http://localhost:5174/
# Look for: "VITE v5.4.21 ready in XXX ms"
npm run dev
```

### 2. Check Console for Errors
- Open your browser (Chrome, Firefox, Edge)
- Press `F12` to open Developer Tools
- Go to the "Console" tab
- Look for red error messages
- Report any messages starting with:
  - "Uncaught Error"
  - "TypeError"
  - "Failed to load"
  - "CORS"
  - "Network error"

### 3. Check Network Tab for Failed Requests
- In DevTools, go to the "Network" tab
- Refresh the page
- Look for any requests with ❌ red X or status codes 404/500
- Pay special attention to:
  - `/assets/index-*.js`
  - `/assets/index-*.css`
  - `https://cdn.jsdelivr.net/pyodide/` (Pyodide CDN)

### 4. Check if Python Runtime Loads
- In the console, paste:
  ```javascript
  window.loadPyodide ? console.log("✓ Pyodide loaded") : console.log("✗ Pyodide NOT loaded")
  ```
- Press Enter
- Report what you see

## Common Issues & Solutions

### Issue: Page is Blank
**Possible Causes:**
1. Vite dev server not running
2. CSS not loading (check Network tab for index-*.css)
3. JavaScript error preventing app from rendering

**Solutions:**
```bash
# 1. Ensure dev server is running
npm run dev

# 2. Clear browser cache
# Chrome/Edge: Ctrl+Shift+Delete → Clear browsing data
# Firefox: Ctrl+Shift+Delete → Clear Everything

# 3. Restart dev server
Ctrl+C (stop current)
npm run dev
```

### Issue: Code Editor Doesn't Appear
**Possible Causes:**
1. CodeMirror library not loading
2. CSS classes not applied
3. React component failed to mount

**Solutions:**
- Check DevTools Console for errors
- Verify Network tab shows `index-*.css` loaded (not 404)
- Try a different episode (E1, E2, E3)

### Issue: "Run" Button Does Nothing
**Possible Causes:**
1. Pyodide not loading from CDN
2. Python runtime initialization failed
3. Button disabled (status shows "Loading Python…")

**Solutions:**
```javascript
// In console, check Pyodide status:
console.log(window.loadPyodide ? "Pyodide script present" : "Pyodide NOT found")

// If Pyodide script is present but not loading:
// - Check if https://cdn.jsdelivr.net/pyodide/v0.26.2/full/pyodide.js loads
// - This requires internet connection
// - Check for CORS errors in console
```

### Issue: "Python ready" Shows but Code Doesn't Run
**Possible Causes:**
1. Pyodide initialization incomplete
2. Code has syntax error (Python error not shown properly)
3. Output panel not displaying

**Solutions:**
- Try simple code first: `print("hello")`
- Check the OUTPUT panel for error messages
- Look in console for JavaScript errors

### Issue: Build Doesn't Update When I Refresh
**Possible Causes:**
1. Browser cache not cleared
2. dev server not watching files

**Solutions:**
```bash
# Hard refresh:
Ctrl+Shift+R (Windows/Linux/Mac with Cmd)

# Or clear cache:
DevTools → Network tab → "Disable cache" checkbox

# Verify dev server is watching:
# Look for: "hmr" or "ws" messages when you save files
```

## Step-by-Step Verification

### For Dev Environment (http://localhost:5174/)
1. [ ] Open http://localhost:5174/
2. [ ] DevTools Console shows NO red errors
3. [ ] Page displays "Episode 1: Python Basics..."
4. [ ] You see a concept title (e.g., "What Is a Variable?")
5. [ ] You see code input area with syntax highlighting
6. [ ] "▶ Run" button is clickable (not grayed out)
7. [ ] Status shows "● Python Ready" (green indicator)
8. [ ] Click Run on simple code: `print("test")`
9. [ ] OUTPUT shows: `test`

### For Production Build (npm run build + serving dist/)
1. [ ] Run: `npm run build`
2. [ ] Check: Build exits with code 0 (no errors)
3. [ ] Check: dist/ folder has index.html + assets/
4. [ ] Serve: `npx serve dist` (or your hosting provider)
5. [ ] Repeat verification steps 1-9 above

## Still Having Issues?

Provide these details:

```
Environment:
- Browser: [Chrome/Firefox/Edge/Safari]
- OS: [Windows/Mac/Linux]
- Dev/Production: [dev on localhost:5174 / production URL]

Symptoms:
- [Describe exactly what you see]
- [What do you expect to see]
- [Screenshot if possible]

Console Errors (from F12 → Console):
[Paste any red error messages]

Network Failures (from F12 → Network, filter for ❌):
[List any failed requests with status codes]

Steps Taken:
1. [What have you tried]
2. [Did it help]
3. [Current state]
```

## Quick Health Check Script

Paste this in the console (F12 → Console):

```javascript
console.log("=== HEALTH CHECK ===");
console.log("1. Pyodide:", window.loadPyodide ? "✓" : "✗");
console.log("2. React:", window.React ? "✓ (might not be visible)" : "✗");
console.log("3. DOM root:", document.getElementById('root') ? "✓" : "✗");
console.log("4. DOM root content:", document.getElementById('root').innerHTML.length > 0 ? "✓" : "✗");
console.log("5. Stylesheets loaded:", document.styleSheets.length > 0 ? "✓" : "✗");
console.log("=== END HEALTH CHECK ===");
```

Expected output:
```
=== HEALTH CHECK ===
1. Pyodide: ✓ (if loaded)
2. React: ✓ (might not be visible)
3. DOM root: ✓
4. DOM root content: ✓
5. Stylesheets loaded: ✓
=== END HEALTH CHECK ===
```

If any shows ✗, that's the problem area.
