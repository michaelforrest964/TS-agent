# Contributing to gusto-agent

Thank you for your interest in contributing to gusto-agent!

## Development Setup

```bash
# Clone the repository
git clone https://github.com/yourorg/gusto-agent.git
cd gusto-agent

# Install dependencies
npm install

# Build the project
npm run build

# Run locally
npm run dev init
npm run dev status
npm run dev check

# Lint
npm run lint
```

## Project Structure

See [ARCHITECTURE.md](ARCHITECTURE.md) for a detailed technical overview.

Key directories:
- `src/cli/`: Command implementations
- `src/state/`: State machine and persistence
- `src/scanner/`: Repository signal detection
- `src/patches/`: Code generation and diffs
- `src/mcp/`: MCP integration layer

## Architecture Principles

When contributing, please adhere to these core principles:

### 1. Explicit State Machine
- State must be stored in `.gusto-agent/state.json`
- Never infer state from chat history alone
- State transitions require code evidence

### 2. Read-Only Access
- Scanner reads files but never writes
- Patches are suggestions, not auto-applied
- Developer maintains full control

### 3. Agent-Driven Behavior
- Agent tells developer what to do next
- Don't wait for user questions
- `check` command is the core loop

## Adding New Features

### Adding a New State

1. **Update types** (`src/state/types.ts`):
```typescript
export enum IntegrationState {
  // ... existing states
  NEW_STATE = 'NEW_STATE',
}
```

2. **Define requirements** (`src/state/machine.ts`):
```typescript
[IntegrationState.NEW_STATE]: {
  state: IntegrationState.NEW_STATE,
  description: 'Description of what this state means',
  requirements: [
    {
      name: 'requirement_name',
      description: 'What must be present',
      check: (signals) => signals.hasRequirement,
    },
  ],
  nextAction: 'Tell developer what to do next',
  targetState: IntegrationState.NEXT_STATE,
}
```

3. **Add detection patterns** (`src/scanner/patterns.ts`):
```typescript
export const PATTERNS = {
  // ... existing patterns
  NEW_REQUIREMENT: /pattern.*to.*match/i,
};
```

4. **Update detector** (`src/scanner/detector.ts`):
```typescript
if (PATTERNS.NEW_REQUIREMENT.test(content)) {
  signals.hasRequirement = true;
  signals.files.category?.push(relativePath);
}
```

5. **Create template** (`src/patches/templates.ts`):
```typescript
export const TEMPLATES = {
  typescript: {
    // ... existing templates
    newFeature: `// Code template for new feature`,
  },
};
```

6. **Generate patches** (`src/patches/generator.ts`):
```typescript
if (currentState === IntegrationState.PREVIOUS_STATE && !signals.hasRequirement) {
  patches.push(this.generateNewFeaturePatch(signals.runtime));
}
```

### Adding Language Support

1. **Add runtime type** (`src/state/types.ts`):
```typescript
runtime: 'typescript' | 'javascript' | 'python' | 'ruby' | 'go'
```

2. **Add detection** (`src/scanner/detector.ts`):
```typescript
const hasGoMod = fs.existsSync(path.join(this.workingDir, 'go.mod'));
if (hasGoMod) return 'go';
```

3. **Add patterns** (`src/scanner/patterns.ts`):
```typescript
SDK_IMPORT_GO: /import\s+"github\.com\/gusto\/gusto-go"/,
```

4. **Add templates** (`src/patches/templates.ts`):
```typescript
go: {
  auth: `// Go auth code`,
  company: `// Go company code`,
  // ... etc
}
```

### Integrating Real MCP

Replace stubs in `src/mcp/client.ts`:

```typescript
export class MCPClient {
  async findEndpoint(functionality: string): Promise<EndpointInfo | null> {
    // Replace stub with actual MCP call
    const result = await callMCPTool('mcp__gusto-payroll__find_endpoint', {
      functionality,
    });
    return result;
  }
}
```

## Code Style

- Use TypeScript strict mode
- Prefer explicit types over `any`
- Use descriptive variable names
- Add comments for complex logic
- Follow existing file structure

## Testing

### Manual Testing

Use the provided examples:

```bash
npm run build

# Test fresh start
cd examples/fresh-start
../../dist/cli/index.js init
../../dist/cli/index.js check

# Test auth configured
cd ../auth-configured
../../dist/cli/index.js init
../../dist/cli/index.js check

# Test complete
cd ../complete
../../dist/cli/index.js init
../../dist/cli/index.js check
```

### Future: Automated Tests

We welcome contributions for:
- Unit tests for state machine logic
- Unit tests for signal detection
- Integration tests for CLI commands
- E2E tests with example repositories

Testing framework: Jest (already in package.json)

## Documentation

When adding features:
- Update README.md with user-facing changes
- Update ARCHITECTURE.md with technical details
- Add examples if introducing new patterns
- Update QUICKSTART.md if changing workflows

## Pull Request Process

1. **Fork** the repository
2. **Create a branch** for your feature (`git checkout -b feature/amazing-feature`)
3. **Make changes** following the architecture principles
4. **Test** your changes with the examples
5. **Commit** with clear messages
6. **Push** to your fork
7. **Open a PR** with:
   - Clear description of changes
   - Why the change is needed
   - How you tested it
   - Any breaking changes

## Commit Messages

Follow conventional commits:

```
feat: add support for Go language
fix: correct webhook signature verification
docs: update README with new examples
refactor: simplify state evaluation logic
test: add unit tests for scanner
```

## What We're Looking For

High-priority contributions:

1. **Test Coverage**: Unit and integration tests
2. **Language Support**: Python, Ruby, Go templates
3. **MCP Integration**: Production MCP client
4. **AST Parsing**: Upgrade from regex to AST
5. **Better Diffs**: Smarter patch generation
6. **Interactive Mode**: Guide through OAuth flow
7. **CI Integration**: GitHub Actions support

## Questions?

Open an issue for:
- Feature requests
- Bug reports
- Architecture questions
- Documentation improvements

## Code of Conduct

Be respectful, constructive, and collaborative. We're building a tool to help developers—let's make it great together.

## License

By contributing, you agree that your contributions will be licensed under the MIT License.
