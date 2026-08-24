# Manual Browser Testing Checklist

**Dev Server:** http://localhost:5174/

## Task 6: Visual Verification - ONE Playground Per Concept

Visit each episode and verify the following:

### Episode 1: Python Basics for Your First AI Agent
- [ ] Open E1
- [ ] Scroll through all 5 concepts:
  1. "What Is a Variable?" - should show ONE playground with `name = "Agent"`
  2. "Data Type: Strings (Text)" - should show ONE playground with `agent_name = "Aria"`, `model = "gpt-4o"`
  3. "Data Type: Numbers" - should show ONE playground with `max_tokens = 2048`, `temperature = 0.7`
  4. "Data Type: Booleans" - should show ONE playground with `is_streaming = True`, `verbose_logging = False`
  5. "Agent Configuration" - should show ONE playground with complete agent config
- [ ] Verify NO duplicate editors appear below the playgrounds
- [ ] Verify NO "✏️ Editor" headers exist
- [ ] Verify NO "Python ready" status text
- [ ] Verify NO "Edit the code above" instructions

### Episode 2: Working with Text
- [ ] Open E2
- [ ] Verify 4 playgrounds for:
  1. "Combining Strings" - f-string example
  2. "String Methods" - .strip(), .upper(), .lower()
  3. "String Length and Content Checks" - len(), in, .startswith()
  4. "Building Agent Messages" - multi-line strings with f-strings
- [ ] Each should have ONE integrated playground
- [ ] NO duplicate editors
- [ ] NO legacy UI text

### Episode 3: Teaching an Agent to Make Decisions
- [ ] Open E3
- [ ] Verify 5 playgrounds for:
  1. "The if Statement" - `confidence_score = 0.7` (NOT temperature!)
  2. "if/else" - `confidence_score = 0.7` (NOT temperature!)
  3. "if/elif/else" - `user_rating = 3` (NOT temperature!)
  4. "Comparisons" - `response_length = 500`, `is_professional = True`
  5. "Routing" - `user_input = "help me debug"`
- [ ] CRITICAL: Verify NO `temperature = 0.7` variable in E3
- [ ] CRITICAL: Verify NO E1 variables (agent_name, is_streaming, verbose_logging, etc.) in E3
- [ ] Each should have ONE integrated playground
- [ ] NO duplicate editors

### Episode 4: Building Reusable Agent Actions
- [ ] Open E4
- [ ] Verify 4 playgrounds for:
  1. "What Is a Function?" - def say_hello()
  2. "Functions with Parameters" - def describe_agent()
  3. "Return Values" - def create_prompt()
  4. "Agent Tools" - def validate_input()
- [ ] Each should have ONE integrated playground
- [ ] NO duplicate editors

### Episode 5-9: Quick Visual Check
- [ ] Open E5: "Designing Tool Inputs" - 4 playgrounds, unique content
- [ ] Open E6: "Making Agents Repeat" - 4 playgrounds, unique content
- [ ] Open E7: "Agents Memory Through Files" - 4 playgrounds, unique content
- [ ] Open E8: "Handling Failure Gracefully" - 4 playgrounds, unique content
- [ ] Open E9: "Connecting to Toolkit" - 5 playgrounds, unique content
- [ ] ALL: NO duplicate editors, NO legacy UI text anywhere

## Task 7: Functional Verification - Execute Playgrounds

### E1 Tests
1. **Variable-basic playground:**
   - [ ] Click "▶ Run Code" button
   - [ ] Verify output: "Agent"
   - [ ] Edit `"Agent"` to `"TestBot"` and run again
   - [ ] Verify output changes to "TestBot"
   - [ ] Click "↻ Reset" and verify code returns to `"Agent"`

2. **String-basic playground:**
   - [ ] Run the code
   - [ ] Verify output shows three lines: "Aria", "gpt-4o", "research assistant"
   - [ ] Edit `"Aria"` to `"Zeus"` and run
   - [ ] Verify first line changes

3. **Numbers-basic playground:**
   - [ ] Run the code
   - [ ] Verify output shows four numbers
   - [ ] Edit `2048` to `4096` and run
   - [ ] Verify first number changes

4. **Boolean-basic playground:**
   - [ ] Run the code
   - [ ] Verify output: True, False, True
   - [ ] Edit to flip values and verify

5. **Agent-config playground:**
   - [ ] Run the code
   - [ ] Verify agent configuration prints correctly

### E2 Tests
1. **f-string-basic:**
   - [ ] Run: should output prompt with Jordan
   - [ ] Change "Jordan" to "Sam" and run
   - [ ] Verify output updates

2. **string-methods:**
   - [ ] Run: verify .strip(), .upper(), .lower() work
   - [ ] Modify message to test different methods

3. **string-checks:**
   - [ ] Run: verify len(), in, .startswith() work correctly

4. **agent-message:**
   - [ ] Run: verify multi-line message assembles correctly

### E3 Tests (CRITICAL - Verify confidence_score, NOT temperature)
1. **if-basic:**
   - [ ] Run: should output "High confidence - use this response"
   - [ ] Change confidence_score to 0.3 and run
   - [ ] Verify output disappears (condition false)
   - [ ] VERIFY: Code uses `confidence_score`, NOT `temperature`

2. **if-else:**
   - [ ] Run: should output "Trust the agent response"
   - [ ] Change confidence_score to 0.3 and run
   - [ ] Verify output changes to "Request human review"
   - [ ] VERIFY: Code uses `confidence_score`, NOT `temperature`

3. **if-elif-else:**
   - [ ] Run with rating=3: verify "Acceptable" branch
   - [ ] Change to rating=4: verify "Excellent" branch
   - [ ] Change to rating=1: verify "Poor" branch

4. **comparisons:**
   - [ ] Run: verify conditions work correctly
   - [ ] Modify values and re-run

5. **routing:**
   - [ ] Run: verify user_input routing works
   - [ ] Change input to "fix this bug": verify routing changes

### E4-E9 Spot Check
1. **E4 - function-basic:**
   - [ ] Run: verify function output
   - [ ] Modify function name and verify error

2. **E6 - for-loop:**
   - [ ] Run: verify loop outputs 1, 2, 3

3. **E8 - try-except:**
   - [ ] Run: verify error handling works

4. **E9 - import-math:**
   - [ ] Run: verify math module imported and used

## Independent State Verification

### Test that playgrounds don't share state:
1. Open E1, string-basic playground
2. Change variable to test value (e.g., "TESTVALUE")
3. Run the code - verify it works
4. WITHOUT resetting, click to E2
5. Open E2, fstring-basic playground
6. Run the code - verify it shows "Jordan", NOT "TESTVALUE"
7. Go back to E1, string-basic
8. Verify it STILL shows your "TESTVALUE" edit (state persisted)
9. Click Reset - verify it resets to original

## Final Checklist
- [ ] All 9 episodes open without errors
- [ ] All playgrounds render correctly (ONE per concept)
- [ ] No "✏️ Editor" headers exist anywhere
- [ ] No "Python ready" status text (except inside CodePlayground component)
- [ ] No "Edit the code above" instructions
- [ ] No duplicate editors for same code example
- [ ] All playgrounds execute Python code successfully
- [ ] All playgrounds show output correctly
- [ ] E1 variables (temperature, agent_name, etc.) only appear in E1
- [ ] E3 uses `confidence_score` instead of `temperature`
- [ ] Each playground has independent state
- [ ] No React console errors
- [ ] No duplicate React key warnings
- [ ] Load time is acceptable

## Pass/Fail
**Overall Status:** [ ] PASS  [ ] FAIL

If FAIL, document issues below:
```
Issue 1:
Issue 2:
Issue 3:
```
