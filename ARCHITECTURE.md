# gusto-agent Architecture

## Design Philosophy

gusto-agent is built on three non-negotiable constraints:

### 1. Explicit State Machine

**Why**: Chat history is unreliable for tracking concrete integration milestones. State must be durable and queryable.

**How**:
- All state lives in `.gusto-agent/state.json`
- State transitions are explicit and evidence-based
- The agent evaluates state from detected signals, not assumptions

**Implementation**:
```typescript
// State is a first-class entity
export enum IntegrationState {
  INIT,
  AUTH_CONFIGURED,
  COMPANY_ONBOARDED,
  EMPLOYEE_CREATED,
  PAYROLL_CONFIGURED,
  PAYROLL_RUN_SUCCESS,
  WEBHOOKS_CONFIGURED,
}

// Each state has explicit requirements
export interface StateDefinition {
  requirements: StateRequirement[];
  nextAction: string;
  targetState: IntegrationState | null;
}
```

### 2. Read-Only Codebase Access

**Why**: Developers must maintain full control. Auto-editing creates trust issues and hidden bugs.

**How**:
- Repository scanner reads files but never writes
- Recommendations are presented as diffs
- Human reviews and applies changes

**Implementation**:
```typescript
// Scanner only reads
export class RepositoryDetector {
  async scan(): Promise<DetectedSignals> {
    const files = await this.getRelevantFiles();
    for (const file of files) {
      const content = fs.readFileSync(file, 'utf-8');
      this.scanFileForSignals(file, content, signals);
    }
    return signals;
  }
}

// Generator creates patches, doesn't apply them
export class PatchGenerator {
  generatePatches(): PatchSuggestion[] {
    return patches; // User applies manually
  }
}
```

### 3. Agent Decides Next Step

**Why**: Developers shouldn't need to know what to ask. The agent should drive progress.

**How**:
- Agent scans on every `check` command
- Compares detected signals against state requirements
- Recommends specific, actionable next steps
- Generates code patches when appropriate

**Implementation**:
```typescript
// Agent evaluates state from evidence
export function evaluateState(signals: DetectedSignals): IntegrationState {
  // Work backwards from most advanced state
  for (const state of stateOrder) {
    if (allRequirementsMet(state, signals)) {
      return state;
    }
  }
  return IntegrationState.INIT;
}

// Agent identifies blockers
export function getBlockers(
  currentState: IntegrationState,
  signals: DetectedSignals
): string[] {
  const nextState = getTargetState(currentState);
  return nextState.requirements.filter(req => !req.check(signals));
}
```

## Architecture Layers

```
┌─────────────────────────────────────────┐
│           CLI Commands                  │
│   (init, status, check)                 │
└─────────────┬───────────────────────────┘
              │
┌─────────────▼───────────────────────────┐
│       State Management                  │
│  • State Machine                        │
│  • State Persistence                    │
│  • State Evaluation                     │
└─────────────┬───────────────────────────┘
              │
┌─────────────▼───────────────────────────┐
│     Repository Analysis                 │
│  • Signal Detection                     │
│  • Pattern Matching                     │
│  • File Scanning                        │
└─────────────┬───────────────────────────┘
              │
┌─────────────▼───────────────────────────┐
│    Recommendation Engine                │
│  • Blocker Detection                    │
│  • Patch Generation                     │
│  • Code Templates                       │
└─────────────┬───────────────────────────┘
              │
┌─────────────▼───────────────────────────┐
│       MCP Integration                   │
│  • API Endpoint Lookup                  │
│  • Code Generation                      │
│  • Documentation                        │
└─────────────────────────────────────────┘
```

## Core Components

### State Machine (`state/machine.ts`)

Defines the integration journey as a finite state machine.

**Key Functions**:
- `evaluateState(signals)`: Determines current state from evidence
- `getBlockers(state, signals)`: Identifies missing requirements
- `STATE_DEFINITIONS`: Maps states to requirements and actions

**State Transitions**:
```
INIT
  requirements: []
  next: Configure auth
  ↓
AUTH_CONFIGURED
  requirements: [env_vars, auth_code]
  next: Create company
  ↓
COMPANY_ONBOARDED
  requirements: [create_company, company_uuid]
  next: Create employee
  ↓
...
```

### Repository Detector (`scanner/detector.ts`)

Scans the codebase for Gusto API usage signals.

**Detection Strategy**:
1. Identify relevant files (`.ts`, `.js`, `.py`, `.rb`, `.env`)
2. Exclude build artifacts and dependencies
3. Apply regex patterns to detect API usage
4. Aggregate signals into evidence structure

**Detected Signals**:
- Runtime and SDK usage
- Environment variables
- API calls (createCompany, createEmployee, etc.)
- UUID storage patterns
- Webhook handlers and registration
- Webhook event types

### Patch Generator (`patches/generator.ts`)

Creates code suggestions based on missing requirements.

**Generation Logic**:
1. Identify current state and blockers
2. Select appropriate code template
3. Format as unified diff
4. Include plain-English explanation
5. Link to state requirement

**Template Structure**:
```typescript
TEMPLATES = {
  typescript: {
    auth: '...',      // OAuth setup
    company: '...',   // createCompany
    employee: '...',  // createEmployee + compensation
    payroll: '...',   // pay schedule + runPayroll
    webhooks: '...',  // registration + handlers
  }
}
```

### MCP Client (`mcp/client.ts`)

Interfaces with Model Context Protocol for API grounding.

**Purpose**: Ensure agent never invents API details
**Methods**:
- `findEndpoint(functionality)`: Locate API endpoints
- `getWebhookEvents()`: Fetch webhook specifications
- `generateCode(operation)`: Get SDK examples
- `getGuide(query)`: Retrieve implementation guides

**Note**: Currently stubbed with placeholder data. Production version would connect to actual MCP tools.

## CLI Commands

### `init`

1. Check if already initialized
2. Scan repository to detect runtime
3. Create `.gusto-agent/state.json` with INIT state
4. Print next steps

### `status`

1. Load state from disk
2. Display current state and description
3. Show progress through state machine
4. Print next action
5. List blockers if any

### `check`

1. Scan repository for signals
2. Evaluate actual state from evidence
3. Compare to recorded state
4. Update state if advancement detected
5. Identify blockers for next state
6. Generate code patches for missing pieces
7. Print recommendations

**This is the core agentic loop.**

## Signal Detection Details

### Pattern Matching

Uses regex to detect:
- SDK imports: `import { Gusto } from '@gusto/sdk'`
- API calls: `createCompany`, `runPayroll`, etc.
- Environment vars: `process.env.GUSTO_CLIENT_ID`
- Webhooks: `webhook.*register`, `app.post('/webhook')`

### Evidence Aggregation

Signals are collected into a structured object:

```typescript
interface DetectedSignals {
  // Capabilities
  runtime: 'typescript' | 'javascript' | 'python' | 'ruby';
  usesSDK: boolean;

  // Requirements (booleans)
  hasGustoEnvVars: boolean;
  hasAuthCode: boolean;
  hasCreateCompanyCall: boolean;
  // ... etc

  // Context (for recommendations)
  files: {
    auth: string[];
    company: string[];
    employee: string[];
    payroll: string[];
    webhooks: string[];
  };
}
```

### State Evaluation Logic

Work backwards from most advanced state:

```typescript
for (const state of [WEBHOOKS_CONFIGURED, ..., INIT]) {
  if (allRequirementsMet(state)) {
    return state;
  }
}
```

This ensures the agent always places you in the most advanced state supported by evidence.

## Webhook Integration

Webhooks are a first-class concern.

### Detection

- Webhook registration code: `gusto.webhooks.create(...)`
- Handler functions: `app.post('/webhook', ...)`
- Event types: `payroll_run.completed`, etc.
- Signature verification: `x-gusto-signature`
- Testing evidence: test files or logs

### Requirements for WEBHOOKS_CONFIGURED

1. Webhook registration code present
2. At least one handler implemented
3. Evidence of successful test

### Generated Code

Webhook patch includes:
- Registration with key event types
- Express handler with signature verification
- Event type switch statement
- Security best practices

## Design Decisions

### Why Not Agents as Planners?

**Decision**: No tree search, no multi-agent planning.

**Reason**:
- Over-engineering for this use case
- State machine is sufficient and explicit
- Simpler to debug and maintain

### Why Diffs Instead of Direct Edits?

**Decision**: Present patches, don't apply them.

**Reason**:
- Developer maintains control
- No risk of clobbering existing code
- Clear review process
- Respects codebase conventions

### Why Explicit State File?

**Decision**: Store state in `.gusto-agent/state.json`.

**Reason**:
- Durable across sessions
- Queryable without parsing code
- Clear source of truth
- Supports CI integration

### Why Read-Only Scanning?

**Decision**: Only read files, never write.

**Reason**:
- Trust and safety
- No accidental damage
- Predictable behavior
- Aligns with "assistant" model

## Extension Points

### Adding New States

1. Add to `IntegrationState` enum
2. Define requirements in `STATE_DEFINITIONS`
3. Add detection patterns in `scanner/patterns.ts`
4. Update detector logic in `scanner/detector.ts`
5. Add code template in `patches/templates.ts`

### Supporting New Languages

1. Add runtime to `DetectedSignals['runtime']`
2. Add detection patterns for imports/syntax
3. Add code templates for that language
4. Update patch generator

### Integrating Real MCP

Replace stubs in `mcp/client.ts` with actual MCP tool calls:

```typescript
async findEndpoint(functionality: string): Promise<EndpointInfo> {
  // Call actual MCP tool
  const result = await mcpTool('mcp__gusto-payroll__find_endpoint', {
    functionality,
  });
  return result;
}
```

## Testing Strategy

### Unit Tests

- State evaluation logic
- Signal detection patterns
- Patch generation

### Integration Tests

- Full scan of sample repositories
- State transitions through full journey
- Patch application and validation

### End-to-End Tests

- CLI command execution
- State file creation and updates
- Output formatting

## Future Enhancements

### Phase 2: Enhanced Detection

- Parse ASTs instead of regex
- Detect API call success/failure
- Track test coverage

### Phase 3: Interactive Mode

- Guide through OAuth flow
- Validate credentials
- Test API calls in sandbox

### Phase 4: Production Readiness

- Security scan
- Rate limiting checks
- Error handling review
- Production checklist

### Phase 5: CI Integration

- GitHub Action
- PR comments with progress
- Automated state updates

## Mental Model

> "A junior Solutions Architect who reads your repo, tracks progress toward first payroll and webhooks, and tells you exactly what to do next — without touching your code."

The agent:
- **Knows** the integration journey (state machine)
- **Observes** your codebase (scanner)
- **Evaluates** progress (state evaluation)
- **Recommends** next steps (patch generator)
- **Grounds** suggestions in API reality (MCP)

The developer:
- Owns the code
- Reviews recommendations
- Applies changes
- Runs the integration

This separation of concerns is fundamental to the architecture.
