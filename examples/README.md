# Examples

This directory contains example repositories showing how gusto-agent works at different stages of integration.

## Example Repositories

### 1. `fresh-start/`
A brand new project with no Gusto integration.

**State**: INIT

**Run**:
```bash
cd fresh-start
gusto-agent init
gusto-agent check
```

**Agent will suggest**:
- Adding environment variables
- Setting up OAuth

---

### 2. `auth-configured/`
Project with authentication set up but no API calls.

**State**: AUTH_CONFIGURED

**Contains**:
- `.env` with credentials
- Basic SDK initialization

**Run**:
```bash
cd auth-configured
gusto-agent check
```

**Agent will suggest**:
- Creating a company

---

### 3. `company-onboarded/`
Project with company creation code.

**State**: COMPANY_ONBOARDED

**Contains**:
- Auth setup
- `createCompany` implementation

**Agent will suggest**:
- Creating employees with compensation

---

### 4. `complete/`
Fully integrated project including webhooks.

**State**: WEBHOOKS_CONFIGURED

**Contains**:
- All API integrations
- Webhook handlers
- Testing setup

**Run**:
```bash
cd complete
gusto-agent check
```

**Agent will confirm**: Integration complete!

## Testing the Agent

You can use these examples to test gusto-agent behavior:

```bash
# Build the agent
npm run build

# Test on each example
cd examples/fresh-start
../../dist/cli/index.js init
../../dist/cli/index.js check

cd ../auth-configured
../../dist/cli/index.js init
../../dist/cli/index.js check

# etc.
```

## Creating Your Own Example

1. Copy `fresh-start/` as a template
2. Add Gusto API code progressively
3. Run `gusto-agent check` at each stage
4. Observe state transitions and recommendations
