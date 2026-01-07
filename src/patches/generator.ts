import { PatchSuggestion, DetectedSignals, IntegrationState } from '../state/types';
import { TEMPLATES } from './templates';

/**
 * Generates patch suggestions based on missing requirements
 */
export class PatchGenerator {
  generatePatches(
    currentState: IntegrationState,
    signals: DetectedSignals,
    blockers: string[]
  ): PatchSuggestion[] {
    const patches: PatchSuggestion[] = [];

    // Determine what's missing based on state and blockers
    if (currentState === IntegrationState.INIT) {
      if (!signals.hasGustoEnvVars) {
        patches.push(this.generateEnvPatch());
      }
      if (!signals.hasAuthCode) {
        patches.push(this.generateAuthPatch(signals.runtime));
      }
    }

    if (
      currentState === IntegrationState.AUTH_CONFIGURED &&
      !signals.hasCreateCompanyCall
    ) {
      patches.push(this.generateCompanyPatch(signals.runtime));
    }

    if (
      currentState === IntegrationState.COMPANY_ONBOARDED &&
      !signals.hasCreateEmployeeCall
    ) {
      patches.push(this.generateEmployeePatch(signals.runtime));
    }

    if (
      currentState === IntegrationState.EMPLOYEE_CREATED &&
      !signals.hasCreatePayScheduleCall
    ) {
      patches.push(this.generatePayrollPatch(signals.runtime));
    }

    if (
      currentState === IntegrationState.PAYROLL_RUN_SUCCESS &&
      !signals.hasWebhookRegistration
    ) {
      patches.push(this.generateWebhookPatch(signals.runtime));
    }

    return patches;
  }

  private generateEnvPatch(): PatchSuggestion {
    return {
      title: 'Add environment variables for Gusto API',
      description:
        'Create or update .env file with your Gusto sandbox credentials.\n' +
        'Get credentials from: https://dev.gusto.com/accounts/api',
      targetFile: '.env',
      diff: this.createDiff('.env', '', TEMPLATES.envTemplate),
      stateRequirement: 'AUTH_CONFIGURED',
    };
  }

  private generateAuthPatch(runtime: string): PatchSuggestion {
    const code =
      runtime === 'typescript' || runtime === 'javascript'
        ? TEMPLATES.typescript.auth
        : '// Add auth code for your runtime';

    return {
      title: 'Initialize Gusto SDK with OAuth',
      description:
        'Set up the Gusto SDK client and implement OAuth flow.\n' +
        'This establishes authentication with the Gusto API.',
      targetFile: 'src/gusto/auth.ts',
      diff: this.createDiff('src/gusto/auth.ts', '', code),
      stateRequirement: 'AUTH_CONFIGURED',
    };
  }

  private generateCompanyPatch(runtime: string): PatchSuggestion {
    const code =
      runtime === 'typescript' || runtime === 'javascript'
        ? TEMPLATES.typescript.company
        : '// Add company creation code';

    return {
      title: 'Create a company in sandbox',
      description:
        'Use createCompany API to set up a test company.\n' +
        'Store the returned company UUID for subsequent operations.',
      targetFile: 'src/gusto/company.ts',
      diff: this.createDiff('src/gusto/company.ts', '', code),
      stateRequirement: 'COMPANY_ONBOARDED',
    };
  }

  private generateEmployeePatch(runtime: string): PatchSuggestion {
    const code =
      runtime === 'typescript' || runtime === 'javascript'
        ? TEMPLATES.typescript.employee
        : '// Add employee creation code';

    return {
      title: 'Create employee with compensation',
      description:
        'Add at least one employee to your company and configure their compensation.\n' +
        'Required before running payroll.',
      targetFile: 'src/gusto/employee.ts',
      diff: this.createDiff('src/gusto/employee.ts', '', code),
      stateRequirement: 'EMPLOYEE_CREATED',
    };
  }

  private generatePayrollPatch(runtime: string): PatchSuggestion {
    const code =
      runtime === 'typescript' || runtime === 'javascript'
        ? TEMPLATES.typescript.payroll
        : '// Add payroll code';

    return {
      title: 'Set up pay schedule and run payroll',
      description:
        'Create a pay schedule and submit your first test payroll.\n' +
        'This is the core integration milestone.',
      targetFile: 'src/gusto/payroll.ts',
      diff: this.createDiff('src/gusto/payroll.ts', '', code),
      stateRequirement: 'PAYROLL_RUN_SUCCESS',
    };
  }

  private generateWebhookPatch(runtime: string): PatchSuggestion {
    const code =
      runtime === 'typescript' || runtime === 'javascript'
        ? TEMPLATES.typescript.webhooks
        : '// Add webhook code';

    return {
      title: 'Register and handle webhooks',
      description:
        'Set up webhook endpoint to receive events from Gusto.\n' +
        'Critical events: payroll_run.completed, employee.updated, company.updated\n' +
        'Includes signature verification for security.',
      targetFile: 'src/gusto/webhooks.ts',
      diff: this.createDiff('src/gusto/webhooks.ts', '', code),
      stateRequirement: 'WEBHOOKS_CONFIGURED',
    };
  }

  private createDiff(filename: string, oldContent: string, newContent: string): string {
    if (oldContent === '') {
      // New file
      const lines = newContent.split('\n');
      const diffLines = lines.map((line) => `+ ${line}`);
      return `--- /dev/null\n+++ ${filename}\n@@ -0,0 +1,${lines.length} @@\n${diffLines.join('\n')}`;
    }

    // For now, simple append (can be enhanced with proper diff algorithm)
    return `--- ${filename}\n+++ ${filename}\n@@ ... @@\n${newContent
      .split('\n')
      .map((line) => `+ ${line}`)
      .join('\n')}`;
  }
}
