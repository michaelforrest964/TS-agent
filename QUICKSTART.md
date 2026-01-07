# Quick Start Guide

Get from zero to your first Gusto payroll run in minutes with gusto-agent.

## Prerequisites

- Node.js 18+
- A Gusto sandbox account
- Your Gusto API credentials ([Get them here](https://dev.gusto.com/accounts/api))

## Installation

```bash
npm install -g gusto-agent
```

Or use locally in your project:

```bash
npm install --save-dev gusto-agent
```

## Step 1: Initialize

In your project directory:

```bash
gusto-agent init
```

This creates `.gusto-agent/state.json` to track your progress.

## Step 2: Check Status

```bash
gusto-agent status
```

You'll see:
```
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
```

## Step 3: Get Recommendations

```bash
gusto-agent check
```

The agent will:
1. Scan your codebase
2. Detect what's missing
3. Generate code patches
4. Tell you exactly what to do next

Example output:
```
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

--- /dev/null
+++ .env
+ GUSTO_CLIENT_ID=your_client_id_here
+ GUSTO_CLIENT_SECRET=your_client_secret_here
```

## Step 4: Follow the Path

The agent guides you through:

1. **AUTH_CONFIGURED**: Set up credentials and OAuth
2. **COMPANY_ONBOARDED**: Create a test company
3. **EMPLOYEE_CREATED**: Add employees with compensation
4. **PAYROLL_CONFIGURED**: Set up pay schedule
5. **PAYROLL_RUN_SUCCESS**: Run your first payroll
6. **WEBHOOKS_CONFIGURED**: Handle payroll events

At each step:
1. Apply the suggested code (review and adapt it)
2. Run `gusto-agent check` again
3. Get the next recommendation

## Step 5: Verify Progress

After making changes:

```bash
gusto-agent check
```

The agent automatically:
- Detects your progress
- Advances the state if requirements are met
- Shows new recommendations

```
   State updated to: AUTH_CONFIGURED
   ✅ State updated!

Next action: Create a company in sandbox using createCompany API
```

## Complete Example

Here's a full workflow:

```bash
# Initialize
gusto-agent init

# Get first recommendation
gusto-agent check
# Agent says: Add environment variables

# Add .env file with credentials
echo "GUSTO_CLIENT_ID=your_id" > .env
echo "GUSTO_CLIENT_SECRET=your_secret" >> .env

# Check again
gusto-agent check
# Agent says: Set up OAuth

# Add auth code (from agent's suggestion)
# Create src/gusto/auth.ts with OAuth setup

# Check again
gusto-agent check
# State advances to: AUTH_CONFIGURED
# Agent says: Create a company

# Add company creation code
# Create src/gusto/company.ts

# Continue this pattern...
gusto-agent check  # Employee
gusto-agent check  # Payroll
gusto-agent check  # Webhooks

# Eventually:
🎉 Integration Complete!
```

## Tips

### The Agent Drives Progress

You don't need to know what to ask. Just run `gusto-agent check` after each change.

### Review Code Suggestions

The agent provides templates. Adapt them to your codebase style and requirements.

### State is Explicit

Check `.gusto-agent/state.json` to see your progress at any time.

### Webhooks Are Important

The agent won't stop at payroll. It guides you through webhook setup to handle events like:
- `payroll_run.completed`
- `employee.updated`
- `company.updated`

### Use Examples

Check the `examples/` directory for sample projects at different stages.

## Common Issues

### "gusto-agent not initialized"

Run `gusto-agent init` first.

### "No state file found"

Make sure you're in the project root directory where `.gusto-agent/` was created.

### State not advancing

The agent needs evidence in your code. Make sure you've:
- Added the suggested code
- Saved the files
- Run `gusto-agent check` again

### Want to reset?

Delete `.gusto-agent/state.json` and run `gusto-agent init` again.

## Next Steps

Once you reach `WEBHOOKS_CONFIGURED`:

1. **Test in sandbox**: Verify your integration works end-to-end
2. **Review security**: Check credential management, webhook signature verification
3. **Add error handling**: The templates are minimal—enhance them
4. **Production checklist**: Rate limiting, logging, monitoring

## Getting Help

- Check the [README](README.md) for full documentation
- Read [ARCHITECTURE.md](ARCHITECTURE.md) to understand how it works
- Review the [examples](examples/) for reference implementations
- File issues at [github.com/yourorg/gusto-agent](https://github.com/yourorg/gusto-agent)

## Mental Model

Think of gusto-agent as a junior Solutions Architect:
- Knows the integration path
- Reads your code
- Identifies gaps
- Recommends fixes
- Tracks progress

You stay in control of the code. The agent provides guidance.
