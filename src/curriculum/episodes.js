/**
 * episodes.js — Restructured curriculum with integrated learning blocks.
 * 
 * Each lessonBlock is now a "concept" type with:
 *   type: 'concept'
 *   title: short concept name
 *   explanation: why this matters + agentic context
 *   prediction: question for learner to think about first
 *   playground: { id, code } for interactive execution
 *   whatHappened: explanation of the output
 *   breakIt: suggested modification to try
 *   agentifyIt: how this concept applies to AI agents
 *   checkpoint: optional summary checkpoint
 *
 * Additionally supports legacy types for backwards compatibility:
 *   text, code, callout
 */

// ─── Helper functions ────────────────────────────────────────────────────────

const concept = (config) => ({
  type: 'concept',
  title: config.title,
  explanation: config.explanation,
  prediction: config.prediction,
  playground: config.playground,
  whatHappened: config.whatHappened,
  breakIt: config.breakIt,
  agentifyIt: config.agentifyIt,
  checkpoint: config.checkpoint,
})

const text   = (body)         => ({ type: 'text',   body })
const code   = (body, lang = 'python') => ({ type: 'code',   body, lang })
const callout = (variant, body) => ({ type: 'callout', variant, body })

// ─── Episodes ─────────────────────────────────────────────────────────────────

export const episodes = [
  // ── Episode 1: Variables and Values ────────────────────────────────────────
  {
    id: 'ep01-variables-and-values',
    number: 1,
    title: 'Python Basics for Your First AI Agent',
    tagline: 'Store and name the data your agent needs to remember.',
    concepts: ['variables', 'assignment', 'naming', 'strings', 'numbers', 'booleans'],
    starterCode: `# Episode 1: Python Basics for Your First AI Agent
agent_name = "Aria"
model = "gpt-4o"
temperature = 0.7
max_retries = 3
is_active = True
print(agent_name)
print(model)`,
    lessonBlocks: [
      concept({
        title: 'What Is a Variable?',
        explanation: `When an agent runs, it needs to remember things. The agent's name. The model it uses. Temperature settings. Whether it should retry on failure. In Python, we store these values in **variables**.

A variable is a named container. You give it a name, and Python stores a value inside. When you use that name later, Python looks up and uses what's stored.`,
        prediction: `Look at this code:

\`\`\`
name = "Agent"
print(name)
\`\`\`

What do you think will be printed?`,
        playground: {
          id: 'variable-basic',
          code: `# Your first variable
name = "Agent"
print(name)`,
        },
        whatHappened: `Line 1 creates a variable called \`name\` with the value \`"Agent"\`. Line 2 prints what's stored in \`name\`. Result: the word \`Agent\` appears.`,
        breakIt: `Change \`"Agent"\` to \`"ResearchAssistant"\` and run again. The variable name stays the same, but the value it contains changes.`,
        agentifyIt: `An agent reads its configuration from variables before processing a request. The agent's name, the model it uses, temperature settings — these are all stored in variables that the agent reads during initialization.`,
        checkpoint: `A **variable** is a named storage location. You assign a value to a name, and Python remembers it.`,
      }),

      concept({
        title: 'Variables Are Labels, Not Boxes',
        explanation: `In Python, a variable is a **name that refers to an object**, not a container that holds a value. When you assign \`b = a\`, you're making \`b\` refer to the same object that \`a\` refers to. Later, if you reassign \`a\` to refer to a different object, \`b\` still refers to the original object.

This mental model is crucial for understanding mutable vs immutable objects and why shared state matters in agents.`,
        prediction: `What will this print?

\`\`\`
a = 5
b = a
a = 10
print(a)
print(b)
\`\`\``,
        playground: {
          id: 'variables-as-labels',
          code: `a = 5
b = a
print("After b = a:")
print("a =", a)
print("b =", b)

a = 10
print("After a = 10:")
print("a =", a)
print("b =", b)`,
        },
        whatHappened: `When \`b = a\`, both names refer to the integer 5. When we reassign \`a = 10\`, we're making \`a\` refer to a different integer. \`b\` still refers to 5. Reassignment changes what a name refers to, but doesn't affect what other names refer to.`,
        breakIt: `Try \`a = 10\` first, then \`b = a\`. Does \`b\` equal 5 or 10? What if you change \`a\` again after that?`,
        agentifyIt: `Agents need to understand references, especially when multiple variables point to the same mutable state (like a shared conversation history). Knowing whether reassigning one affects the other is critical for avoiding bugs.`,
        checkpoint: `Variables are labels/names that refer to objects. Reassigning a name doesn't change what other names refer to.`,
      }),

      concept({
        title: 'Data Type: Strings (Text)',
        explanation: `A **string** is text wrapped in quotes. Use single \`'...'\` or double \`"..."\` — Python treats them identically.

Agents use strings to store user messages, prompts, agent names, model names ("gpt-4o", "claude-3"), and system instructions.`,
        prediction: `What will this code print?

\`\`\`
agent_name = "Aria"
model = "gpt-4o"
print(agent_name)
print(model)
\`\`\``,
        playground: {
          id: 'string-basic',
          code: `agent_name = "Aria"
model = "gpt-4o"
system_role = "research assistant"

print(agent_name)
print(model)
print(system_role)`,
        },
        whatHappened: `Each \`print()\` statement displays the value stored in the variable. Three print statements → three lines of output. Strings can hold text, numbers as text, punctuation — anything inside the quotes.`,
        breakIt: `Change \`"Aria"\` to your own name and run again. Change \`"gpt-4o"\` to \`"claude-3"\`. Strings are flexible — Python doesn't care what text you put inside.`,
        agentifyIt: `An agent reads the user's message as a string, constructs a prompt as a string, sends it to a model specified by a string variable, and receives a response as a string that it processes or displays.`,
      }),

      concept({
        title: 'Data Type: Numbers (Integers and Floats)',
        explanation: `**Integers** are whole numbers with no decimal (2048, 3, 30).
**Floats** are numbers with a decimal point (0.7, 0.001, 0.95).

Agents use integers for counts (\`max_retries = 3\`, \`max_tokens = 2048\`) and floats for settings (\`temperature = 0.7\`).`,
        prediction: `What will this print?

\`\`\`
max_tokens = 2048
temperature = 0.7
print(max_tokens)
print(temperature)
\`\`\``,
        playground: {
          id: 'numbers-basic',
          code: `max_tokens = 2048
max_retries = 3
temperature = 0.7
learning_rate = 0.001

print(max_tokens)
print(max_retries)
print(temperature)
print(learning_rate)`,
        },
        whatHappened: `The first two variables store integers (whole numbers). The next two store floats (decimal numbers). Python prints each value, preserving whether it was an integer or float.`,
        breakIt: `Try changing \`0.7\` to \`0.9\` and \`2048\` to \`4096\`. Numbers are easy to modify — that's why agents use them for configuration.`,
        agentifyIt: `An agent's temperature controls its creativity (0.0 = focused, 1.0 = creative). Max tokens limits response length. Max retries determines how many times to try if a request fails. These are all numeric configuration settings.`,
      }),

      concept({
        title: 'Data Type: Booleans (True or False)',
        explanation: `A **boolean** is a yes/no value: \`True\` or \`False\` (capitalized — this is important).

Booleans answer yes/no questions: "Is streaming enabled?" "Should we use caching?" "Is this a test run?" Agents use them as feature flags.

**Important:** \`True\` and \`False\` must be capitalized. \`true\` and \`false\` won't work.`,
        prediction: `What happens when you run this?

\`\`\`
is_streaming = True
verbose_logging = False
print(is_streaming)
print(verbose_logging)
\`\`\``,
        playground: {
          id: 'boolean-basic',
          code: `is_streaming = True
verbose_logging = False
debug_mode = True

print(is_streaming)
print(verbose_logging)
print(debug_mode)`,
        },
        whatHappened: `Booleans print as \`True\` or \`False\` (capitalized). Each print() statement displays one boolean value. Booleans are binary — there are only two possible values.`,
        breakIt: `Try changing \`True\` to \`False\` and \`False\` to \`True\`. Notice the capitalization is required — try changing \`True\` to \`true\` and Python will raise an error.`,
        agentifyIt: `Agents use booleans as feature flags: "Is streaming enabled?" "Should we use caching?" "Is this a test run?" These yes/no decisions control how the agent behaves.`,
        checkpoint: `\`True\` and \`False\` must be capitalized in Python.`,
      }),

      concept({
        title: 'Everything Is an Object',
        explanation: `In Python, **everything is an object**. Integers, strings, booleans, functions — they all have a type and can be inspected with \`type()\`. A variable is a name that refers to an object, not a container that holds a value.

Understanding this mental model helps you reason about how variables work and what happens when you pass them to functions or store them in data structures.`,
        prediction: `What will this print?

\`\`\`
x = 5
print(type(x))
message = "hello"
print(type(message))
\`\`\``,
        playground: {
          id: 'everything-is-object',
          code: `# Numbers are objects
count = 42
print("count =", count)
print("type(count) =", type(count))

# Strings are objects
name = "Agent"
print("name =", name)
print("type(name) =", type(name))

# Booleans are objects
is_active = True
print("is_active =", is_active)
print("type(is_active) =", type(is_active))`,
        },
        whatHappened: `\`type()\` tells us the type of object that a variable refers to. \`int\`, \`str\`, \`bool\` are the object types. Even these basic values are objects in Python.`,
        breakIt: `Create a variable with a different value and check its type. What type is a list? What type is a dictionary?`,
        agentifyIt: `Agents work with objects of many types: configuration objects, message objects, response objects. Understanding that everything is an object helps you reason about what operations are available on each type.`,
        checkpoint: `Every value in Python is an object with a type. \`type()\` reveals the object's type.`,
      }),

      concept({
        title: 'Mutable vs Immutable Objects',
        explanation: `Some objects can be changed after creation — they are **mutable**. Others cannot be changed — they are **immutable**.

**Immutable:** int, float, bool, str, tuple, frozenset, bytes
**Mutable:** list, dict, set

This distinction matters when multiple variables refer to the same object. If the object is immutable, changes aren't visible through other names. If it's mutable, mutations ARE visible through all names.`,
        prediction: `What will this print?

\`\`\`
name = "Viveka"
print(id(name))
name = name + " Sharma"
print(id(name))
\`\`\``,
        playground: {
          id: 'mutable-immutable',
          code: `# Immutable: strings
print("=== Strings (immutable) ===")
name = "Viveka"
print("name =", name)
print("id(name) =", id(name))
name = name + " Sharma"
print("After concatenation:")
print("name =", name)
print("id(name) =", id(name))
print("(Different ID! New object created)")

# Mutable: lists
print()
print("=== Lists (mutable) ===")
users = ["A"]
print("users =", users)
print("id(users) =", id(users))
users.append("B")
print("After append:")
print("users =", users)
print("id(users) =", id(users))
print("(Same ID! Object changed in place)")`,
        },
        whatHappened: `String concatenation creates a new string object (different ID). List append modifies the existing list (same ID). Immutables create new objects on change; mutables change in place.`,
        breakIt: `Try creating a tuple and a list with the same values. Try to modify each one. Which one allows modification?`,
        agentifyIt: `Agents often store mutable state like conversation history (lists/dicts). Understanding mutability helps you avoid bugs where shared state is accidentally modified. Configuration values (strings, tuples) should be immutable to prevent accidental corruption.`,
        checkpoint: `Immutable objects (str, int, bool, tuple) can't be changed. Mutable objects (list, dict, set) can be. This matters when multiple variables refer to the same object.`,
      }),

      concept({
        title: 'Object Identity: == vs is',
        explanation: `\`==\` checks if two objects have the same **value/content**.
\`is\` checks if two names refer to the **same object** (same identity).

These are different! Two lists can have equal content but be different objects. Use \`is\` mainly for checking \`None\`.`,
        prediction: `What will this print?

\`\`\`
a = [1, 2]
b = [1, 2]
print(a == b)
print(a is b)
\`\`\``,
        playground: {
          id: 'identity-vs-equality',
          code: `# Two lists with same content
a = [1, 2]
b = [1, 2]
print("a = [1, 2]")
print("b = [1, 2]")
print("a == b:", a == b)
print("a is b:", a is b)
print()

# Two names refer to same list
c = [1, 2]
d = c
print("d = c")
print("c == d:", c == d)
print("c is d:", c is d)
print()

# Checking for None (most common use of 'is')
result = None
print("result = None")
print("result is None:", result is None)
print("result == None:", result == None)`,
        },
        whatHappened: `\`==\` compares values: [1,2] == [1,2] is True. \`is\` compares identity: two separate lists are not the same object. When \`d = c\`, they refer to the same object, so \`is\` returns True.`,
        breakIt: `Modify one list after creating both. Do the comparisons change? Try \`a.append(3)\` and re-print.`,
        agentifyIt: `Agents check \`if response is None:\` to detect missing responses. Use \`is None\` for identity checks; use \`==\` for value comparisons. Confusing them leads to subtle bugs.`,
        checkpoint: `\`==\` checks equality (value). \`is\` checks identity (same object). Use \`is None\` to check for None.`,
      }),

      concept({
        title: 'Agent Configuration as Variables',
        explanation: `Before an agent processes a request, it reads its configuration from variables. Each variable stores a piece of the agent's identity and behavior.`,
        prediction: `If an agent has this configuration, which variable controls how creative its responses are?

\`\`\`
agent_name = "ResearchAssistant"
model = "gpt-4o"
temperature = 0.2
max_tokens = 2048
\`\`\``,
        playground: {
          id: 'agent-config',
          code: `# Complete agent configuration
agent_name = "ResearchAssistant"
model = "gpt-4o"
temperature = 0.2
max_tokens = 2048
max_retries = 3
timeout_seconds = 30
is_streaming = True
verbose_logging = False

print("Agent Configuration:")
print("Name:", agent_name)
print("Model:", model)
print("Temperature:", temperature)`,
        },
        whatHappened: `All these variables define the agent's personality and behavior. Together, they create a complete configuration. When the agent starts, it reads these variables to know how to respond.`,
        breakIt: `Change \`temperature\` from \`0.2\` to \`0.9\` and run again. Notice how one variable change is easy — that's why agents use variables instead of hardcoding these values everywhere.`,
        agentifyIt: `This is exactly how real agents work. Before responding to a user, the agent checks: "What's my name? What model should I use? How creative should I be?" The answers come from these variables.`,
        checkpoint: `Agents store their configuration in variables. Changing one variable changes how the agent behaves.`,
      }),

      text(`## Summary: Variables as Agent State

Every time an agent makes a decision, it reads its current state from variables. These variables might be:
- Set at startup (configuration)
- Updated during the conversation (conversation history, state changes)
- Reset between requests (temporary calculations)

This is the foundation of agentic programming.`),
    ],
    whiteboard: {
      type: 'variable-boxes',
      title: 'Agent Configuration as Variables',
      variables: [
        { name: 'agent_name', value: '"ResearchAssistant"', type: 'str', tooltip: 'Agent identifier' },
        { name: 'model', value: '"gpt-4o"', type: 'str', tooltip: 'Language model' },
        { name: 'temperature', value: '0.2', type: 'float', tooltip: 'Creativity level' },
        { name: 'max_retries', value: '3', type: 'int', tooltip: 'Retry count' },
      ],
    },
    challenge: {
      instructions: `Create a configuration block for an agent.

Create three variables:
1. \`agent_role\` — a string describing the job
2. \`max_calls\` — an integer. Set it to 5.
3. \`debug_mode\` — a boolean. Set it to True.

Then print each variable on a separate line.`,
      starterCode: `# Define three agent configuration variables

# agent_role = ...
# max_calls = ...
# debug_mode = ...

# Print each variable
`,
      validate: (output) => output.includes('5') && output.includes('True'),
      hint: 'Create the three variables first. Then use print() to display each one.',
    },
  },

  // ── Episode 2: Strings and Text Manipulation ────────────────────────────────
  {
    id: 'ep02-strings-and-prompts',
    number: 2,
    title: 'Working with Text: The Language of AI Agents',
    tagline: 'Build and manipulate the text that flows through every agent.',
    concepts: ['strings', 'text manipulation', 'f-strings', 'methods'],
    starterCode: `# Episode 2: Working with Text

user_name = "Jordan"
task = "summarize the quarterly report"

prompt = f"Hi {user_name}, please {task}."
print(prompt)

message = "  hello world  "
print(message.strip().upper())`,
    lessonBlocks: [
      concept({
        title: 'Combining Strings',
        explanation: `Agents construct prompts by combining text. A prompt might be: "Hi {name}, please {task}." Python lets you build these strings dynamically.

Instead of hardcoding:
\`\`\`
"Hi Jordan, please summarize the quarterly report."
\`\`\`

You use **f-strings** to insert variables into text.`,
        prediction: `What will this print?

\`\`\`
user_name = "Jordan"
task = "summarize"
prompt = f"Hi {user_name}, please {task}."
print(prompt)
\`\`\``,
        playground: {
          id: 'fstring-basic',
          code: `user_name = "Jordan"
task = "summarize the quarterly report"

prompt = f"Hi {user_name}, please {task}."
print(prompt)`,
        },
        whatHappened: `The \`f\` before the string tells Python to interpret \`{variable_name}\` as a placeholder. Python replaces \`{user_name}\` with the actual value \`"Jordan"\` and \`{task}\` with its value. Result: a complete prompt.`,
        breakIt: `Change \`user_name\` to \`"Sam"\` and \`task\` to \`"write a poem"\`. F-strings make it trivial for agents to generate personalized prompts.`,
        agentifyIt: `An agent uses f-strings to construct prompts for the language model. Instead of hardcoding a prompt for every user and every task, the agent builds it dynamically.`,
        checkpoint: `F-strings (\`f"text {variable}"\`) let you insert variables into text dynamically.`,
      }),

      concept({
        title: 'String Methods: Cleaning Text',
        explanation: `Users send messages to agents. But user messages are messy: extra spaces, inconsistent capitalization, etc.

Python strings have **methods** — actions you can perform on them. 

\`\`\`.strip()\` removes leading/trailing spaces.
\`\`.upper()\` converts to uppercase.
\`\`.lower()\` converts to lowercase.`,
        prediction: `What will this print?

\`\`\`
message = "  hello world  "
print(message.strip())
print(message.upper())
\`\`\``,
        playground: {
          id: 'string-methods',
          code: `message = "  hello world  "

print("Original:", message)
print("Stripped:", message.strip())
print("Upper:", message.upper())
print("Lower:", message.lower())
print("Combined:", message.strip().upper())`,
        },
        whatHappened: `\`.strip()\` removes the spaces: \`"hello world"\`. \`.upper()\` converts to uppercase: \`"HELLO WORLD"\`. You can chain methods: \`.strip().upper()\` does both operations.`,
        breakIt: `Try \`.lower()\` or create your own message with extra spaces. Methods make it easy to normalize user input before processing.`,
        agentifyIt: `When a user sends a message, the agent cleans it using \`.strip().lower()\` to remove inconsistencies. A user typing \`"  HELP ME  "\` becomes \`"help me"\`, which is easier for the agent to process.`,
        checkpoint: `String methods like \`.strip()\`, \`.upper()\`, \`.lower()\` help normalize user input.`,
      }),

      concept({
        title: 'String Length and Content Checks',
        explanation: `Agents need to validate user input. Is the message too long? Does it contain certain words? Does it start with a command prefix?

Python provides tools:
- \`len(string)\` — number of characters
- \`in\` — check if text contains something
- \`.startswith()\` — check if it starts with specific text`,
        prediction: `What will this print?

\`\`\`
user_input = "help me summarize"
print(len(user_input))
print("summarize" in user_input)
print(user_input.startswith("help"))
\`\`\``,
        playground: {
          id: 'string-checks',
          code: `user_input = "help me summarize"

print("Length:", len(user_input))
print("Contains 'summarize':", "summarize" in user_input)
print("Starts with 'help':", user_input.startswith("help"))
print("Starts with 'fix':", user_input.startswith("fix"))`,
        },
        whatHappened: `\`len()\` counts characters (including spaces). The \`in\` operator checks if a substring exists. \`.startswith()\` checks the beginning. All return \`True\` or \`False\`.`,
        breakIt: `Change the strings and try different checks. Try \`.endswith()\` or \`.count()\`.`,
        agentifyIt: `An agent validates user input: "Is the message too long (max 500 chars)? Does it contain a command keyword? Does it start with a special prefix?" These checks route the request appropriately.`,
        checkpoint: `\`len()\`, \`in\`, and \`.startswith()\` help validate and inspect text.`,
      }),

      concept({
        title: 'Building Agent Messages and Context',
        explanation: `Agents assemble system prompts, user messages, and context into larger strings. A typical agent message looks like:

\`\`\`
You are a helpful assistant.
User: {user_input}
Context: {previous_conversation}
\`\`\`

Python string operations make it easy to construct these multi-line messages.`,
        prediction: `What will this print?

\`\`\`
system_prompt = "You are a helpful assistant."
user_input = "What's 2+2?"
message = f"{system_prompt}\\nUser: {user_input}"
print(message)
\`\`\``,
        playground: {
          id: 'agent-message',
          code: `system_prompt = "You are a helpful assistant."
user_input = "What's 2+2?"
context = "Previous answer: 1+1=2"

message = f"""{system_prompt}
Context: {context}
User: {user_input}"""

print(message)`,
        },
        whatHappened: `The triple-quoted string (\`"""\`...\`"""\`) allows multi-line text. \`\\n\` creates new lines. F-strings insert variables at specific positions. Result: a complete, formatted message ready to send to a model.`,
        breakIt: `Modify the strings to create different message formats. Add more context or instructions.`,
        agentifyIt: `This is how agents assemble prompts: combine system instructions, user input, retrieved context, and conversation history into one coherent string that gets sent to the language model.`,
        checkpoint: `Triple-quoted strings (\`"""\`) and \`\\n\` help build multi-line messages.`,
      }),

      text(`## Summary: Text as the Agent's Language

Every interaction between an agent and a user involves text manipulation. The agent reads user text, constructs prompts from templates, sends them to models, and parses the response. Master string operations, and you've mastered a core skill of agentic programming.`),
    ],
    whiteboard: {
      type: 'text-pipeline',
      title: 'Text Pipeline in an Agent',
      steps: [
        { input: '"  Hi There!  "', operation: '.strip()', output: '"Hi There!"' },
        { input: '"Hi There!"', operation: '.lower()', output: '"hi there!"' },
        { input: '"hi there!"', operation: 'f"User: {text}"', output: '"User: hi there!"' },
      ],
    },
    challenge: {
      instructions: `Build a prompt constructor for an agent.

Variables:
- \`user_name\` = your choice
- \`user_question\` = your choice
- \`context\` = any background info

Create a prompt using an f-string that combines:
1. A greeting with the user's name
2. The user's question
3. A note about the context

Print the complete prompt.

Example format:
\`\`\`
Hello {user_name}, you asked: {user_question}. 
Background: {context}
\`\`\``,
      starterCode: `# Build a prompt for an agent

user_name = ""
user_question = ""
context = ""

# prompt = f"..."
# print(prompt)
`,
      validate: (output) => output.length > 20,
      hint: 'Use an f-string to combine the three variables into one message.',
    },
  },

  // ── Episode 3: Conditionals ────────────────────────────────────────────────
  {
    id: 'ep03-conditionals',
    number: 3,
    title: 'Teaching an Agent to Make Decisions',
    tagline: 'Make decisions — send requests to the right handler.',
    concepts: ['if/elif/else', 'comparisons', 'boolean logic', 'routing'],
    starterCode: `# Episode 3: Conditionals and Decisions

confidence_score = 0.7

if confidence_score < 0.3:
    print("Very low confidence")
elif confidence_score < 0.7:
    print("Moderate confidence")
else:
    print("High confidence")`,
    lessonBlocks: [
      concept({
        title: 'The if Statement: Making Decisions',
        explanation: `Agents make decisions based on input. "Is the user asking a question or giving a command?" "Should I retry or give up?" "Is my confidence in this response high?"

The \`if\` statement executes code only when a condition is true.`,
        prediction: `What will this print?

\`\`\`
confidence_score = 0.7

if confidence_score > 0.5:
    print("High confidence - use this response")
\`\`\``,
        playground: {
          id: 'if-basic',
          code: `confidence_score = 0.7

if confidence_score > 0.5:
    print("High confidence - use this response")
    print("Confidence score:", confidence_score)`,
        },
        whatHappened: `The condition \`confidence_score > 0.5\` is checked. If true, the indented code runs. If false, the code is skipped. Here, 0.7 > 0.5 is true, so both lines print.`,
        breakIt: `Change confidence_score to 0.3 and run again. Now the condition is false, so nothing prints. Then change it back to 0.7.`,
        agentifyIt: `An agent checks: "Is the user's message over 500 characters?" "Did the API return an error?" "Is my confidence in this response high?" Each \`if\` routes the request differently.`,
        checkpoint: `\`if condition:\` executes indented code only when the condition is true.`,
      }),

      concept({
        title: 'if/else: Two Paths',
        explanation: `Sometimes you want two options: "Do this if true, otherwise do that." That's the \`if/else\` structure.

\`\`\`
if condition:
    # code if true
else:
    # code if false
\`\`\``,
        prediction: `What will this print?

\`\`\`
confidence_score = 0.7

if confidence_score > 0.5:
    print("Trust the agent response")
else:
    print("Request human review")
\`\`\``,
        playground: {
          id: 'if-else',
          code: `confidence_score = 0.7

if confidence_score > 0.5:
    print("Trust the agent response")
else:
    print("Request human review")`,
        },
        whatHappened: `\`confidence_score\` is 0.7, so the first block executes. Result: "Trust the agent response" prints.`,
        breakIt: `Change \`confidence_score\` to 0.3 and run. Now the else block executes instead.`,
        agentifyIt: `An agent checks: "If my confidence is high, return this answer. Else, ask the user for clarification." The same situation takes two different paths based on confidence level.`,
        checkpoint: `\`if/else\` gives you two mutually exclusive options.`,
      }),

      concept({
        title: 'if/elif/else: Multiple Paths',
        explanation: `Sometimes you have more than two options. Use \`elif\` (else if) for additional conditions.

\`\`\`
if condition1:
    # path 1
elif condition2:
    # path 2
elif condition3:
    # path 3
else:
    # default path
\`\`\``,
        prediction: `What will this print?

\`\`\`
user_rating = 3

if user_rating >= 4:
    print("Excellent - save this response")
elif user_rating >= 2:
    print("Acceptable - log this response")
else:
    print("Poor - discard and retry")
\`\`\``,
        playground: {
          id: 'if-elif-else',
          code: `user_rating = 3

if user_rating >= 4:
    print("Excellent - save this response")
elif user_rating >= 2:
    print("Acceptable - log this response")
else:
    print("Poor - discard and retry")`,
        },
        whatHappened: `Python checks conditions from top to bottom. \`3 >= 4\` is false, so skip to \`elif\`. \`3 >= 2\` is true, so it prints "Acceptable - log this response".`,
        breakIt: `Try rating = 4, then 1, then 5. Watch which branch executes each time.`,
        agentifyIt: `An agent rates its response quality: "If confidence is excellent, save it. Elif acceptable, log it. Else retry." Three paths, one decision point.`,
        checkpoint: `\`if/elif/else\` handles multiple conditions in sequence. Only the first true condition executes.`,
      }),

      concept({
        title: 'Comparisons and Boolean Logic',
        explanation: `Conditions use comparisons:
- \`x > y\` — greater than
- \`x < y\` — less than
- \`x == y\` — equal to
- \`x != y\` — not equal
- \`x >= y\` — greater than or equal
- \`x <= y\` — less than or equal

You can combine conditions with \`and\` and \`or\`.`,
        prediction: `What will this print?

\`\`\`
response_length = 500
is_professional = True

if response_length < 1000 and is_professional:
    print("Suitable for production")
\`\`\``,
        playground: {
          id: 'comparisons',
          code: `response_length = 500
is_professional = True

if response_length < 1000 and is_professional:
    print("Suitable for production")

priority = "high"
if priority == "high" or priority == "urgent":
    print("Process immediately")`
,
        },
        whatHappened: `Both conditions must be true for \`and\` to work. Here, 500 < 1000 is true AND is_professional is true, so it prints. The \`or\` condition checks if either value matches.`,
        breakIt: `Change \`is_professional\` to \`False\` and run. The condition becomes false, so nothing prints.`,
        agentifyIt: `An agent checks: "If the response is short AND well-formatted, trust it. If priority is high OR urgent, process immediately." Multiple conditions work together to make routing decisions.`,
        checkpoint: `\`and\` requires all conditions true. \`or\` requires at least one true.`,
      }),

      concept({
        title: 'Routing User Requests',
        explanation: `A real agent examines user input and decides what to do. "Is this a question? A command? A complaint?" Each gets routed to a different handler.`,
        prediction: `What will this output?

\`\`\`
user_input = "help me debug"

if user_input.startswith("fix"):
    print("Code repair handler")
elif user_input.startswith("help"):
    print("Support handler")
else:
    print("General handler")
\`\`\``,
        playground: {
          id: 'routing',
          code: `user_input = "help me debug"

if user_input.startswith("fix"):
    print("Routing to: Code repair handler")
elif user_input.startswith("help"):
    print("Routing to: Support handler")
elif "summarize" in user_input:
    print("Routing to: Summarization handler")
else:
    print("Routing to: General handler")`
,
        },
        whatHappened: `Python checks each condition. \`"help me debug"\` doesn't start with "fix", so check the next. It does start with "help", so the second branch executes and routes to Support handler.`,
        breakIt: `Try different inputs: "fix this bug", "summarize this text", "what time is it". Watch how routing changes.`,
        agentifyIt: `This is exactly how real agents work. The agent reads the request and immediately determines which tool/handler/model to use based on keywords and patterns.`,
        checkpoint: `Agents use conditionals to route requests to the right handler.`,
      }),

      text(`## Summary: Conditionals as Agent Logic

Conditionals are the foundation of agent routing and decision-making. Every agent asks questions and makes choices. Master \`if/elif/else\`, and you can build agents that respond intelligently to different inputs.`),
    ],
    whiteboard: {
      type: 'decision-tree',
      title: 'Agent Request Routing',
      branches: [
        { condition: 'message.startswith("fix")', action: 'Code repair' },
        { condition: 'message.startswith("help")', action: 'Support' },
        { condition: '"summarize" in message', action: 'Summarization' },
        { condition: 'else', action: 'General handler' },
      ],
    },
    challenge: {
      instructions: `Create a request router for an agent.

Write an if/elif/else chain that:
1. Checks if the \`priority\` is \`"urgent"\`. If yes, print "High priority queue".
2. Checks if the \`priority\` is \`"normal"\`. If yes, print "Standard queue".
3. Otherwise, print "Low priority queue".

Test with different priority values.`,
      starterCode: `# Agent request router

priority = "urgent"

# if priority == "urgent":
#     print("High priority queue")
# elif ...
`,
      validate: (output) => output.includes('queue'),
      hint: 'Use if/elif/else with string comparisons.',
    },
  },

  // ── Episode 4: Functions ───────────────────────────────────────────────────
  {
    id: 'ep04-functions',
    number: 4,
    title: 'Building Reusable Agent Actions',
    tagline: 'Wrap logic into callable, reusable tools.',
    concepts: ['functions', 'parameters', 'return values', 'reusable actions'],
    starterCode: `# Episode 4: Functions

def greet_agent(name, role):
    message = f"I am {name}, a {role}."
    return message

result = greet_agent("Aria", "research assistant")
print(result)`,
    lessonBlocks: [
      concept({
        title: 'What Is a Function?',
        explanation: `A **function** is a reusable block of code. Instead of writing the same logic over and over, you define it once and call it many times.

Functions are how agents encapsulate actions. "Search for something", "Summarize text", "Validate input" — each is a function.`,
        prediction: `What will this print?

\`\`\`
def say_hello():
    print("Hello from the agent!")

say_hello()
\`\`\``,
        playground: {
          id: 'function-basic',
          code: `def say_hello():
    print("Hello from the agent!")

say_hello()
say_hello()
say_hello()`,
        },
        whatHappened: `\`def\` defines a function called \`say_hello\`. The code inside (indented) runs when you call \`say_hello()\`. Here, we call it three times, so it prints three times.`,
        breakIt: `Add another function like \`def say_goodbye(): print("Goodbye!")\` and call it.`,
        agentifyIt: `An agent is made of functions. Each tool is a function. When the agent needs to search, it calls the \`search()\` function. When it needs to calculate, it calls \`calculate()\`.`,
        checkpoint: `A **function** is a reusable block of code. Define it with \`def\`, then call it with \`function_name()\`.`,
      }),

      concept({
        title: 'Functions with Parameters',
        explanation: `Functions become more useful when they accept **parameters**. Instead of hardcoding values, you pass them in.

\`\`\`
def greet(name):
    print(f"Hello, {name}!")

greet("Jordan")
greet("Sam")
\`\`\`

Each call uses the same function with different inputs.`,
        prediction: `What will this print?

\`\`\`
def describe_agent(name, role):
    print(f"{name} is a {role}.")

describe_agent("Aria", "research assistant")
describe_agent("Bot", "support agent")
\`\`\``,
        playground: {
          id: 'function-parameters',
          code: `def describe_agent(name, role):
    message = f"{name} is a {role}."
    print(message)

describe_agent("Aria", "research assistant")
describe_agent("Bot", "support agent")
describe_agent("Claude", "code reviewer")`,
        },
        whatHappened: `The function \`describe_agent\` accepts two parameters: \`name\` and \`role\`. Each call passes different values. Python substitutes them into the function and prints the result.`,
        breakIt: `Call the same function with different names and roles.`,
        agentifyIt: `An agent's search tool is a function: \`search(query, num_results)\`. Same logic, different queries. The agent calls it with any query, and the function handles it.`,
        checkpoint: `Functions accept **parameters** (inputs). The same function works with different data.`,
      }),

      concept({
        title: 'Functions with Return Values',
        explanation: `Functions can produce **output** (a return value). Instead of just printing, they give you a result you can use.

\`\`\`
def calculate_cost(tokens, price_per_token):
    return tokens * price_per_token

cost = calculate_cost(1000, 0.002)
print(cost)
\`\`\`

The \`return\` statement sends the result back to the caller.`,
        prediction: `What will this print?

\`\`\`
def create_prompt(user_name, task):
    return f"Hi {user_name}, please {task}."

prompt = create_prompt("Jordan", "write code")
print(prompt)
\`\`\``,
        playground: {
          id: 'function-return',
          code: `def create_prompt(user_name, task):
    return f"Hi {user_name}, please {task}."

prompt = create_prompt("Jordan", "write code")
print(prompt)

prompt2 = create_prompt("Sam", "debug this")
print(prompt2)`,
        },
        whatHappened: `The function builds a prompt and \`return\`s it. The caller receives the result and stores it in a variable. Then we can print it or use it elsewhere.`,
        breakIt: `Modify the function to add more text, like "Deadline: tomorrow." Make the return value more complex.`,
        agentifyIt: `An agent's search function \`search(query)\` returns results. Its summarizer \`summarize(text)\` returns a summary. Functions that return values are the building blocks of agent tools.`,
        checkpoint: `\`return\` sends a value from a function back to the caller.`,
      }),

      concept({
        title: 'Building Agent Tools',
        explanation: `Real agent tools are functions. Here's an example that validates and transforms user input.`,
        prediction: `What will this print?

\`\`\`
def validate_input(text):
    if len(text) < 5:
        return "Input too short"
    return text.strip().lower()

result = validate_input("  Hello World  ")
print(result)
\`\`\``,
        playground: {
          id: 'agent-tool',
          code: `def validate_input(text):
    if len(text) < 5:
        return "Input too short"
    return text.strip().lower()

result1 = validate_input("  Hello World  ")
print("Result 1:", result1)

result2 = validate_input("Hi")
print("Result 2:", result2)

result3 = validate_input("  Python Agent  ")
print("Result 3:", result3)`,
        },
        whatHappened: `The function checks the length. If too short, it returns an error message. Otherwise, it cleans the input (strip spaces, lowercase) and returns it. Different inputs → different outputs.`,
        breakIt: `Modify the minimum length check or add another validation like checking for special characters.`,
        agentifyIt: `Before an agent processes user input, it validates: "Is it long enough? Does it contain malicious content? Is it in the right format?" This \`validate_input\` function encapsulates that logic.`,
        checkpoint: `Agent tools are functions that accept parameters and return results.`,
      }),

      concept({
        title: 'Functions Are First-Class Objects',
        explanation: `In Python, **functions are objects just like numbers and strings**. You can assign them to variables, pass them to other functions, and store them in data structures.

When you write \`my_func = hello\`, you're making \`my_func\` refer to the function object. When you write \`my_func()\`, you're calling that function. The distinction between \`hello\` (the function) and \`hello()\` (calling it) is crucial.`,
        prediction: `What will this print?

\`\`\`
def hello():
    return "Hello"

x = hello
print(x())
print(type(x))
\`\`\``,
        playground: {
          id: 'functions-first-class',
          code: `def hello():
    return "Hello"

def goodbye():
    return "Goodbye"

# hello is a function object
x = hello
print("x =", x)
print("type(x) =", type(x))
print()

# Call the function through the reference
print("Calling x():", x())

# Assign a different function
y = goodbye
print("y =", y)
print("Calling y():", y())`,
        },
        whatHappened: `\`x = hello\` makes \`x\` refer to the function object. \`type(x)\` confirms it's a function. \`x()\` calls the function through that reference. Functions are just objects that can be assigned to variables.`,
        breakIt: `Create a list of function objects: \`funcs = [hello, goodbye]\`. Can you call them through the list?`,
        agentifyIt: `Agents store function references in dictionaries to route requests: \`{"search": search_tool, "summarize": summarize_tool}\`. The agent picks the right function based on user intent, then calls it. This is possible because functions are objects.`,
        checkpoint: `Functions are objects. \`function_name\` refers to the object. \`function_name()\` calls it.`,
      }),

      concept({
        title: 'Functions Stored in Data Structures',
        explanation: `Because functions are objects, you can store them in lists, dictionaries, and other data structures. This enables powerful patterns like function dispatch and tool routing.`,
        prediction: `What will this print?

\`\`\`
def add(a, b):
    return a + b

def subtract(a, b):
    return a - b

operations = {
    "+": add,
    "-": subtract
}

print(operations["+"](10, 5))
print(operations["-"](10, 5))
\`\`\``,
        playground: {
          id: 'functions-in-structures',
          code: `def add(a, b):
    return a + b

def subtract(a, b):
    return a - b

def multiply(a, b):
    return a * b

# Store functions in a dictionary
operations = {
    "+": add,
    "-": subtract,
    "*": multiply
}

# Call functions by key
print("10 + 5 =", operations["+"](10, 5))
print("10 - 5 =", operations["-"](10, 5))
print("10 * 5 =", operations["*"](10, 5))`,
        },
        whatHappened: `The dictionary stores function references as values. \`operations["+"]\` retrieves the \`add\` function. \`operations["+"](10, 5)\` calls that function with arguments 10 and 5.`,
        breakIt: `Add more operations (divide, power). Add a new entry to the dictionary and call it.`,
        agentifyIt: `An agent's tool dispatcher works this way: \`tools = {"search": search_tool, "calculate": calc_tool}\`. The agent reads the user's intent, looks up the tool function, and calls it. This pattern makes agents flexible and extensible.`,
        checkpoint: `Store functions in dictionaries/lists and call them by reference. This enables function dispatch and tool routing.`,
      }),

      concept({
        title: 'Variable Scope: The LEGB Rule',
        explanation: `When Python looks for a variable, it follows the **LEGB rule**:
- **L**ocal: Inside the current function
- **E**nclosing: Inside an outer function (for nested functions)
- **G**lobal: At the top level of the module
- **B**uilt-in: Python's built-in names (like \`print\`, \`len\`)

Understanding scope prevents confusing bugs where a variable is not found or the wrong variable is used.`,
        prediction: `What will this print?

\`\`\`
x = "global"

def outer():
    x = "enclosing"
    def inner():
        x = "local"
        print(x)
    inner()

outer()
\`\`\``,
        playground: {
          id: 'legb-scope',
          code: `x = "global"

def outer():
    x = "enclosing"
    def inner():
        x = "local"
        print("Inner x:", x)
    
    print("Outer x:", x)
    inner()

outer()
print("Global x:", x)
print()

# Example where inner function uses enclosing variable
y = "global y"

def function1():
    y = "function1 y"
    def function2():
        print("Function2 sees y as:", y)
    function2()

function1()`,
        },
        whatHappened: `Each scope has its own \`x\`. The inner function finds the local \`x\` first. If there's no local \`x\`, it looks in the enclosing scope, then global, then built-in. The LEGB rule determines which variable is found.`,
        breakIt: `Modify the inner function to NOT define \`x\`. Now which \`x\` does it print? Change outer's x or global x and observe.`,
        agentifyIt: `Agent functions use scope correctly: configuration variables (global), request-specific data (local), and shared state (enclosing). Mixing them up causes bugs.`,
        checkpoint: `Python searches for variables in order: Local → Enclosing → Global → Built-in (LEGB).`,
      }),

      text(`## Summary: Functions as Agent Tools

Everything an agent does is a function. Search, summarize, validate, transform, decide. Master functions, and you can build any agent tool you imagine.`),
    ],
    whiteboard: {
      type: 'function-flow',
      title: 'Agent Tool: Search Function',
      steps: [
        { input: 'search("Python agents")', operation: 'Query builder', output: 'search_query' },
        { operation: 'API call', output: 'raw_results' },
        { operation: 'Parse/format', output: 'formatted_results' },
        { return: 'Return to caller' },
      ],
    },
    challenge: {
      instructions: `Create a function that calculates the total cost of an API call.

Function name: \`calculate_api_cost\`
Parameters: 
- \`input_tokens\` (integer)
- \`output_tokens\` (integer)

Logic:
- Input tokens cost $0.001 per 1000
- Output tokens cost $0.002 per 1000
- Return the total cost

Call the function with different token counts and print the results.`,
      starterCode: `# Calculate API cost

def calculate_api_cost(input_tokens, output_tokens):
    input_cost = (input_tokens / 1000) * 0.001
    output_cost = (output_tokens / 1000) * 0.002
    return input_cost + output_cost

# Test your function
# total = calculate_api_cost(1000, 500)
# print(total)
`,
      validate: (output) => output.length > 0,
      hint: 'Remember: (tokens / 1000) * price_per_1000.',
    },
  },

  // ── Episode 5: Tool Inputs and Outputs ──────────────────────────────────────
  {
    id: 'ep05-parameters-and-outputs',
    number: 5,
    title: 'Designing Tool Inputs and Outputs',
    tagline: 'Shape what your tools accept and produce.',
    concepts: ['function design', 'default parameters', 'return types', 'tool interface'],
    starterCode: `# Episode 5: Tool Design

def search(query, source="web", limit=10):
    result = f"Query: {query}, Source: {source}, Limit: {limit}"
    return result

print(search("Python agents", "documentation", 20))
print(search("machine learning"))`,
    lessonBlocks: [
      concept({
        title: 'Default Parameters',
        explanation: `Some tool inputs have sensible defaults. Instead of always requiring all parameters, you make some optional.

\`\`\`
def search(query, source="web", limit=10):
    ...
\`\`\`

Here, \`source\` defaults to \`"web"\` and \`limit\` defaults to \`10\`. Callers can override or use defaults.`,
        prediction: `What will this print?

\`\`\`
def search(query, source="web"):
    return f"Searching for '{query}' in {source}"

print(search("AI agents"))
print(search("neural networks", "academic"))
\`\`\``,
        playground: {
          id: 'default-params',
          code: `def search(query, source="web", limit=10):
    return f"Query: {query}, Source: {source}, Limit: {limit}"

result1 = search("Python agents")
print("Default:", result1)

result2 = search("machine learning", "documentation")
print("Override source:", result2)

result3 = search("AI", limit=50)
print("Override limit:", result3)`,
        },
        whatHappened: `When called without arguments, \`source\` and \`limit\` use their default values. When provided, they override the defaults. Same function, flexible input.`,
        breakIt: `Try calling with different combinations: just query, query + source, query + limit, all three.`,
        agentifyIt: `An agent's search tool has defaults: "Search the web by default, limit to 10 results unless specified." The agent can call \`search("Python")\` for a quick search or \`search("Python", limit=100)\` for comprehensive results.`,
        checkpoint: `Default parameters make functions flexible without requiring all inputs every time.`,
      }),

      concept({
        title: 'Multiple Inputs, Structured Output',
        explanation: `Tools often take multiple related inputs and return structured results. Design them carefully.

\`\`\`
def estimate_cost(tokens, price_per_token):
    cost = tokens * price_per_token
    return cost
\`\`\`

Clear inputs, clear output.`,
        prediction: `What will this print?

\`\`\`
def estimate_cost(tokens, price_per_token):
    return tokens * price_per_token

cost = estimate_cost(1000, 0.002)
print(f"Estimated cost: \${cost}")
\`\`\``,
        playground: {
          id: 'structured-output',
          code: `def estimate_cost(tokens, price_per_token):
    cost = tokens * price_per_token
    return cost

total = estimate_cost(1000, 0.002)
print(f"Estimated cost: \${total}")

# Different token counts
for tokens in [500, 1000, 5000]:
    cost = estimate_cost(tokens, 0.002)
    print(f"{tokens} tokens: \${cost}")`
,
        },
        whatHappened: `The function takes two clear inputs and returns one numeric result. Easy to understand, easy to use, easy to test.`,
        breakIt: `Add a markup fee. For example, \`cost = tokens * price_per_token * 1.1\` to add 10%.`,
        agentifyIt: `An agent's pricing tool needs clear inputs (token count, rate) and clear output (total cost). This makes it easy for the agent to make decisions: "Will this fit the budget?"`,
        checkpoint: `Clear inputs and outputs make tools predictable and testable.`,
      }),

      concept({
        title: 'Validation Inside Tools',
        explanation: `Good tools validate their inputs. If invalid input arrives, the tool returns an error instead of producing garbage.

\`\`\`
def calculate_confidence(score):
    if score < 0 or score > 1:
        return "Error: score must be between 0 and 1"
    return score * 100
\`\`\``,
        prediction: `What will this print?

\`\`\`
def validate_confidence(score):
    if score < 0 or score > 1:
        return "Invalid score"
    return f"Confidence: {score * 100}%"

print(validate_confidence(0.75))
print(validate_confidence(1.5))
\`\`\``,
        playground: {
          id: 'validation',
          code: `def validate_confidence(score):
    if score < 0 or score > 1:
        return "Invalid score (must be 0-1)"
    return f"Confidence: {score * 100}%"

print(validate_confidence(0.75))
print(validate_confidence(1.5))
print(validate_confidence(0.0))
print(validate_confidence(1.0))`,
        },
        whatHappened: `The function checks that \`score\` is between 0 and 1. If not, it returns an error message. If valid, it calculates and returns the percentage.`,
        breakIt: `Try different values outside the range. Try edge cases like 0, 1, -0.1, 1.1.`,
        agentifyIt: `An agent's tools must defend themselves. If a tool expects an integer between 1-100 and receives -50, it should reject it gracefully rather than producing nonsense.`,
        checkpoint: `Validate inputs inside your tools to prevent bad output.`,
      }),

      concept({
        title: 'Tool Interface Contract',
        explanation: `A tool's **interface** is its promise: "If you give me X, I'll return Y." This contract makes tools reliable and composable.

\`\`\`
def tool_name(input1, input2, input3="default"):
    # Validate inputs
    # Do work
    # Return output
    return result
\`\`\`

Good tool design = predictable interface.`,
        prediction: `What will this print?

\`\`\`
def format_message(user_name, message, prefix="[Agent]"):
    if not message:
        return "Error: empty message"
    return f"{prefix} {user_name}: {message}"

print(format_message("Jordan", "Hello"))
print(format_message("Sam", "Testing", prefix="[System]"))
\`\`\``,
        playground: {
          id: 'tool-contract',
          code: `def format_message(user_name, message, prefix="[Agent]"):
    if not message:
        return "Error: empty message"
    return f"{prefix} {user_name}: {message}"

print(format_message("Jordan", "Hello"))
print(format_message("Sam", "Testing", prefix="[System]"))
print(format_message("Bot", "Processing..."))
print(format_message("AI", ""))`,
        },
        whatHappened: `The function's interface is clear: two required parameters, one optional. It validates the message and returns a formatted string. Callers know exactly what to expect.`,
        breakIt: `Add more optional parameters or different validation rules.`,
        agentifyIt: `When an agent composes tools (one tool's output = another tool's input), clear interfaces are essential. Tool A returns strings, Tool B expects strings. They work together predictably.`,
        checkpoint: `Tool interfaces are contracts. Keep them clear and consistent.`,
      }),

      concept({
        title: 'Positional and Keyword Arguments',
        explanation: `Functions can be called in two ways:
- **Positional:** Arguments are matched by position: \`func(1, 2, 3)\`
- **Keyword:** Arguments are matched by name: \`func(a=1, b=2, c=3)\`

Keyword arguments make calls clearer and more flexible. You can specify arguments in any order.`,
        prediction: `What will this print?

\`\`\`
def greet(name, greeting="Hello"):
    print(f"{greeting}, {name}!")

greet("Jordan")
greet("Jordan", "Welcome")
greet(name="Jordan", greeting="Hi")
\`\`\``,
        playground: {
          id: 'keyword-args',
          code: `def greet(name, greeting="Hello"):
    print(f"{greeting}, {name}!")

print("Positional:")
greet("Jordan")

print()
print("Positional with override:")
greet("Sam", "Welcome")

print()
print("Keyword arguments:")
greet(name="Jordan", greeting="Hi")

print()
print("Mixed order with keywords:")
greet(greeting="Hola", name="Maria")`,
        },
        whatHappened: `All three ways call the same function, but keyword arguments are clearest. They document what each value means and allow changing the order.`,
        breakIt: `Try calling with keywords in a different order. Try using keywords only for some arguments.`,
        agentifyIt: `Agent tools use keyword arguments: \`search(query="Python", source="docs", limit=50)\`. This is clearer than \`search("Python", "docs", 50)\`, especially for tools with many optional parameters.`,
        checkpoint: `Keyword arguments make function calls clearer and more flexible than positional-only.`,
      }),

      concept({
        title: 'Collecting Variable Arguments with *args',
        explanation: `Sometimes a function should accept a flexible number of positional arguments. Use \`*args\` (by convention) to collect them into a tuple.

\`\`\`
def total(*numbers):
    return sum(numbers)

print(total(1, 2, 3))        # 6
print(total(1, 2, 3, 4, 5))  # 15
\`\`\`

The function works with any number of arguments.`,
        prediction: `What will this print?

\`\`\`
def total(*numbers):
    print(numbers)
    return sum(numbers)

print(total(1, 2, 3, 4))
\`\`\``,
        playground: {
          id: 'args',
          code: `def total(*numbers):
    print("numbers:", numbers)
    print("type:", type(numbers))
    return sum(numbers)

result1 = total(1, 2, 3)
print("Result:", result1)
print()

result2 = total(1, 2, 3, 4, 5)
print("Result:", result2)
print()

result3 = total(10)
print("Result:", result3)`,
        },
        whatHappened: `\`*numbers\` collects all positional arguments into a tuple. The tuple is immutable but you can iterate through it or convert it. This lets the function accept 1, 2, 10, or any number of arguments.`,
        breakIt: `Create a function that calculates the average of variable numbers. Use \`sum(*numbers) / len(numbers)\`.`,
        agentifyIt: `An agent tool might accept multiple query terms: \`search(*terms)\` finds documents matching any term. The function handles 1 term or 100 terms gracefully.`,
        checkpoint: `\`*args\` collects positional arguments into a tuple. The number of arguments can vary.`,
      }),

      concept({
        title: 'Collecting Keyword Arguments with **kwargs',
        explanation: `Sometimes a function should accept any keyword arguments. Use \`**kwargs\` (by convention) to collect them into a dictionary.

\`\`\`
def show_config(**config):
    for key, value in config.items():
        print(f"{key} = {value}")

show_config(model="gpt-4o", temperature=0.7, max_tokens=2048)
\`\`\`

This is useful for flexible configuration tools.`,
        prediction: `What will this print?

\`\`\`
def show_config(**config):
    print(config)

show_config(model="gpt-4o", temperature=0.7)
\`\`\``,
        playground: {
          id: 'kwargs',
          code: `def show_config(**config):
    print("config:", config)
    print("type:", type(config))
    print()
    for key, value in config.items():
        print(f"  {key} = {value}")

print("Configuration 1:")
show_config(model="gpt-4o", temperature=0.7)

print()
print("Configuration 2:")
show_config(
    model="claude-3",
    temperature=0.5,
    max_tokens=2048,
    top_p=0.95
)`,
        },
        whatHappened: `\`**config\` collects all keyword arguments into a dictionary. You can iterate through it, check for keys, or extract values. Each call can pass a different set of keywords.`,
        breakIt: `Modify the function to print only specific keys or calculate something from the values.`,
        agentifyIt: `An agent's configuration tool: \`create_agent(**options)\` accepts any combination of settings. The function merges them with defaults, making agents highly configurable.`,
        checkpoint: `\`**kwargs\` collects keyword arguments into a dictionary. You can pass any set of keyword arguments.`,
      }),

      concept({
        title: 'Packing and Unpacking',
        explanation: `**Packing** means collecting values into a single structure (\`*args\` packs into tuple, \`**kwargs\` packs into dict).

**Unpacking** means taking a structure apart and spreading values.

Unpacking is powerful:
- Tuple unpacking: \`a, b, c = (1, 2, 3)\`
- \`*\` unpacking: \`print(*[1, 2, 3])\` → \`print(1, 2, 3)\`
- \`**\` unpacking: \`func(**{"a": 1, "b": 2})\` → \`func(a=1, b=2)\``,
        prediction: `What will this print?

\`\`\`
numbers = (1, 2, 3)
a, b, c = numbers
print(a)
print(b)
print(c)
\`\`\``,
        playground: {
          id: 'packing-unpacking',
          code: `print("=== Tuple unpacking ===")
numbers = (1, 2, 3)
a, b, c = numbers
print("a =", a, ", b =", b, ", c =", c)

print()
print("=== * unpacking (spread) ===")
values = [10, 20, 30]
print("Unpacked:", *values)

print()
print("=== ** unpacking for function call ===")
def introduce(name, age):
    print(f"{name} is {age} years old")

data = {"name": "Jordan", "age": 25}
introduce(**data)

print()
print("=== Using * to collect in function ===")
def show_all(*items):
    for item in items:
        print(item)

show_all(1, 2, 3, 4)`,
        },
        whatHappened: `Unpacking takes a structure apart. Tuple unpacking splits \`(1,2,3)\` into three variables. \`*\` unpacking spreads a list as separate arguments. \`**\` unpacking spreads dict items as keyword arguments.`,
        breakIt: `Try unpacking with mismatched counts. What happens if you try \`a, b = (1, 2, 3)\`?`,
        agentifyIt: `Agents compose tools using unpacking. Tool A returns \`{"query": "...", "count": 5}\`. Tool B unpacks it: \`search(**result)\`. This lets tools connect seamlessly.`,
        checkpoint: `Packing collects values; unpacking spreads them. \`*\` unpacks iterables, \`**\` unpacks dicts.`,
      }),

      concept({
        title: 'Flexible Function Signatures',
        explanation: `A function can combine normal parameters, defaults, \`*args\`, and \`**kwargs\`. Python assigns arguments to the right place based on type and order.

\`\`\`
def demo(a, b=2, *args, **kwargs):
    print("a:", a)
    print("b:", b)
    print("args:", args)
    print("kwargs:", kwargs)

demo(1)
demo(1, 3)
demo(1, 3, 9, 10)
demo(1, 3, 9, 10, name="Jordan")
\`\`\`

This is advanced but powerful for building flexible agent tools.`,
        prediction: `What will this print?

\`\`\`
def demo(a, b=2, *args, **kwargs):
    print("a:", a)
    print("b:", b)
    print("args:", args)
    print("kwargs:", kwargs)

demo(1, 3, 9, 10, name="Jordan")
\`\`\``,
        playground: {
          id: 'flexible-signature',
          code: `def demo(a, b=2, *args, **kwargs):
    print("a:", a)
    print("b:", b)
    print("args:", args)
    print("kwargs:", kwargs)
    print()

print("Call 1: demo(1)")
demo(1)

print("Call 2: demo(1, 3)")
demo(1, 3)

print("Call 3: demo(1, 3, 9, 10, name='Jordan')")
demo(1, 3, 9, 10, name="Jordan")`,
        },
        whatHappened: `Arguments are assigned: positional to \`a\` and \`b\`, extra positionals to \`args\`, keyword arguments to \`kwargs\`. Python automatically distributes them to the right place.`,
        breakIt: `Call with different combinations. Try keyword arguments that match \`a\` or \`b\`. Try both \`*args\` and \`**kwargs\`.`,
        agentifyIt: `Advanced agent tools use flexible signatures. An agent's \`process(*tasks, retry=True, timeout=30, **options)\` can handle various workflows gracefully.`,
        checkpoint: `Combine positional, default, \`*args\`, and \`**kwargs\` for maximum flexibility.`,
      }),

      concept({
        title: 'Mutable Default Arguments: A Gotcha',
        explanation: `**Warning:** Never use mutable objects (lists, dicts) as default parameter values. They are shared across all function calls, causing unexpected behavior.

\`\`\`
# ❌ WRONG
def add_item(item, bucket=[]):
    bucket.append(item)
    return bucket

print(add_item("A"))  # ["A"]
print(add_item("B"))  # ["A", "B"] ← Same list!

# ✅ RIGHT
def add_item(item, bucket=None):
    if bucket is None:
        bucket = []
    bucket.append(item)
    return bucket

print(add_item("A"))  # ["A"]
print(add_item("B"))  # ["B"] ← New list each time
\`\`\`

This is a common Python gotcha. Avoid it by using \`None\` as the default.`,
        prediction: `What will this print?

\`\`\`
def add_item(item, bucket=[]):
    bucket.append(item)
    return bucket

print(add_item("A"))
print(add_item("B"))
\`\`\``,
        playground: {
          id: 'mutable-defaults',
          code: `print("❌ WRONG - Mutable default (shared list):")
def add_item_wrong(item, bucket=[]):
    bucket.append(item)
    return bucket

result1 = add_item_wrong("A")
print("After adding A:", result1)

result2 = add_item_wrong("B")
print("After adding B:", result2)

print()
print("✅ RIGHT - Use None and create new on each call:")
def add_item_right(item, bucket=None):
    if bucket is None:
        bucket = []
    bucket.append(item)
    return bucket

result3 = add_item_right("A")
print("After adding A:", result3)

result4 = add_item_right("B")
print("After adding B:", result4)`,
        },
        whatHappened: `The wrong approach reuses the same default list across all calls. The first call gets \`["A"]\`. The second call appends to the same list: \`["A", "B"]\`. The right approach creates a new list each time.`,
        breakIt: `Try calling \`add_item_wrong\` three times. See how the list keeps growing? That's the bug.`,
        agentifyIt: `Agent tools use mutable defaults to store state (conversation history, cache, etc.). If you accidentally share a list across different agent instances, they'll interfere with each other. Always use \`None\` for mutable defaults.`,
        checkpoint: `Never use mutable objects as default arguments. Use \`None\` and create a new object inside the function if needed.`,
      }),

      text(`## Summary: Tool Design Mastery

Well-designed agent tools have:
1. Clear, required inputs
2. Optional inputs with sensible defaults
3. Flexible arguments (\`*args\`, \`**kwargs\`) when appropriate
4. Input validation
5. Predictable output
6. NO mutable default arguments

Master these patterns, and you can build infinitely flexible agent tools.`),
    ],
    whiteboard: {
      type: 'tool-design',
      title: 'Well-Designed Search Tool',
      inputs: [
        { param: 'query (required)', type: 'string', note: 'What to search for' },
        { param: 'source (optional)', type: 'string', default: '"web"', note: 'Where to search' },
        { param: 'limit (optional)', type: 'int', default: '10', note: 'Max results' },
      ],
      output: { type: 'string', format: 'Formatted list of results' },
    },
    challenge: {
      instructions: `Design a tool that rates agent reliability.

Function name: \`rate_reliability\`
Parameters:
- \`uptime_percent\` (0-100)
- \`error_rate\` (0-1)
- \`response_time\` (milliseconds)
- \`min_uptime\` (default: 99) - minimum acceptable uptime

Logic:
- If uptime < min_uptime, return "Unacceptable"
- If error_rate > 0.05, return "Poor"
- If response_time > 1000, return "Slow"
- Otherwise, return "Acceptable"

Test with different values.`,
      starterCode: `# Tool: rate_reliability

def rate_reliability(uptime_percent, error_rate, response_time, min_uptime=99):
    if uptime_percent < min_uptime:
        return "Unacceptable"
    if error_rate > 0.05:
        return "Poor"
    if response_time > 1000:
        return "Slow"
    return "Acceptable"

# Test your tool
# print(rate_reliability(99.9, 0.01, 200))
`,
      validate: (output) => output.includes('Acceptable') || output.includes('Poor'),
      hint: 'Use if/elif/else to check conditions in order.',
    },
  },

  // ── Episode 6: Loops and Retry Logic ───────────────────────────────────────
  {
    id: 'ep06-loops-and-retry',
    number: 6,
    title: 'Making Agents Repeat and Retry',
    tagline: 'Repeat actions — the engine behind retries.',
    concepts: ['for loops', 'while loops', 'range', 'retry logic', 'counters'],
    starterCode: `# Episode 6: Loops

for attempt in range(1, 4):
    print(f"Attempt {attempt}: Trying to connect...")

print("Done!")`,
    lessonBlocks: [
      concept({
        title: 'For Loops: Repeating a Fixed Number of Times',
        explanation: `A **for loop** repeats code a specific number of times. 

\`\`\`
for i in range(3):
    print(i)
\`\`\`

This prints 0, 1, 2 (three times).

Agents use loops to retry failed requests, iterate through results, or perform batch operations.`,
        prediction: `What will this print?

\`\`\`
for attempt in range(1, 4):
    print(f"Attempt {attempt}")
\`\`\``,
        playground: {
          id: 'for-loop',
          code: `for attempt in range(1, 4):
    print(f"Attempt {attempt}: Retrying...")

print("All attempts completed")`
,
        },
        whatHappened: `\`range(1, 4)\` generates 1, 2, 3 (start=1, stop=4, not inclusive). The loop runs three times, printing each attempt number.`,
        breakIt: `Change the range to \`range(1, 6)\` for 5 attempts. Or try \`range(3)\` for 0, 1, 2.`,
        agentifyIt: `An agent retries failed requests in a loop: "Attempt 1... failed. Attempt 2... failed. Attempt 3... success!" The loop handles the repetition.`,
        checkpoint: `\`for x in range(n):\` repeats code \`n\` times.`,
      }),

      concept({
        title: 'While Loops: Repeating Until Condition is Met',
        explanation: `A **while loop** repeats as long as a condition is true.

\`\`\`
count = 0
while count < 3:
    print(count)
    count = count + 1
\`\`\`

This prints 0, 1, 2, then stops when \`count >= 3\`.

Agents use while loops when the number of repetitions depends on a condition, not a fixed count.`,
        prediction: `What will this print?

\`\`\`
attempt = 1
while attempt <= 3:
    print(f"Attempt {attempt}")
    attempt = attempt + 1
\`\`\``,
        playground: {
          id: 'while-loop',
          code: `attempt = 1
while attempt <= 3:
    print(f"Attempt {attempt}: Retrying...")
    attempt = attempt + 1

print("Retry loop complete")`
,
        },
        whatHappened: `The loop checks the condition \`attempt <= 3\`. If true, it runs the code and increments \`attempt\`. When \`attempt\` reaches 4, the condition is false and the loop stops.`,
        breakIt: `Change the condition to \`attempt < 5\`. Try different starting values.`,
        agentifyIt: `An agent uses while loops for conditional retries: "Keep retrying while the error is temporary. Stop when we succeed or hit the max attempts."`,
        checkpoint: `\`while condition:\` repeats until the condition becomes false.`,
      }),

      concept({
        title: 'Retry Logic with Exponential Backoff',
        explanation: `Real agents don't hammer the server with instant retries. They use **exponential backoff**: wait longer between each retry.

\`\`\`
for attempt in range(1, 4):
    wait_time = 2 ** attempt  # 2, 4, 8 seconds
    print(f"Attempt {attempt}: wait {wait_time}s")
\`\`\``,
        prediction: `What will this print?

\`\`\`
for attempt in range(3):
    wait_time = 2 ** (attempt + 1)
    print(f"Attempt {attempt}: wait {wait_time}s")
\`\`\``,
        playground: {
          id: 'exponential-backoff',
          code: `for attempt in range(1, 5):
    wait_time = 2 ** attempt
    print(f"Attempt {attempt}: Failed, wait {wait_time}s before retry")`
,
        },
        whatHappened: `\`2 ** attempt\` calculates 2 to the power of attempt. For attempt 1,2,3,4, it gives 2, 4, 8, 16 seconds. Each retry waits progressively longer.`,
        breakIt: `Change the base from 2 to 3, or use \`attempt * 2\` for linear instead of exponential backoff.`,
        agentifyIt: `An agent retrying a request: "Attempt 1 fails, wait 2s. Attempt 2 fails, wait 4s. Attempt 3 fails, wait 8s. Attempt 4 succeeds!" The server gets progressively less hammered.`,
        checkpoint: `Exponential backoff: \`wait_time = 2 ** attempt\``,
      }),

      concept({
        title: 'Processing Batches of Items',
        explanation: `Agents process lists of items in loops. For each item, they apply the same operation.

\`\`\`
messages = ["hello", "goodbye", "help"]

for message in messages:
    print(message.upper())
\`\`\``,
        prediction: `What will this print?

\`\`\`
queries = ["python agents", "prompt design", "agentic ai"]

for query in queries:
    print(f"Searching: {query}")
\`\`\``,
        playground: {
          id: 'batch-processing',
          code: `queries = ["python agents", "prompt design", "agentic ai"]

for i, query in enumerate(queries, start=1):
    print(f"{i}. Searching for: {query}")`
,
        },
        whatHappened: `\`enumerate()\` gives you both the index and the value. For each query, it prints the number and the query text.`,
        breakIt: `Add different queries or process different operations on each item.`,
        agentifyIt: `An agent has multiple user requests to process. It loops through each one: "For each request, validate it, route it, execute it, return the result."`,
        checkpoint: `Loops process collections of items one by one.`,
      }),

      text(`## Summary: Loops as Agent Workflow

Retries, batch processing, conditional repeats — loops are the engine that makes agents scale and handle failures gracefully.`),
    ],
    whiteboard: {
      type: 'retry-diagram',
      title: 'Agent Retry Loop with Exponential Backoff',
      attempts: [
        { attempt: 1, result: 'Failed', wait: '2s' },
        { attempt: 2, result: 'Failed', wait: '4s' },
        { attempt: 3, result: 'Failed', wait: '8s' },
        { attempt: 4, result: 'Success', wait: 'Done' },
      ],
    },
    challenge: {
      instructions: `Build a retry simulation for an agent.

Write a loop that:
1. Simulates 5 API attempts
2. For each attempt, print "Attempt X: Calling API..."
3. Calculate wait time using: \`wait = 2 ** attempt\`
4. Print the wait time

Example output:
\`\`\`
Attempt 1: Calling API...
Wait 2 seconds
Attempt 2: Calling API...
Wait 4 seconds
...
\`\`\``,
      starterCode: `# Retry simulation

for attempt in range(1, 6):
    print(f"Attempt {attempt}: Calling API...")
    wait = 2 ** attempt
    # print the wait time
`,
      validate: (output) => output.includes('Attempt') && output.includes('Wait'),
      hint: 'Use a for loop with range(1, 6) and calculate wait time with 2 ** attempt.',
    },
  },

  // ── Episode 7: Files and Memory ────────────────────────────────────────────
  {
    id: 'ep07-files',
    number: 7,
    title: 'Giving Agents Memory Through Files',
    tagline: 'Persist agent state and load context from disk.',
    concepts: ['file reading', 'file writing', 'persistence', 'state management'],
    starterCode: `# Episode 7: File Operations

# Write to a file
with open('agent_config.txt', 'w') as f:
    f.write('agent_name: Aria\\n')
    f.write('model: gpt-4o\\n')

# Read from a file
with open('agent_config.txt', 'r') as f:
    content = f.read()
    print(content)`,
    lessonBlocks: [
      concept({
        title: 'Writing to Files',
        explanation: `An agent can persist its state to a file. Later, it reads the file to restore that state.

\`\`\`
with open('filename.txt', 'w') as f:
    f.write('content')
\`\`\`

The \`with\` statement handles opening and closing safely.`,
        prediction: `What will this code do?

\`\`\`
with open('agent.txt', 'w') as f:
    f.write('Agent state saved')
\`\`\``,
        playground: {
          id: 'file-write',
          code: `# Write agent configuration to a file
config_text = """Agent Name: ResearchBot
Model: gpt-4o
Temperature: 0.7
Status: Active"""

print("Writing to file...")
print(config_text)`,
        },
        whatHappened: `This writes agent configuration to a file. In a real scenario, the file would persist on disk. For this playground, we just show what would be written.`,
        breakIt: `Modify the configuration text to add more fields like max_tokens or created_at.`,
        agentifyIt: `An agent saves its configuration to a file at startup and shutdown. When restarted, it reads the file to resume where it left off.`,
        checkpoint: `\`with open(filename, 'w'):\` writes to a file.`,
      }),

      concept({
        title: 'Reading from Files',
        explanation: `An agent reads its saved state from a file to restore configuration or context.

\`\`\`
with open('filename.txt', 'r') as f:
    content = f.read()
    print(content)
\`\`\`

The \`'r'\` mode means read.`,
        prediction: `What would this do?

\`\`\`
with open('agent_config.txt', 'r') as f:
    lines = f.readlines()
\`\`\``,
        playground: {
          id: 'file-read',
          code: `# Simulating reading agent configuration
config_content = """Agent Name: ResearchBot
Model: gpt-4o
Temperature: 0.7
Status: Active"""

print("Agent configuration loaded:")
print(config_content)

# Parse the configuration
lines = config_content.split('\\n')
for line in lines:
    print(f"  {line}")`
,
        },
        whatHappened: `The code reads a file and displays its contents. In this playground, we simulate it by using a string. In reality, it would read from disk.`,
        breakIt: `Add more configuration fields or parse them differently.`,
        agentifyIt: `When an agent starts, it reads its configuration file: "What's my name? What model should I use? What's my temperature?" The file provides these answers.`,
        checkpoint: `\`with open(filename, 'r'):\` reads from a file.`,
      }),

      concept({
        title: 'Agent Conversation History',
        explanation: `Agents save conversation history to remember context between sessions.

\`\`\`
history = "User: Hello\\nAgent: Hi there!\\nUser: How are you?\\nAgent: I'm doing well!"

with open('conversation.txt', 'w') as f:
    f.write(history)
\`\`\`

Later, the agent reads this file to understand previous interactions.`,
        prediction: `What does this do?

\`\`\`
with open('history.txt', 'w') as f:
    f.write('User 1: Hello\\n')
    f.write('Agent: Hi!\\n')
\`\`\``,
        playground: {
          id: 'conversation-history',
          code: `# Building and saving conversation history
conversation = []

conversation.append("User: What is an AI agent?")
conversation.append("Agent: An AI agent is a program that...")

history_text = "\\n".join(conversation)
print("Conversation history:")
print(history_text)

print("\\nSaving to file...")
print(f"Saved {len(conversation)} messages")`
,
        },
        whatHappened: `The code builds a conversation by appending messages, then joins them with newlines. This would be written to a file for persistence.`,
        breakIt: `Add more messages or use different formatting.`,
        agentifyIt: `An agent maintains context by reading its conversation history. Each request includes: "Here's what we talked about before. Now, the new question is..."`,
        checkpoint: `Agents use files to persist conversation history and state.`,
      }),

      concept({
        title: 'State Persistence and Recovery',
        explanation: `An agent can crash and restart. By saving state to a file, it resumes gracefully.

\`\`\`
# On startup, check if state file exists
try:
    with open('agent_state.txt', 'r') as f:
        state = f.read()
        print(f"Restored state: {state}")
except FileNotFoundError:
    print("Starting fresh")
\`\`\``,
        prediction: `What does this code structure do?

\`\`\`
try:
    with open('state.txt', 'r') as f:
        state = f.read()
except FileNotFoundError:
    state = "new"
\`\`\``,
        playground: {
          id: 'state-recovery',
          code: `# Agent startup with state recovery

def load_agent_state():
    try:
        # In reality: read from file
        print("Loading state from file...")
        return "Active"
    except:
        print("No saved state, starting fresh")
        return "New"

state = load_agent_state()
print(f"Agent state: {state}")`
,
        },
        whatHappened: `The \`try/except\` pattern attempts to load state. If the file exists, it loads. If not (FileNotFoundError), it starts fresh.`,
        breakIt: `Add more recovery logic or handle different failure scenarios.`,
        agentifyIt: `A production agent: "On startup, try to load my saved state. If it doesn't exist, I'm brand new. If it does, I resume where I left off."`,
        checkpoint: `Try/except handles cases where files don't exist yet.`,
      }),

      text(`## Summary: Files as Agent Memory

Without file persistence, agents lose all context when they restart. With files, they remember conversations, configuration, and state. This is how agents maintain continuity.`),
    ],
    whiteboard: {
      type: 'agent-lifecycle',
      title: 'Agent State Persistence',
      phases: [
        { event: 'Agent starts', action: 'Read config from file' },
        { event: 'Agent receives request', action: 'Process & save history' },
        { event: 'Agent shuts down', action: 'Save final state' },
        { event: 'Agent restarts', action: 'Read state & resume' },
      ],
    },
    challenge: {
      instructions: `Simulate saving and loading agent data.

Part 1: Create a log file
- Create a list of log messages
- Join them with newlines
- Print the result

Part 2: Simulate loading
- Create a log entry
- Print "Log saved"
- Print "Loading log..."
- Print the entry

Show that the agent can "save" and "load" state.`,
      starterCode: `# Agent memory simulation

# Create log messages
logs = [
    "Agent started",
    "Request received: analyze text",
    "Processing...",
    "Response sent"
]

# Join them
log_text = "\\n".join(logs)
print(log_text)

# Later, simulate loading
print("\\nReloading agent state...")
`,
      validate: (output) => output.includes('Agent') && output.includes('Request'),
      hint: 'Use "\\n".join(list) to combine multiple messages.',
    },
  },

  // ── Episode 8: Error Handling ──────────────────────────────────────────────
  {
    id: 'ep08-error-handling',
    number: 8,
    title: 'Making Agents Handle Failure Gracefully',
    tagline: 'Catch failures gracefully — every agent needs this.',
    concepts: ['try/except', 'error handling', 'exceptions', 'resilience'],
    starterCode: `# Episode 8: Error Handling

try:
    age = int("not a number")
except ValueError:
    print("Error: age must be a number")`,
    lessonBlocks: [
      concept({
        title: 'Try/Except: Catching Errors',
        explanation: `When code fails, Python raises an **error** (exception). Without handling it, the program crashes.

\`try/except\` lets you catch the error and recover.

\`\`\`
try:
    risky_code()
except ErrorType:
    handle_error()
\`\`\``,
        prediction: `What will this print?

\`\`\`
try:
    number = int("not a number")
except ValueError:
    print("Could not convert to number")
\`\`\``,
        playground: {
          id: 'try-except',
          code: `try:
    age = int("not a number")
except ValueError:
    print("Error: age must be a number")`
,
        },
        whatHappened: `\`int("not a number")\` fails because the string isn't a valid number. Instead of crashing, the \`except\` block catches the \`ValueError\` and prints an error message.`,
        breakIt: `Try with valid input like \`int("25")\`. It succeeds, so the except block doesn't run. Try \`int(3.14)\` to see what error it raises.`,
        agentifyIt: `An agent receives user input. It tries to parse it as JSON. If parsing fails, it doesn't crash — it catches the error and asks the user to provide valid JSON.`,
        checkpoint: `\`try/except\` catches errors and prevents crashes.`,
      }),

      concept({
        title: 'Multiple Exception Types',
        explanation: `Different errors require different handling. Python provides specific exception types:
- \`ValueError\` — wrong type/format
- \`KeyError\` — dictionary key not found
- \`IndexError\` — list index out of bounds
- \`TypeError\` — operation on wrong type

Handle each appropriately.`,
        prediction: `What will this print?

\`\`\`
try:
    result = 10 / 0
except ZeroDivisionError:
    print("Cannot divide by zero")
\`\`\``,
        playground: {
          id: 'multiple-exceptions',
          code: `try:
    numbers = [1, 2, 3]
    print(numbers[10])
except IndexError:
    print("Error: index out of range")
except ValueError:
    print("Error: invalid value")
except Exception as e:
    print(f"Unexpected error: {e}")`
,
        },
        whatHappened: `Accessing \`numbers[10]\` raises an \`IndexError\` because the list only has 3 items (indices 0-2). Python matches it to the first matching \`except\` block.`,
        breakIt: `Trigger different errors: try a string index, a type mismatch, etc. Watch which except block catches it.`,
        agentifyIt: `An agent calls multiple tools. Tool A might fail with a network error (ConnectionError). Tool B might fail with invalid input (ValueError). The agent catches each differently: "Retry network errors, fix input errors."`,
        checkpoint: `Different exceptions need different handling.`,
      }),

      concept({
        title: 'Else and Finally',
        explanation: `\`try/except/else\` runs if NO error occurred.
\`finally\` ALWAYS runs, whether an error occurred or not.

\`\`\`
try:
    result = risky_operation()
except ErrorType:
    handle_error()
else:
    # No error occurred
    process_result()
finally:
    cleanup()
\`\`\``,
        prediction: `What will this print?

\`\`\`
try:
    result = 10 / 2
except ZeroDivisionError:
    print("Error")
else:
    print(f"Result: {result}")
\`\`\``,
        playground: {
          id: 'try-else-finally',
          code: `try:
    result = 10 / 2
except ZeroDivisionError:
    print("Error: cannot divide by zero")
else:
    print(f"Success: {result}")
finally:
    print("Cleanup completed")`
,
        },
        whatHappened: `Since 10/2 succeeds, the \`try\` block completes, no error is caught, so \`else\` runs. \`finally\` always runs last, for cleanup.`,
        breakIt: `Change to \`10 / 0\` to trigger an error. Watch how the flow changes: try → except → finally (else is skipped).`,
        agentifyIt: `An agent: tries to call an API, catches connection errors, else processes successful results, finally closes the connection (whether successful or not).`,
        checkpoint: `\`else\` runs if no error. \`finally\` always runs.`,
      }),

      concept({
        title: 'Building Resilient Agents',
        explanation: `Real agents don't crash. They catch errors, retry, log failures, and continue.

\`\`\`
def api_call(url, retries=3):
    for attempt in range(retries):
        try:
            return make_request(url)
        except ConnectionError:
            if attempt < retries - 1:
                print(f"Retry {attempt + 1}...")
            else:
                print("All retries failed")
                return None
\`\`\``,
        prediction: `What does this demonstrate?

\`\`\`
for attempt in range(1, 4):
    try:
        result = 10 / (3 - attempt)
    except ZeroDivisionError:
        print(f"Attempt {attempt}: failed")
\`\`\``,
        playground: {
          id: 'resilient-agent',
          code: `def call_api(retry_limit=3):
    for attempt in range(1, retry_limit + 1):
        try:
            # Simulate failure on first 2 attempts
            if attempt < 3:
                raise ConnectionError("Server unavailable")
            return "Success!"
        except ConnectionError:
            print(f"Attempt {attempt}: Connection failed, retrying...")
        except Exception as e:
            print(f"Unexpected error: {e}")
            break
    return "Failed after all retries"

result = call_api()
print(f"Final result: {result}")`
,
        },
        whatHappened: `The function retries until it succeeds (attempt 3) or exhausts retries. Each failure is caught and logged. The agent doesn't crash — it recovers gracefully.`,
        breakIt: `Modify the retry logic or use exponential backoff between retries.`,
        agentifyIt: `Production agents wrap every external call in try/except. Failure is expected; recovery is the plan.`,
        checkpoint: `Agents combine try/except with retries for resilience.`,
      }),

      text(`## Summary: Error Handling as Agent Defense

An agent that crashes on errors is useless. An agent that handles errors gracefully and recovers is production-ready. Master error handling, and your agents will be robust.`),
    ],
    whiteboard: {
      type: 'error-handling-flow',
      title: 'Agent Error Recovery',
      flow: [
        { step: 'Try operation', status: 'Attempt 1' },
        { step: 'Error caught', status: 'Log error' },
        { step: 'Retry', status: 'Attempt 2' },
        { step: 'Error caught', status: 'Log error' },
        { step: 'Retry', status: 'Attempt 3' },
        { step: 'Success', status: 'Return result' },
      ],
    },
    challenge: {
      instructions: `Build a safe input validator.

Function: \`safe_int_input(text)\`
Logic:
- Try to convert text to an integer
- If ValueError (not a number), return "Invalid: not a number"
- If the number is negative, return "Invalid: must be positive"
- If successful, return the integer

Test with:
- A valid number like "5"
- An invalid string like "abc"
- A negative number like "-3"`,
      starterCode: `# Safe input validator

def safe_int_input(text):
    try:
        number = int(text)
        if number < 0:
            return "Invalid: must be positive"
        return number
    except ValueError:
        return "Invalid: not a number"

# Test your function
# print(safe_int_input("5"))
# print(safe_int_input("abc"))
# print(safe_int_input("-3"))
`,
      validate: (output) => output.includes('Invalid') || output.includes('5'),
      hint: 'Catch ValueError for non-numeric input, then check if the number is negative.',
    },
  },

  // ── Episode 9: Modules and Imports ────────────────────────────────────────
  {
    id: 'ep09-modules',
    number: 9,
    title: 'Connecting Python to the Agentic AI Toolkit',
    tagline: 'Import tools — stand on the shoulders of others.',
    concepts: ['import', 'modules', 'libraries', 'standard library'],
    starterCode: `# Episode 9: Imports

import math
import random

print(math.sqrt(16))
print(random.choice(["option1", "option2", "option3"]))`,
    lessonBlocks: [
      concept({
        title: 'What Are Modules?',
        explanation: `A **module** is a file containing Python code that you can reuse. Python has thousands of built-in modules ready to use.

Instead of writing everything from scratch, you import the module:

\`\`\`
import module_name
\`\`\`

Then use its functions: \`module_name.function()\``,
        prediction: `What will this print?

\`\`\`
import math

result = math.sqrt(16)
print(result)
\`\`\``,
        playground: {
          id: 'import-math',
          code: `import math

print("Square root of 16:", math.sqrt(16))
print("Pi:", math.pi)
print("Ceiling of 3.2:", math.ceil(3.2))
print("Floor of 3.9:", math.floor(3.9))`
,
        },
        whatHappened: `The \`math\` module provides mathematical functions and constants. \`math.sqrt()\` computes square roots. \`math.pi\` is the constant π. No need to implement these yourself.`,
        breakIt: `Try other math functions like \`math.cos()\`, \`math.sin()\`, or \`math.log()\`.`,
        agentifyIt: `Real agent development uses libraries like \`openai\` for LLMs, \`requests\` for HTTP, \`json\` for data formatting. You import them and instantly have powerful capabilities.`,
        checkpoint: `\`import module\` gives you access to pre-built code.`,
      }),

      concept({
        title: 'Common Python Modules',
        explanation: `Python's standard library includes essential modules:
- \`random\` — random numbers and choices
- \`datetime\` — dates and times
- \`json\` — JSON data handling
- \`requests\` — HTTP requests (external)
- \`time\` — time-related functions

Each module provides functions you'd otherwise have to build yourself.`,
        prediction: `What will this print?

\`\`\`
import random

options = ["search", "summarize", "code review"]
choice = random.choice(options)
print(choice)
\`\`\``,
        playground: {
          id: 'import-random',
          code: `import random

# Random choice
options = ["search web", "summarize text", "code review", "debug"]
task = random.choice(options)
print(f"Random task: {task}")

# Random number
attempt = random.randint(1, 3)
print(f"Random attempt: {attempt}")

# Random shuffle
queue = ["request1", "request2", "request3"]
random.shuffle(queue)
print(f"Shuffled queue: {queue}")`
,
        },
        whatHappened: `\`random.choice()\` picks a random item from a list. \`random.randint()\` generates a random number. \`random.shuffle()\` randomizes order. Each call may produce different results.`,
        breakIt: `Run multiple times to see different random results each time.`,
        agentifyIt: `An agent uses \`random.choice()\` to pick a random retry strategy. Uses \`random.shuffle()\` to randomize the order of search results before presenting them.`,
        checkpoint: `\`random\` module provides randomization utilities.`,
      }),

      concept({
        title: 'Working with Dates and Times',
        explanation: `The \`datetime\` module handles dates, times, and timestamps. Agents often need to record when events occurred or schedule future actions.

\`\`\`
import datetime

now = datetime.datetime.now()
print(now)
\`\`\``,
        prediction: `What does this do?

\`\`\`
import datetime

today = datetime.date.today()
print(today)
\`\`\``,
        playground: {
          id: 'datetime-module',
          code: `import datetime

# Current date and time
now = datetime.datetime.now()
print(f"Current time: {now}")

# Just the date
today = datetime.date.today()
print(f"Today: {today}")

# Time calculations
tomorrow = today + datetime.timedelta(days=1)
print(f"Tomorrow: {tomorrow}")

next_week = today + datetime.timedelta(weeks=1)
print(f"Next week: {next_week}")`
,
        },
        whatHappened: `\`datetime.now()\` gets the current timestamp. \`datetime.today()\` gets today's date. \`timedelta\` lets you add days or weeks to dates.`,
        breakIt: `Create a date 30 days in the future using \`timedelta(days=30)\`.`,
        agentifyIt: `An agent logs: "Request received at 2024-01-15 14:23:45". It schedules retries: "If it fails now, retry in 5 minutes." \`datetime\` makes this possible.`,
        checkpoint: `\`datetime\` module handles dates and times.`,
      }),

      concept({
        title: 'JSON: The Agent Data Format',
        explanation: `Most agent-to-API communication uses **JSON** — a text format for structured data.

Python's \`json\` module converts between Python objects and JSON strings.

\`\`\`
import json

data = {"name": "Aria", "model": "gpt-4o"}
json_str = json.dumps(data)  # Python → JSON
restored = json.loads(json_str)  # JSON → Python
\`\`\``,
        prediction: `What will this print?

\`\`\`
import json

agent_config = {
    "name": "Aria",
    "model": "gpt-4o",
    "temperature": 0.7
}

json_text = json.dumps(agent_config)
print(json_text)
\`\`\``,
        playground: {
          id: 'json-module',
          code: `import json

# Python object → JSON string
agent_config = {
    "name": "Aria",
    "model": "gpt-4o",
    "temperature": 0.7,
    "active": True
}

json_string = json.dumps(agent_config)
print("JSON string:")
print(json_string)

# JSON string → Python object
parsed = json.loads(json_string)
print(f"\\nParsed back:")
print(f"Agent name: {parsed['name']}")
print(f"Model: {parsed['model']}")`
,
        },
        whatHappened: `\`json.dumps()\` converts a Python dictionary to a JSON string. \`json.loads()\` converts JSON back to a Python dictionary. This is how agents communicate with APIs.`,
        breakIt: `Add more fields to the config or use \`json.dumps(agent_config, indent=2)\` to format it nicely.`,
        agentifyIt: `An agent sends a request to an LLM API as JSON: \`{"messages": [...], "model": "...", "temperature": ...}\`. The response comes back as JSON. \`json\` module handles this conversion.`,
        checkpoint: `\`json.dumps()\` converts Python objects to JSON. \`json.loads()\` converts JSON to Python objects.`,
      }),

      concept({
        title: 'Building Agents with Libraries',
        explanation: `The real power of modules comes when you combine them. An agent uses multiple libraries to build capabilities:
- \`requests\` to call APIs
- \`json\` to handle data
- \`datetime\` to timestamp events
- \`random\` for strategies
- Custom modules for agent logic

Together, they let you build sophisticated systems fast.`,
        prediction: `This combines multiple modules. What does it simulate?

\`\`\`
import json
import datetime

request_log = {
    "timestamp": str(datetime.datetime.now()),
    "query": "search python agents",
    "status": "success"
}

print(json.dumps(request_log, indent=2))
\`\`\``,
        playground: {
          id: 'agent-toolkit',
          code: `import json
import datetime

# Simulate an agent request
request = {
    "timestamp": str(datetime.datetime.now()),
    "agent": "ResearchBot",
    "query": "What is an AI agent?",
    "retry_count": 0,
    "status": "success"
}

# Convert to JSON for logging
request_json = json.dumps(request, indent=2)
print("Request logged as JSON:")
print(request_json)

# Parse it back
loaded_request = json.loads(request_json)
print(f"\\nLoaded request:")
print(f"Agent: {loaded_request['agent']}")
print(f"Status: {loaded_request['status']}")`
,
        },
        whatHappened: `This combines \`datetime\` (for timestamps), \`json\` (for serialization), and creates realistic agent request logging. This is exactly how production agents work.`,
        breakIt: `Add more fields like error messages, response time, or retry count.`,
        agentifyIt: `A production agent logs every request: timestamp, query, status, retries. Uses \`json\` to format for storage, \`datetime\` for timing, and libraries like \`requests\` for API calls.`,
        checkpoint: `Modules combine to build complete agent systems.`,
      }),

      text(`## Summary: Modules as Agent Capabilities

Python is vast, but you don't need to memorize it. Import what you need: \`math\`, \`random\`, \`datetime\`, \`json\`, \`requests\`, and thousands more. This is how Python becomes powerful — standing on the shoulders of giants.

You've now covered the complete foundation of agentic Python. Variables, control flow, functions, loops, error handling, and libraries. With these tools, you can build any agent.`),
    ],
    whiteboard: {
      type: 'agent-toolkit',
      title: 'Common Modules for Agentic AI',
      modules: [
        { name: 'math', use: 'Mathematical functions and constants' },
        { name: 'random', use: 'Random selection and generation' },
        { name: 'datetime', use: 'Timestamps and scheduling' },
        { name: 'json', use: 'JSON serialization' },
        { name: 'requests', use: 'HTTP requests to APIs' },
        { name: 'os', use: 'File system operations' },
      ],
    },
    challenge: {
      instructions: `Build an agent request logger.

Combine multiple modules to create a simulated request log:

1. Import \`json\`, \`datetime\`, and \`random\`
2. Create a request object with:
   - timestamp (use datetime)
   - agent_id (random number 1-10)
   - query (string of your choice)
   - status (success or failure)
3. Convert to JSON using json.dumps()
4. Print the formatted JSON

Example structure:
\`\`\`
{
  "timestamp": "2024-01-15 14:30:45.123456",
  "agent_id": 3,
  "query": "summarize this document",
  "status": "success"
}
\`\`\``,
      starterCode: `import json
import datetime
import random

# Create request object
request = {
    "timestamp": str(datetime.datetime.now()),
    "agent_id": random.randint(1, 10),
    "query": "your query here",
    "status": "success"
}

# Convert to JSON
# request_json = json.dumps(request, indent=2)
# print(request_json)
`,
      validate: (output) => output.includes('timestamp') || output.includes('agent'),
      hint: 'Use datetime.datetime.now(), random.randint(), and json.dumps()',
    },
  },
]
