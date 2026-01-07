/**
 * Regex patterns for detecting Gusto API usage in codebases
 */

export const PATTERNS = {
  // SDK imports
  SDK_IMPORT_TS: /import.*from\s+['"]@gusto\/sdk['"]/,
  SDK_IMPORT_JS: /require\s*\(\s*['"]@gusto\/sdk['"]\s*\)/,
  SDK_IMPORT_PY: /from\s+gusto_sdk\s+import|import\s+gusto_sdk/,
  SDK_IMPORT_RUBY: /require\s+['"]gusto_sdk['"]/,

  // Environment variables
  ENV_CLIENT_ID: /GUSTO_CLIENT_ID|process\.env\s*\.\s*GUSTO_CLIENT_ID|ENV\[['"]GUSTO_CLIENT_ID['"]\]/i,
  ENV_CLIENT_SECRET: /GUSTO_CLIENT_SECRET|process\.env\s*\.\s*GUSTO_CLIENT_SECRET|ENV\[['"]GUSTO_CLIENT_SECRET['"]\]/i,
  ENV_API_TOKEN: /GUSTO_API_TOKEN|GUSTO_TOKEN|process\.env\s*\.\s*GUSTO.*TOKEN/i,

  // Auth patterns
  OAUTH_INIT: /oauth|authorize|getAccessToken|refreshToken/i,
  AUTH_HEADER: /Authorization.*Bearer|headers.*authorization/i,

  // Company operations
  CREATE_COMPANY: /createCompany|create_company|companies\.create|POST.*\/v1\/companies/i,
  COMPANY_UUID: /company_uuid|companyUuid|company_id|companyId/,
  GET_COMPANY: /getCompany|get_company|companies\.get|GET.*\/v1\/companies/i,

  // Employee operations
  CREATE_EMPLOYEE: /createEmployee|create_employee|employees\.create|POST.*\/v1\/employees/i,
  EMPLOYEE_UUID: /employee_uuid|employeeUuid|employee_id|employeeId/,
  CREATE_COMPENSATION: /createCompensation|create_compensation|compensations\.create|POST.*\/compensations/i,

  // Payroll operations
  CREATE_PAY_SCHEDULE: /createPaySchedule|create_pay_schedule|pay_schedules\.create|POST.*\/pay_schedules/i,
  RUN_PAYROLL: /runPayroll|run_payroll|submitPayroll|submit_payroll|POST.*\/payrolls.*\/submit/i,
  PAYROLL_UUID: /payroll_uuid|payrollUuid|payroll_id|payrollId/,
  PAYROLL_SUCCESS: /payroll.*success|payroll.*completed|payroll.*approved/i,

  // Webhook patterns
  WEBHOOK_REGISTER: /webhook.*register|registerWebhook|create.*webhook|POST.*\/webhooks/i,
  WEBHOOK_HANDLER: /webhook.*handler|handleWebhook|onWebhook|\/webhook|webhooks?\/|app\.post.*webhook/i,
  WEBHOOK_EVENTS: /payroll_run\.completed|employee\.updated|company\.updated|webhook.*event/i,
  WEBHOOK_SIGNATURE: /webhook.*signature|verify.*webhook|x-gusto-signature/i,
  WEBHOOK_TEST: /webhook.*test|test.*webhook|trigger.*webhook/i,

  // File patterns to scan
  TYPESCRIPT_FILES: /\.(ts|tsx)$/,
  JAVASCRIPT_FILES: /\.(js|jsx|mjs|cjs)$/,
  PYTHON_FILES: /\.py$/,
  RUBY_FILES: /\.rb$/,
  ENV_FILES: /\.env/,
};

export const WEBHOOK_EVENT_TYPES = [
  'payroll_run.completed',
  'payroll_run.approved',
  'employee.created',
  'employee.updated',
  'employee.terminated',
  'company.updated',
  'company.created',
];

/**
 * Files to exclude from scanning
 */
export const EXCLUDE_PATTERNS = [
  'node_modules',
  'dist',
  'build',
  '.git',
  'coverage',
  '.next',
  '.nuxt',
  'out',
  'vendor',
  '__pycache__',
  '.pytest_cache',
  'venv',
  '.venv',
  'env',
];
