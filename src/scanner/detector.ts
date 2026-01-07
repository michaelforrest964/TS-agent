import * as fs from 'fs';
import * as path from 'path';
import { glob } from 'glob';
import { DetectedSignals } from '../state/types';
import { PATTERNS, EXCLUDE_PATTERNS, WEBHOOK_EVENT_TYPES } from './patterns';

/**
 * Repository scanner that detects Gusto API usage signals
 */
export class RepositoryDetector {
  private workingDir: string;

  constructor(workingDir: string = process.cwd()) {
    this.workingDir = workingDir;
  }

  async scan(): Promise<DetectedSignals> {
    const runtime = await this.detectRuntime();
    const files = await this.getRelevantFiles();

    const signals: DetectedSignals = {
      runtime,
      usesSDK: false,
      hasGustoEnvVars: false,
      hasAuthCode: false,
      hasCreateCompanyCall: false,
      hasCompanyUUID: false,
      hasCreateEmployeeCall: false,
      hasCreateCompensationCall: false,
      hasEmployeeUUID: false,
      hasCreatePayScheduleCall: false,
      hasRunPayrollCall: false,
      hasPayrollSuccess: false,
      hasWebhookRegistration: false,
      hasWebhookHandler: false,
      hasWebhookEvents: [],
      hasWebhookTest: false,
      files: {
        auth: [],
        company: [],
        employee: [],
        payroll: [],
        webhooks: [],
      },
    };

    for (const file of files) {
      try {
        const content = fs.readFileSync(file, 'utf-8');
        this.scanFileForSignals(file, content, signals);
      } catch (error) {
        // Skip files that can't be read
        continue;
      }
    }

    return signals;
  }

  private async detectRuntime(): Promise<DetectedSignals['runtime']> {
    const hasPackageJson = fs.existsSync(
      path.join(this.workingDir, 'package.json')
    );
    const hasTsConfig = fs.existsSync(
      path.join(this.workingDir, 'tsconfig.json')
    );
    const hasRequirementsTxt = fs.existsSync(
      path.join(this.workingDir, 'requirements.txt')
    );
    const hasGemfile = fs.existsSync(path.join(this.workingDir, 'Gemfile'));

    if (hasTsConfig) return 'typescript';
    if (hasPackageJson) return 'javascript';
    if (hasRequirementsTxt) return 'python';
    if (hasGemfile) return 'ruby';

    return 'unknown';
  }

  private async getRelevantFiles(): Promise<string[]> {
    const patterns = [
      '**/*.ts',
      '**/*.tsx',
      '**/*.js',
      '**/*.jsx',
      '**/*.py',
      '**/*.rb',
      '**/.env*',
      '**/env',
    ];

    const allFiles: string[] = [];

    for (const pattern of patterns) {
      const matches = await glob(pattern, {
        cwd: this.workingDir,
        ignore: EXCLUDE_PATTERNS,
        absolute: true,
      });
      allFiles.push(...matches);
    }

    return [...new Set(allFiles)];
  }

  private scanFileForSignals(
    filePath: string,
    content: string,
    signals: DetectedSignals
  ): void {
    const relativePath = path.relative(this.workingDir, filePath);

    // SDK detection
    if (
      PATTERNS.SDK_IMPORT_TS.test(content) ||
      PATTERNS.SDK_IMPORT_JS.test(content) ||
      PATTERNS.SDK_IMPORT_PY.test(content) ||
      PATTERNS.SDK_IMPORT_RUBY.test(content)
    ) {
      signals.usesSDK = true;
    }

    // Auth signals
    if (
      PATTERNS.ENV_CLIENT_ID.test(content) &&
      PATTERNS.ENV_CLIENT_SECRET.test(content)
    ) {
      signals.hasGustoEnvVars = true;
      signals.files.auth?.push(relativePath);
    }

    if (
      PATTERNS.OAUTH_INIT.test(content) ||
      PATTERNS.AUTH_HEADER.test(content)
    ) {
      signals.hasAuthCode = true;
      if (!signals.files.auth?.includes(relativePath)) {
        signals.files.auth?.push(relativePath);
      }
    }

    // Company signals
    if (PATTERNS.CREATE_COMPANY.test(content)) {
      signals.hasCreateCompanyCall = true;
      signals.files.company?.push(relativePath);
    }

    if (PATTERNS.COMPANY_UUID.test(content)) {
      signals.hasCompanyUUID = true;
    }

    // Employee signals
    if (PATTERNS.CREATE_EMPLOYEE.test(content)) {
      signals.hasCreateEmployeeCall = true;
      signals.files.employee?.push(relativePath);
    }

    if (PATTERNS.CREATE_COMPENSATION.test(content)) {
      signals.hasCreateCompensationCall = true;
      if (!signals.files.employee?.includes(relativePath)) {
        signals.files.employee?.push(relativePath);
      }
    }

    if (PATTERNS.EMPLOYEE_UUID.test(content)) {
      signals.hasEmployeeUUID = true;
    }

    // Payroll signals
    if (PATTERNS.CREATE_PAY_SCHEDULE.test(content)) {
      signals.hasCreatePayScheduleCall = true;
      signals.files.payroll?.push(relativePath);
    }

    if (PATTERNS.RUN_PAYROLL.test(content)) {
      signals.hasRunPayrollCall = true;
      if (!signals.files.payroll?.includes(relativePath)) {
        signals.files.payroll?.push(relativePath);
      }
    }

    if (PATTERNS.PAYROLL_SUCCESS.test(content)) {
      signals.hasPayrollSuccess = true;
    }

    // Webhook signals
    if (PATTERNS.WEBHOOK_REGISTER.test(content)) {
      signals.hasWebhookRegistration = true;
      signals.files.webhooks?.push(relativePath);
    }

    if (PATTERNS.WEBHOOK_HANDLER.test(content)) {
      signals.hasWebhookHandler = true;
      if (!signals.files.webhooks?.includes(relativePath)) {
        signals.files.webhooks?.push(relativePath);
      }
    }

    if (PATTERNS.WEBHOOK_TEST.test(content)) {
      signals.hasWebhookTest = true;
    }

    // Detect specific webhook events
    for (const eventType of WEBHOOK_EVENT_TYPES) {
      if (content.includes(eventType)) {
        if (!signals.hasWebhookEvents.includes(eventType)) {
          signals.hasWebhookEvents.push(eventType);
        }
      }
    }
  }
}
