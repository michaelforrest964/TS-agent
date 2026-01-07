/**
 * State machine types for Gusto integration progress tracking
 */

export enum IntegrationState {
  INIT = 'INIT',
  AUTH_CONFIGURED = 'AUTH_CONFIGURED',
  COMPANY_ONBOARDED = 'COMPANY_ONBOARDED',
  EMPLOYEE_CREATED = 'EMPLOYEE_CREATED',
  PAYROLL_CONFIGURED = 'PAYROLL_CONFIGURED',
  PAYROLL_RUN_SUCCESS = 'PAYROLL_RUN_SUCCESS',
  WEBHOOKS_CONFIGURED = 'WEBHOOKS_CONFIGURED',
}

export interface StateMetadata {
  state: IntegrationState;
  timestamp: string;
  lastCheck?: string;
  evidence: Record<string, boolean>;
  blockers: string[];
  runtime?: 'typescript' | 'javascript' | 'python' | 'ruby' | 'unknown';
  usesSDK?: boolean;
}

export interface StateRequirement {
  name: string;
  description: string;
  check: (signals: DetectedSignals) => boolean;
}

export interface StateDefinition {
  state: IntegrationState;
  description: string;
  requirements: StateRequirement[];
  nextAction: string;
  targetState: IntegrationState | null;
}

export interface DetectedSignals {
  // Language & SDK
  runtime: 'typescript' | 'javascript' | 'python' | 'ruby' | 'unknown';
  usesSDK: boolean;

  // Auth
  hasGustoEnvVars: boolean;
  hasAuthCode: boolean;

  // Company
  hasCreateCompanyCall: boolean;
  hasCompanyUUID: boolean;

  // Employee
  hasCreateEmployeeCall: boolean;
  hasCreateCompensationCall: boolean;
  hasEmployeeUUID: boolean;

  // Payroll
  hasCreatePayScheduleCall: boolean;
  hasRunPayrollCall: boolean;
  hasPayrollSuccess: boolean;

  // Webhooks
  hasWebhookRegistration: boolean;
  hasWebhookHandler: boolean;
  hasWebhookEvents: string[];
  hasWebhookTest: boolean;

  // File locations for evidence
  files: {
    auth?: string[];
    company?: string[];
    employee?: string[];
    payroll?: string[];
    webhooks?: string[];
  };
}

export interface PatchSuggestion {
  title: string;
  description: string;
  targetFile: string;
  diff: string;
  stateRequirement: string;
}
