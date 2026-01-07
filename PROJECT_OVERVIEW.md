# gusto-agent: Project Overview

## What Is This?

An **agentic CLI assistant** that guides developers from zero to a successful first Gusto payroll run with webhooks, tracking progress automatically and identifying blockers.

**Mental model**: A junior Solutions Architect who reads your repo, tracks progress, and tells you exactly what to do next—without touching your code.

## The Problem It Solves

Integrating Gusto's Embedded API involves multiple steps:
1. Set up authentication
2. Create a company
3. Add employees
4. Configure payroll
5. Run first payroll
6. Set up webhooks

Developers often:
- Don't know what step comes next
- Miss required fields
- Forget to configure webhooks
- Waste time debugging integration issues

**gusto-agent solves this** by actively tracking progress and providing guidance.

## How It Works

```
Developer runs: gusto-agent check
                     ↓
Agent scans codebase for Gusto API usage
                     ↓
Agent evaluates actual state from evidence
                     ↓
Agent identifies what's missing
                     ↓
Agent generates code patches
                     ↓
Agent recommends specific next action
```

The developer:
1. Reviews recommendations
2. Adds/modifies code
3. Runs `gusto-agent check` again
4. Repeats until integration is complete

## Core Features

### 1. Explicit State Machine

Seven states tracking integration progress:
```
INIT → AUTH_CONFIGURED → COMPANY_ONBOARDED →
EMPLOYEE_CREATED → PAYROLL_CONFIGURED →
PAYROLL_RUN_SUCCESS → WEBHOOKS_CONFIGURED
```

State stored in `.gusto-agent/state.json`, not inferred from chat.

### 2. Read-Only Codebase Access

- Scans repository for signals
- Detects API calls, SDK usage, env vars
- Never modifies files
- Proposes patches as diffs

### 3. Agent-Driven Behavior

- Agent decides next action
- Doesn't wait for user questions
- Automatically advances state when evidence detected
- Generates actionable code patches

### 4. Webhook Support

First-class support for webhooks:
- Detects webhook registration
- Finds webhook handlers
- Identifies important events
- Generates secure handler code
- Verifies signature verification

### 5. Grounded Recommendations

- MCP-ready for API grounding
- Never invents endpoints or fields
- Uses real API patterns
- Template-based code generation

## Project Structure

```
gusto-agent/
├── src/
│   ├── cli/
│   │   ├── index.ts              # CLI entry point
│   │   └── commands/
│   │       ├── init.ts           # Initialize state tracking
│   │       ├── status.ts         # Show progress
│   │       └── check.ts          # Core agentic loop
│   │
│   ├── state/
│   │   ├── types.ts              # State definitions
│   │   ├── machine.ts            # State machine with requirements
│   │   └── persistence.ts        # State file I/O
│   │
│   ├── scanner/
│   │   ├── patterns.ts           # Regex patterns for detection
│   │   └── detector.ts           # Repository scanner
│   │
│   ├── patches/
│   │   ├── templates.ts          # Code templates
│   │   └── generator.ts          # Diff generation
│   │
│   ├── mcp/
│   │   └── client.ts             # MCP integration (API grounding)
│   │
│   └── index.ts                  # Public API
│
├── examples/
│   ├── fresh-start/              # INIT state example
│   ├── auth-configured/          # AUTH_CONFIGURED example
│   └── complete/                 # Complete integration
│
├── package.json
├── tsconfig.json
├── README.md                     # User documentation
├── QUICKSTART.md                 # Getting started guide
├── ARCHITECTURE.md               # Technical deep-dive
├── IMPLEMENTATION_SUMMARY.md     # Build summary
└── CONTRIBUTING.md               # Development guide
```

## Key Design Decisions

### 1. State Must Be Explicit
No inferring from chat history. State lives in `.gusto-agent/state.json`.

**Why**: Durable, queryable, works across sessions, supports CI.

### 2. Never Auto-Edit
Agent proposes, developer applies.

**Why**: Trust, safety, developer control, respects codebase conventions.

### 3. Evidence-Based Transitions
State advances only when code evidence exists.

**Why**: No assumptions, verifiable progress, grounded in reality.

### 4. Agent Owns Progress
Don't wait for user questions. Actively scan and recommend.

**Why**: Developer shouldn't need to know what to ask.

### 5. Webhooks Are Critical
Dedicated state for webhook setup.

**Why**: Essential for production integration, often forgotten.

## Commands

### `gusto-agent init`
Initialize state tracking in your repository.
- Detects runtime
- Checks for SDK
- Creates `.gusto-agent/state.json`

### `gusto-agent status`
Display current progress.
- Shows current state
- Progress through states
- Next recommended action
- Blockers if any

### `gusto-agent check`
**Core agentic loop**. Scan, evaluate, recommend.
- Scans codebase for signals
- Evaluates actual state
- Advances state if requirements met
- Identifies blockers
- Generates code patches
- Recommends next action

## Example Workflow

```bash
# 1. Initialize
$ gusto-agent init
✅ Initialized. Current state: INIT

# 2. Check what's needed
$ gusto-agent check
🔍 Scanning...
❌ Missing: Environment variables
💡 Next: Add .env file with credentials
📝 Patch: [shows diff]

# 3. Add credentials
$ echo "GUSTO_CLIENT_ID=..." > .env

# 4. Check again
$ gusto-agent check
✅ State advanced: AUTH_CONFIGURED
💡 Next: Create a company in sandbox
📝 Patch: [shows createCompany code]

# 5. Add company creation
$ vim src/gusto/company.ts  # Add suggested code

# 6. Continue...
$ gusto-agent check
✅ State advanced: COMPANY_ONBOARDED
💡 Next: Create employee with compensation

# ... repeat through all states ...

# 7. Eventually
$ gusto-agent check
🎉 Integration complete!
✅ All states reached
✅ Webhooks configured and tested
```

## What It Detects

### Authentication
- `GUSTO_CLIENT_ID` and `GUSTO_CLIENT_SECRET` env vars
- OAuth initialization
- SDK client setup

### Company
- `createCompany` API calls
- Company UUID storage

### Employee
- `createEmployee` calls
- Compensation configuration
- Employee UUID storage

### Payroll
- Pay schedule creation
- Payroll run calls
- Success evidence

### Webhooks
- Webhook registration
- Handler implementations
- Event types (payroll_run.completed, etc.)
- Signature verification
- Test evidence

## What It Generates

### Code Templates
- TypeScript/JavaScript (complete)
- Python/Ruby (placeholders for future)

### Patch Format
Unified diffs with:
- Title
- Description
- Target file
- State requirement link
- Code diff

Example:
```diff
--- /dev/null
+++ src/gusto/webhooks.ts
@@ -0,0 +1,25 @@
+ import express from 'express';
+
+ const app = express();
+ app.use(express.json());
+
+ app.post('/webhooks/gusto', (req, res) => {
+   // Webhook handler implementation
+   ...
+ });
```

## Technology Stack

- **Language**: TypeScript
- **Runtime**: Node.js 18+
- **CLI Framework**: Commander.js
- **Styling**: Chalk (colors), Ora (spinners)
- **File Operations**: Node.js fs, glob

## Development Status

### Complete ✅
- Core state machine
- Repository scanner
- Patch generator
- CLI commands (init, status, check)
- Webhook detection and templates
- TypeScript/JavaScript support
- Documentation
- Examples

### Stubbed ⚠️
- MCP integration (interface ready)
- Python/Ruby templates
- AST parsing (uses regex)

### Future 🔮
- Unit tests
- AST-based parsing
- Interactive OAuth mode
- CI/CD integration
- Production checklist

## Installation & Usage

```bash
# Install globally
npm install -g gusto-agent

# Or use locally
npm install --save-dev gusto-agent
npx gusto-agent init

# Commands
gusto-agent init     # Initialize
gusto-agent status   # Show progress
gusto-agent check    # Scan and recommend
```

## Documentation

- **[README.md](README.md)**: Full user documentation
- **[QUICKSTART.md](QUICKSTART.md)**: Getting started guide
- **[ARCHITECTURE.md](ARCHITECTURE.md)**: Technical deep-dive
- **[CONTRIBUTING.md](CONTRIBUTING.md)**: Development guide
- **[IMPLEMENTATION_SUMMARY.md](IMPLEMENTATION_SUMMARY.md)**: Build summary

## Examples

Three example repositories:
1. **fresh-start/**: Brand new project (INIT)
2. **auth-configured/**: Auth set up (AUTH_CONFIGURED)
3. **complete/**: Full integration (WEBHOOKS_CONFIGURED)

Use these to test the agent or as reference implementations.

## Philosophy

The agent is designed around three non-negotiable constraints:

1. **Explicit state machine**: Progress must be durable and queryable
2. **Read-only access**: Developer maintains full control
3. **Agent-driven**: Tell developer what to do, don't wait for questions

This separation of concerns is fundamental:
- **Agent**: Knows path, observes code, evaluates progress, recommends actions
- **Developer**: Owns code, reviews recommendations, applies changes

## Success Metrics

The agent successfully:
- ✅ Tracks integration progress explicitly
- ✅ Detects API usage and patterns
- ✅ Identifies missing requirements
- ✅ Generates actionable code patches
- ✅ Advances state based on evidence
- ✅ Supports webhooks as first-class feature
- ✅ Never modifies code without consent
- ✅ Provides clear next actions

## Mental Model Summary

> "A junior Solutions Architect who reads your repo, tracks progress toward first payroll and webhooks, and tells you exactly what to do next—without touching your code."

The agent knows the integration path. You write the code. Together you reach production.

---

**Ready to build?**

```bash
npm install
npm run build
cd examples/fresh-start
../../dist/cli/index.js init
../../dist/cli/index.js check
```

Welcome to gusto-agent!
