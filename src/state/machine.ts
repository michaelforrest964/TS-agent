import { IntegrationState, StateDefinition, DetectedSignals } from './types';

/**
 * State machine definition with explicit requirements for each state
 */
export const STATE_DEFINITIONS: Record<IntegrationState, StateDefinition> = {
  [IntegrationState.INIT]: {
    state: IntegrationState.INIT,
    description: 'Project initialized, ready to configure authentication',
    requirements: [],
    nextAction: 'Configure Gusto API credentials (Client ID, Client Secret) in environment variables',
    targetState: IntegrationState.AUTH_CONFIGURED,
  },

  [IntegrationState.AUTH_CONFIGURED]: {
    state: IntegrationState.AUTH_CONFIGURED,
    description: 'API credentials configured',
    requirements: [
      {
        name: 'env_vars',
        description: 'GUSTO_CLIENT_ID and GUSTO_CLIENT_SECRET present',
        check: (signals) => signals.hasGustoEnvVars,
      },
      {
        name: 'auth_code',
        description: 'OAuth or auth initialization code present',
        check: (signals) => signals.hasAuthCode,
      },
    ],
    nextAction: 'Create a company in sandbox using createCompany API',
    targetState: IntegrationState.COMPANY_ONBOARDED,
  },

  [IntegrationState.COMPANY_ONBOARDED]: {
    state: IntegrationState.COMPANY_ONBOARDED,
    description: 'Company created in sandbox',
    requirements: [
      {
        name: 'create_company',
        description: 'createCompany call present in codebase',
        check: (signals) => signals.hasCreateCompanyCall,
      },
      {
        name: 'company_uuid',
        description: 'Company UUID stored or referenced',
        check: (signals) => signals.hasCompanyUUID,
      },
    ],
    nextAction: 'Create at least one employee using createEmployee and addCompensation',
    targetState: IntegrationState.EMPLOYEE_CREATED,
  },

  [IntegrationState.EMPLOYEE_CREATED]: {
    state: IntegrationState.EMPLOYEE_CREATED,
    description: 'At least one employee created with compensation',
    requirements: [
      {
        name: 'create_employee',
        description: 'createEmployee call present',
        check: (signals) => signals.hasCreateEmployeeCall,
      },
      {
        name: 'compensation',
        description: 'Compensation configured for employee',
        check: (signals) => signals.hasCreateCompensationCall,
      },
      {
        name: 'employee_uuid',
        description: 'Employee UUID stored or referenced',
        check: (signals) => signals.hasEmployeeUUID,
      },
    ],
    nextAction: 'Create a pay schedule using createPaySchedule',
    targetState: IntegrationState.PAYROLL_CONFIGURED,
  },

  [IntegrationState.PAYROLL_CONFIGURED]: {
    state: IntegrationState.PAYROLL_CONFIGURED,
    description: 'Pay schedule created, ready to run payroll',
    requirements: [
      {
        name: 'pay_schedule',
        description: 'Pay schedule created',
        check: (signals) => signals.hasCreatePayScheduleCall,
      },
    ],
    nextAction: 'Run your first payroll using runPayroll or submitPayroll',
    targetState: IntegrationState.PAYROLL_RUN_SUCCESS,
  },

  [IntegrationState.PAYROLL_RUN_SUCCESS]: {
    state: IntegrationState.PAYROLL_RUN_SUCCESS,
    description: 'First payroll run completed successfully',
    requirements: [
      {
        name: 'run_payroll',
        description: 'Payroll run code present',
        check: (signals) => signals.hasRunPayrollCall,
      },
      {
        name: 'payroll_success',
        description: 'Evidence of successful payroll completion',
        check: (signals) => signals.hasPayrollSuccess,
      },
    ],
    nextAction: 'Configure webhooks to receive payroll and employee events',
    targetState: IntegrationState.WEBHOOKS_CONFIGURED,
  },

  [IntegrationState.WEBHOOKS_CONFIGURED]: {
    state: IntegrationState.WEBHOOKS_CONFIGURED,
    description: 'Webhooks registered and tested',
    requirements: [
      {
        name: 'webhook_registration',
        description: 'Webhook registration code present',
        check: (signals) => signals.hasWebhookRegistration,
      },
      {
        name: 'webhook_handler',
        description: 'At least one webhook handler implemented',
        check: (signals) => signals.hasWebhookHandler,
      },
      {
        name: 'webhook_test',
        description: 'Evidence of webhook testing or successful receipt',
        check: (signals) => signals.hasWebhookTest,
      },
    ],
    nextAction: 'Integration complete! Monitor webhooks and production readiness.',
    targetState: null,
  },
};

/**
 * Evaluate which state the integration should be in based on detected signals
 */
export function evaluateState(signals: DetectedSignals): IntegrationState {
  // Work backwards from most advanced state
  const stateOrder = [
    IntegrationState.WEBHOOKS_CONFIGURED,
    IntegrationState.PAYROLL_RUN_SUCCESS,
    IntegrationState.PAYROLL_CONFIGURED,
    IntegrationState.EMPLOYEE_CREATED,
    IntegrationState.COMPANY_ONBOARDED,
    IntegrationState.AUTH_CONFIGURED,
    IntegrationState.INIT,
  ];

  for (const state of stateOrder) {
    const definition = STATE_DEFINITIONS[state];
    const allRequirementsMet = definition.requirements.every((req) =>
      req.check(signals)
    );

    if (allRequirementsMet) {
      return state;
    }
  }

  return IntegrationState.INIT;
}

/**
 * Get blockers preventing transition to next state
 */
export function getBlockers(
  currentState: IntegrationState,
  signals: DetectedSignals
): string[] {
  const definition = STATE_DEFINITIONS[currentState];
  if (!definition.targetState) {
    return [];
  }

  const nextDefinition = STATE_DEFINITIONS[definition.targetState];
  const blockers: string[] = [];

  for (const req of nextDefinition.requirements) {
    if (!req.check(signals)) {
      blockers.push(req.description);
    }
  }

  return blockers;
}
