# Complete Playground Testing Guide

## Quick Status Check
✓ Build: `npm run build` - Success (67 modules)  
✓ Dev Server: `npm run dev` - Running on http://localhost:5174  
✓ Verification: `node verify-playgrounds.mjs` - All 52 playgrounds ✓

## Episode-by-Episode Testing

### Episode 1: Python Basics for Your First AI Agent (9 playgrounds)
| Block | Title | Status | Run Test |
|-------|-------|--------|----------|
| 1 | What Is a Variable? | ✓ | `print("Agent")` |
| 2 | Variables Are Labels, Not Boxes | ✓ | Check output |
| 3 | Data Type: Strings (Text) | ✓ | Print string |
| 4 | Data Type: Numbers | ✓ | Math operation |
| 5 | Data Type: Booleans | ✓ | Print boolean |
| 6 | Everything Is an Object | ✓ | type() function |
| 7 | Mutable vs Immutable | ✓ | List modification |
| 8 | Object Identity: == vs is | ✓ | Comparison |
| 9 | Agent Configuration | ✓ | Config variables |

### Episode 2: Working with Text (4 playgrounds)
| Block | Title | Status | Run Test |
|-------|-------|--------|----------|
| 1 | Combining Strings | ✓ | String concat |
| 2 | String Methods: Cleaning Text | ✓ | strip/upper |
| 3 | String Length and Checks | ✓ | len() and in |
| 4 | Building Agent Messages | ✓ | f-string |

### Episode 3: Teaching an Agent to Make Decisions (5 playgrounds)
| Block | Title | Status | Run Test |
|-------|-------|--------|----------|
| 1 | The if Statement | ✓ | if condition |
| 2 | if/else: Two Paths | ✓ | else branch |
| 3 | if/elif/else: Multiple Paths | ✓ | elif branch |
| 4 | Comparisons and Boolean Logic | ✓ | Operators |
| 5 | Routing User Requests | ✓ | Decision tree |

### Episode 4: Building Reusable Agent Actions (7 playgrounds)
| Block | Title | Status | Run Test |
|-------|-------|--------|----------|
| 1 | What Is a Function? | ✓ | def/call |
| 2 | Functions with Parameters | ✓ | args |
| 3 | Functions with Return Values | ✓ | return |
| 4 | Building Agent Tools | ✓ | Tool function |
| 5 | Functions Are First-Class Objects | ✓ | Assign function |
| 6 | Functions in Data Structures | ✓ | List of functions |
| 7 | Variable Scope: LEGB Rule | ✓ | Scope test |

### Episode 5: Designing Tool Inputs and Outputs (10 playgrounds)
| Block | Title | Status | Run Test |
|-------|-------|--------|----------|
| 1 | Default Parameters | ✓ | Optional args |
| 2 | Multiple Inputs, Structured Output | ✓ | Tuple return |
| 3 | Validation Inside Tools | ✓ | Error handling |
| 4 | Tool Interface Contract | ✓ | Function contract |
| 5 | Positional and Keyword Arguments | ✓ | Arg types |
| 6 | Collecting Variable Args (*args) | ✓ | Variadic function |
| 7 | Collecting Keyword Args (**kwargs) | ✓ | Kwargs dict |
| 8 | Packing and Unpacking | ✓ | * and ** operators |
| 9 | Flexible Function Signatures | ✓ | Mixed signatures |
| 10 | Mutable Default Arguments | ✓ | Gotcha demo |

### Episode 6: Making Agents Repeat and Retry (4 playgrounds)
| Block | Title | Status | Run Test |
|-------|-------|--------|----------|
| 1 | For Loops | ✓ | for/range |
| 2 | While Loops | ✓ | while condition |
| 3 | Retry Logic with Backoff | ✓ | Exponential backoff |
| 4 | Processing Batches | ✓ | Batch loop |

### Episode 7: Giving Agents Memory Through Files (4 playgrounds)
| Block | Title | Status | Run Test |
|-------|-------|--------|----------|
| 1 | Writing to Files | ✓ | write() |
| 2 | Reading from Files | ✓ | read() |
| 3 | Agent Conversation History | ✓ | Append to file |
| 4 | State Persistence | ✓ | Save/restore |

### Episode 8: Making Agents Handle Failure Gracefully (4 playgrounds)
| Block | Title | Status | Run Test |
|-------|-------|--------|----------|
| 1 | Try/Except: Catching Errors | ✓ | Exception handling |
| 2 | Multiple Exception Types | ✓ | Multiple except |
| 3 | Else and Finally | ✓ | else/finally |
| 4 | Building Resilient Agents | ✓ | Full pattern |

### Episode 9: Connecting Python to the Agentic AI Toolkit (5 playgrounds)
| Block | Title | Status | Run Test |
|-------|-------|--------|----------|
| 1 | What Are Modules? | ✓ | import/from |
| 2 | Common Python Modules | ✓ | random/math |
| 3 | Working with Dates and Times | ✓ | datetime |
| 4 | JSON: The Agent Data Format | ✓ | json loads/dumps |
| 5 | Building Agents with Libraries | ✓ | Library usage |

## Testing Instructions

### Before Testing
1. **Start dev server:**
   ```bash
   npm run dev
   ```
   (Should show http://localhost:5174)

2. **Verify build:**
   ```bash
   npm run build
   ```
   (Should exit with code 0)

### During Testing
1. **Open app** in browser: http://localhost:5174
2. **For each episode:**
   - Click episode number to open
   - Wait for page to load
   - Verify each playground renders with:
     - [ ] Code editor visible
     - [ ] Run button visible (initially grayed with "Loading Python...")
     - [ ] After 2-3 seconds: Run button becomes blue
     - [ ] Reset button visible
     - [ ] Copy button visible
   - Click "▶ Run" button
   - Verify:
     - [ ] Code executes
     - [ ] Output appears in OUTPUT panel
     - [ ] No error messages

### Visual Indicators
- ✅ **Loading** (first 2-3 sec): "⏳ Loading Python..." in header
- ✅ **Ready** (after load): "● Python Ready" in green
- ✅ **Running** (while executing): "⏳ Running..." in yellow
- ✅ **Success** (after run): "✓ Run completed" in green
- ❌ **Error** (if Pyodide fails): "❌ Python unavailable" + error details

### Button States
- **Disabled** (loading): Gray background, "cursor: wait"
- **Active** (ready): Blue background, "cursor: pointer"
- **Hover** (active): Darker blue, clickable

### Spot Check: Test These Specific Playgrounds
- [ ] E1P1: "What Is a Variable?" - Basic print
- [ ] E2P1: "Combining Strings" - String concat
- [ ] E3P1: "The if Statement" - if/else
- [ ] E4P1: "What Is a Function?" - Function def
- [ ] E5P1: "Default Parameters" - Default args
- [ ] E5P8: "Packing and Unpacking" - * operator
- [ ] E6P1: "For Loops" - Loop execution
- [ ] E7P1: "Writing to Files" - File operations
- [ ] E8P1: "Try/Except" - Exception handling
- [ ] E9P1: "What Are Modules?" - Import statement

## Expected Behavior

### Good (Normal)
```
Episode loads
  → Code editors appear
  → "⏳ Loading Python..." in header
  → After 2-3 seconds
  → "● Python Ready" appears
  → Run button turns blue
  → Click Run
  → Code executes immediately
  → Output appears
  → "✓ Run completed"
```

### Bad (Should be Fixed)
```
❌ NO Run button visible
❌ Code editor doesn't appear
❌ Button is visible but NEVER becomes clickable
❌ "Python unavailable" error persists
```

## Troubleshooting

| Symptom | Cause | Fix |
|---------|-------|-----|
| "Loading..." never ends | Pyodide CDN slow | Wait 10 sec, refresh |
| "Python unavailable" error | CDN blocked/down | Check internet, refresh |
| Button visible but grayed | Normal loading state | Wait 2-3 seconds |
| Code won't execute | Pyodide not ready | Click "▶ Run" again |
| Output shows error | Syntax error in code | Check code for bugs |

## Success Criteria

✅ **All 52 playgrounds render with visible Run buttons**  
✅ **Run buttons become active after Pyodide loads**  
✅ **Code executes when Run is clicked**  
✅ **Output appears in OUTPUT panel**  
✅ **Reset button restores original code**  
✅ **Copy button works (check console)**  
✅ **All episodes 1-9 have working playgrounds**  
✅ **No "no run button" reports from users**

---

**Total Playgrounds to Test:** 52  
**Estimated Time:** 15-20 minutes (spot checks) or 30-40 minutes (full test)  
**Priority Episodes:** 1, 4, 5 (with new concepts)
