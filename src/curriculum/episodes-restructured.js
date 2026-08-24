/**
 * episodes-restructured.js — Restructured curriculum with integrated learning blocks.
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
 */

// Helper to create concept blocks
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

// Helper for backwards compatibility with text/code/callout blocks
const text = (body) => ({ type: 'text', body })
const code = (body, lang = 'python') => ({ type: 'code', body, lang })
const callout = (variant, body) => ({ type: 'callout', variant, body })

// ─── Episodes ─────────────────────────────────────────────────────────────────

export const episodes = [
  // ── Episode 1 ──────────────────────────────────────────────────────────────
  {
    id: 'ep01-variables-and-values',
    number: 1,
    title: 'Python Basics for Your First AI Agent',
    tagline: 'Store and name the data your agent needs to remember.',
    concepts: ['variables', 'assignment', 'naming', 'strings', 'numbers', 'booleans', 'values'],
    starterCode: `# Episode 1: Python Basics for Your First AI Agent

# Agent configuration — each value stored in a variable
agent_name = "Aria"
model = "gpt-4o"
temperature = 0.7
max_retries = 3
is_active = True

print(agent_name)
print(model)
print(temperature)
print(max_retries)
print(is_active)
`,
    lessonBlocks: [
      concept({
        title: 'What Is a Variable?',
        explanation: `When an agent runs, it needs to remember things. The agent's name. The model it uses. Temperature settings. Whether it should retry on failure. In Python, we store these values in **variables**.

A variable is a named container. You give it a name, and Python stores a value inside. When you use that name later, Python looks up and uses what's stored.`,
        prediction: `Look at this code:

\`\`\`python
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
        title: 'Data Type: Strings (Text)',
        explanation: `A **string** is text wrapped in quotes. Use single \`'...'\` or double \`"..."\` — Python treats them identically.

Agents use strings to store:
- User messages and prompts
- Agent names and descriptions  
- Model names ("gpt-4o", "claude-3", etc.)
- System instructions and roles`,
        prediction: `What will this code print?

\`\`\`python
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

Agents use:
- Integers for counts (\`max_retries = 3\`, \`max_tokens = 2048\`)
- Floats for settings (\`temperature = 0.7\`)`,
        prediction: `What will this print?

\`\`\`python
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

Booleans answer yes/no questions:
- \`is_streaming = True\` — "Should we stream output word-by-word?"
- \`verbose_logging = False\` — "Should we print debug logs?"
- \`is_active = True\` — "Is the agent currently running?"

**Important:** \`True\` and \`False\` must be capitalized. \`true\` and \`false\` won't work.`,
        prediction: `What happens when you run this?

\`\`\`python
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
        title: 'Agent Configuration as Variables',
        explanation: `Before an agent processes a request, it reads its configuration from variables.

Each variable stores a piece of the agent's identity and behavior:
- What is the agent's name?
- Which model does it use?
- How creative should it be (temperature)?
- How many tokens should responses be?
- Should it retry on failure?
- How long should it wait before timing out?`,
        prediction: `If an agent has this configuration, which variable controls how creative its responses are?

\`\`\`python
agent_name = "ResearchAssistant"
model = "gpt-4o"
temperature = 0.2
max_tokens = 2048
max_retries = 3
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
print("Temperature:", temperature)
print("Max tokens:", max_tokens)
print("Max retries:", max_retries)
print("Timeout:", timeout_seconds)
print("Streaming:", is_streaming)
print("Verbose:", verbose_logging)`,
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

This is the foundation of agentic programming. You'll build on variables to create agents that remember and adapt.`),
    ],
    whiteboard: {
      type: 'variable-boxes',
      title: 'Agent Configuration as Variables',
      variables: [
        { name: 'agent_name', value: '"ResearchAssistant"', type: 'str', tooltip: 'Agent identifier' },
        { name: 'model', value: '"gpt-4o"', type: 'str', tooltip: 'Language model' },
        { name: 'temperature', value: '0.2', type: 'float', tooltip: 'Creativity level' },
        { name: 'max_retries', value: '3', type: 'int', tooltip: 'Retry count' },
        { name: 'is_streaming', value: 'True', type: 'bool', tooltip: 'Stream output?' },
      ],
    },
    challenge: {
      instructions: `Create a configuration block for an agent.

Create three variables:
1. \`agent_role\` — a string describing the job. Example: \`"code reviewer"\`
2. \`max_calls\` — an integer. Set it to 5.
3. \`debug_mode\` — a boolean. Set it to True.

Then print each variable on a separate line using print().

**Expected output includes:**
\`\`\`
code reviewer
5
True
\`\`\`

(The exact value of agent_role doesn't matter, as long as it's a string.)`,
      starterCode: `# Define three agent configuration variables

# agent_role = ...
# max_calls = ...
# debug_mode = ...

# Print each variable
# print(agent_role)
# print(max_calls)
# print(debug_mode)
`,
      validate: (output) => {
        return output.includes('5') && output.includes('True');
      },
      hint: 'Create the three variables first. Then use print() to display each one.',
    },
  },

  // Placeholder for remaining 8 episodes - they will use the same concept structure
  // E2–E9 structure will follow the same pattern as E1 above
]
