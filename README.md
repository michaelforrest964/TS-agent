# gusto-agent

**Agentic CLI assistant for Gusto Embedded API integration**

A junior Solutions Architect that reads your repo, tracks progress toward your first payroll run and webhooks, and tells you exactly what to do next — without touching your code.

## Philosophy

gusto-agent is designed around three core principles:

1. **Explicit State Machine**: Progress is tracked using a finite set of states stored in `.gusto-agent/state.json`, not inferred from chat history
2. **Read-Only Access**: Scans your repository and proposes patches/diffs, never auto-edits files
3. **Agent-Driven**: Tells you what to do next; you don't have to ask the "right" question

## Goal

Guide a developer from zero to a successful first sandbox payroll run and webhook setup, tracking progress and identifying blockers automatically.

## Installation

```bash
npm install -g gusto-agent
```

Or use locally:

```bash
npm install gusto-agent
npx gusto-agent init
```

## Quick Start

```bash
# Initialize in your project
gusto-agent init

# Check your progress
gusto-agent status

# Scan codebase and get recommendations
gusto-agent check
```

## Commands

### `gusto-agent init`

Initialize the agent in your current repository.

- Detects your runtime (TypeScript, JavaScript, Python, Ruby)
- Checks for Gusto SDK usage
- Creates `.gusto-agent/state.json` to track progress

### `gusto-agent status`

Display your current integration status.

Shows:
- Current state in the integration journey
- Completed vs. pending steps
- Next recommended action
- Any blockers preventing progress

### `gusto-agent check`

Scan your repository and get actionable recommendations.

The agent will:
- Detect API calls, SDK usage, and environment variables
- Evaluate your actual state based on evidence in the codebase
- Identify blockers preventing state advancement
- Generate code patches with diffs for missing pieces
- Recommend specific next actions

This is the core agentic behavior — it actively diagnoses and guides you.

## State Machine

The agent tracks your integration through these states:

```
INIT
  ↓ Configure auth credentials
AUTH_CONFIGURED
  ↓ Create company in sandbox
COMPANY_ONBOARDED
  ↓ Create employee with compensation
EMPLOYEE_CREATED
  ↓ Create pay schedule
PAYROLL_CONFIGURED
  ↓ Run first payroll
PAYROLL_RUN_SUCCESS
  ↓ Register and test webhooks
WEBHOOKS_CONFIGURED
```

Each state has:
- **Entry criteria**: What must be true to reach this state
- **Evidence required**: What the agent looks for in your code
- **Next action**: Specific recommendation for advancement

## What the Agent Detects

The agent scans your codebase for:

### Authentication
- `GUSTO_CLIENT_ID` and `GUSTO_CLIENT_SECRET` environment variables
- OAuth initialization code
- SDK client setup

### Company Operations
- `createCompany` API calls
- Company UUID storage/references

### Employee Operations
- `createEmployee` calls
- `createCompensation` calls
- Employee UUID storage

### Payroll Operations
- `createPaySchedule` calls
- `runPayroll` or `submitPayroll` calls
- Evidence of successful payroll completion

### Webhooks
- Webhook registration code
- Webhook handler functions
- Webhook event types (`payroll_run.completed`, etc.)
- Webhook signature verification
- Webhook testing evidence

## Patch Generation

When blockers are detected, the agent generates code suggestions as diffs:

```diff
--- /dev/null
+++ src/gusto/webhooks.ts
@@ -0,0 +1,20 @@
+ import { Gusto } from '@gusto/sdk';
+
+ async function registerWebhook(accessToken: string) {
+   const gusto = new Gusto({ accessToken });
+
+   const webhook = await gusto.webhooks.create({
+     url: 'https://your-domain.com/webhooks/gusto',
+     events: [
+       'payroll_run.completed',
+       'employee.updated',
+     ],
+   });
+
+   return webhook;
+ }
```

Each patch includes:
- **Title**: What the patch does
- **Description**: Why it's needed and what problem it solves
- **Target file**: Where to add the code
- **State requirement**: Which state this unblocks

## Architecture

```
gusto-agent/
├── src/
│   ├── cli/           # Command implementations
│   ├── state/         # State machine and persistence
│   ├── scanner/       # Repository signal detection
│   ├── patches/       # Code generation and diffs
│   └── mcp/           # MCP integration for API grounding
```

### Key Components

- **State Machine** (`state/machine.ts`): Defines states, requirements, and transitions
- **Repository Detector** (`scanner/detector.ts`): Scans code for Gusto API usage
- **Patch Generator** (`patches/generator.ts`): Creates code suggestions
- **MCP Client** (`mcp/client.ts`): Queries API information (when available)

## MCP Integration

The agent uses Model Context Protocol (MCP) tools to ground recommendations in real API data:

- `find_endpoint`: Locate API endpoints by functionality
- `get_endpoint_spec`: Fetch detailed endpoint specifications
- `generate_typescript`: Generate SDK code examples
- `get_guide`: Retrieve implementation guides

This ensures the agent never invents API endpoints or fields.

## What the Agent Does NOT Do

- ❌ Auto-edit your files
- ❌ Run your code or tests
- ❌ Make API calls on your behalf
- ❌ Deploy or commit changes
- ❌ Replace proper documentation reading

## Example Workflow

```bash
# 1. Initialize
$ gusto-agent init
🚀 Initializing gusto-agent...
   Runtime: typescript
   Gusto SDK detected: No
✅ gusto-agent initialized successfully!

# 2. Check status
$ gusto-agent status
📊 Gusto Integration Status

Current State: INIT
Project initialized, ready to configure authentication

Progress:
   🔵 INIT
   ⬜ AUTH_CONFIGURED
   ⬜ COMPANY_ONBOARDED
   ⬜ EMPLOYEE_CREATED
   ⬜ PAYROLL_CONFIGURED
   ⬜ PAYROLL_RUN_SUCCESS
   ⬜ WEBHOOKS_CONFIGURED

🎯 Next Action:
   Configure Gusto API credentials in environment variables

# 3. Get recommendations
$ gusto-agent check
Scanning repository... ✔

🔍 Analysis Results

Detected signals:
  Runtime & SDK:
    Runtime: typescript
    Uses Gusto SDK: ❌

  Authentication:
    Environment variables: ❌
    Auth code: ❌

🚧 Blockers for next state:
   • GUSTO_CLIENT_ID and GUSTO_CLIENT_SECRET present
   • OAuth or auth initialization code present

💡 Recommendations

Next action: Configure Gusto API credentials in environment variables

📝 Suggested patches:

1. Add environment variables for Gusto API
   Create or update .env file with your Gusto sandbox credentials
   Target: .env
   State requirement: AUTH_CONFIGURED

--- /dev/null
+++ .env
@@ -0,0 +1,5 @@
+ # Gusto API Credentials (Sandbox)
+ GUSTO_CLIENT_ID=your_client_id_here
+ GUSTO_CLIENT_SECRET=your_client_secret_here
   [... truncated ...]

# 4. After adding credentials and auth code, check again
$ gusto-agent check
   State updated to: AUTH_CONFIGURED
   Next action: Create a company in sandbox using createCompany API
```

## Webhook Support

The agent specifically tracks webhook integration:

- Detects webhook registration code
- Identifies webhook handler implementations
- Recognizes important events:
  - `payroll_run.completed`
  - `employee.updated`
  - `company.updated`
- Verifies webhook signature verification logic
- Checks for webhook testing evidence

Transition to `WEBHOOKS_CONFIGURED` requires:
1. Webhook registration code in repo
2. At least one webhook handler
3. Evidence of successful webhook test

## Development

```bash
# Install dependencies
npm install

# Build
npm run build

# Run locally
npm run dev init
npm run dev status
npm run dev check

# Lint
npm run lint
```

## Contributing

Contributions welcome! The agent is designed to be:
- **Simple**: Small, composable modules
- **Clear**: Explicit state machine, no hidden inference
- **Grounded**: Uses MCP to verify API information

## License

MIT

## Mental Model

> "A junior Solutions Architect who reads your repo, tracks progress toward first payroll and webhooks, and tells you exactly what to do next — without touching your code."

The agent owns progress tracking. You own the code.
