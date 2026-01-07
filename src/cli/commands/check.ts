import chalk from 'chalk';
import ora from 'ora';
import { StatePersistence } from '../../state/persistence';
import { RepositoryDetector } from '../../scanner/detector';
import { evaluateState, getBlockers, STATE_DEFINITIONS } from '../../state/machine';
import { PatchGenerator } from '../../patches/generator';
import { IntegrationState } from '../../state/types';

/**
 * Check repository and provide recommendations
 */
export async function checkCommand(): Promise<void> {
  const persistence = new StatePersistence();

  if (!persistence.hasState()) {
    console.log(chalk.yellow('\n⚠️  gusto-agent not initialized.'));
    console.log('Run `gusto-agent init` to get started.\n');
    return;
  }

  const spinner = ora('Scanning repository...').start();

  try {
    // Scan repository
    const detector = new RepositoryDetector();
    const signals = await detector.scan();

    spinner.succeed('Repository scan complete');

    // Evaluate state
    console.log(chalk.bold('\n🔍 Analysis Results\n'));

    // Display detected signals
    displaySignals(signals);

    // Determine actual state based on evidence
    const detectedState = evaluateState(signals);
    const currentState = persistence.loadState()!;

    console.log(chalk.bold('\n📊 State Evaluation\n'));
    console.log(`   Current recorded state: ${chalk.blue(currentState.state)}`);
    console.log(`   Detected from codebase:  ${chalk.green(detectedState)}`);

    // Check if state should advance
    if (detectedState !== currentState.state) {
      console.log(
        chalk.yellow(
          '\n   ℹ️  Evidence suggests state should be updated to: ' + detectedState
        )
      );

      // Update state
      persistence.updateState({
        state: detectedState,
        lastCheck: new Date().toISOString(),
      });

      console.log(chalk.green('   ✅ State updated!\n'));
    } else {
      console.log(chalk.gray('\n   State is current.\n'));
    }

    // Get blockers for next state
    const blockers = getBlockers(detectedState, signals);

    if (blockers.length > 0) {
      console.log(chalk.bold('🚧 Blockers for next state:\n'));
      blockers.forEach((blocker) => {
        console.log(chalk.yellow(`   • ${blocker}`));
      });

      // Update blockers in state
      persistence.updateState({ blockers, lastCheck: new Date().toISOString() });
    } else {
      console.log(chalk.green('✅ No blockers detected!\n'));
      persistence.updateState({ blockers: [], lastCheck: new Date().toISOString() });
    }

    // Generate patches if needed
    if (detectedState !== IntegrationState.WEBHOOKS_CONFIGURED) {
      console.log(chalk.bold('\n💡 Recommendations\n'));

      const currentDef = STATE_DEFINITIONS[detectedState];
      console.log(chalk.cyan('Next action: ' + currentDef.nextAction));
      console.log();

      // Generate code patches
      const patchGenerator = new PatchGenerator();
      const patches = patchGenerator.generatePatches(
        detectedState,
        signals,
        blockers
      );

      if (patches.length > 0) {
        console.log(chalk.bold('📝 Suggested patches:\n'));

        patches.forEach((patch, index) => {
          console.log(chalk.bold(`${index + 1}. ${patch.title}`));
          console.log(chalk.gray(`   ${patch.description}`));
          console.log(chalk.gray(`   Target: ${patch.targetFile}`));
          console.log(chalk.gray(`   State requirement: ${patch.stateRequirement}`));
          console.log();
          console.log(chalk.dim(patch.diff.split('\n').slice(0, 10).join('\n')));
          console.log(chalk.dim('   [... truncated ...]'));
          console.log();
        });

        console.log(
          chalk.gray(
            'Note: These are suggestions. Review and adapt them to your codebase.'
          )
        );
      }
    } else {
      console.log(chalk.bold.green('\n🎉 Integration Complete!\n'));
      console.log(
        'You have successfully completed the Gusto integration setup:'
      );
      console.log('  ✅ Authentication configured');
      console.log('  ✅ Company onboarded');
      console.log('  ✅ Employees created');
      console.log('  ✅ Payroll run successfully');
      console.log('  ✅ Webhooks configured and tested\n');
    }

    console.log();
  } catch (error) {
    spinner.fail('Scan failed');
    console.error(chalk.red('\n❌ Error: ' + (error as Error).message + '\n'));
  }
}

function displaySignals(signals: any): void {
  console.log(chalk.bold('Detected signals:'));
  console.log();

  console.log(chalk.bold('  Runtime & SDK:'));
  console.log(`    Runtime: ${signals.runtime}`);
  console.log(`    Uses Gusto SDK: ${signals.usesSDK ? '✅' : '❌'}`);
  console.log();

  console.log(chalk.bold('  Authentication:'));
  console.log(`    Environment variables: ${signals.hasGustoEnvVars ? '✅' : '❌'}`);
  console.log(`    Auth code: ${signals.hasAuthCode ? '✅' : '❌'}`);
  console.log();

  console.log(chalk.bold('  Company:'));
  console.log(`    createCompany call: ${signals.hasCreateCompanyCall ? '✅' : '❌'}`);
  console.log(`    Company UUID stored: ${signals.hasCompanyUUID ? '✅' : '❌'}`);
  if (signals.files.company?.length > 0) {
    console.log(chalk.gray(`    Files: ${signals.files.company.join(', ')}`));
  }
  console.log();

  console.log(chalk.bold('  Employee:'));
  console.log(
    `    createEmployee call: ${signals.hasCreateEmployeeCall ? '✅' : '❌'}`
  );
  console.log(
    `    Compensation configured: ${signals.hasCreateCompensationCall ? '✅' : '❌'}`
  );
  console.log(`    Employee UUID stored: ${signals.hasEmployeeUUID ? '✅' : '❌'}`);
  if (signals.files.employee?.length > 0) {
    console.log(chalk.gray(`    Files: ${signals.files.employee.join(', ')}`));
  }
  console.log();

  console.log(chalk.bold('  Payroll:'));
  console.log(
    `    Pay schedule created: ${signals.hasCreatePayScheduleCall ? '✅' : '❌'}`
  );
  console.log(`    Payroll run: ${signals.hasRunPayrollCall ? '✅' : '❌'}`);
  console.log(`    Success evidence: ${signals.hasPayrollSuccess ? '✅' : '❌'}`);
  if (signals.files.payroll?.length > 0) {
    console.log(chalk.gray(`    Files: ${signals.files.payroll.join(', ')}`));
  }
  console.log();

  console.log(chalk.bold('  Webhooks:'));
  console.log(
    `    Registration code: ${signals.hasWebhookRegistration ? '✅' : '❌'}`
  );
  console.log(`    Handler present: ${signals.hasWebhookHandler ? '✅' : '❌'}`);
  console.log(`    Test evidence: ${signals.hasWebhookTest ? '✅' : '❌'}`);
  if (signals.hasWebhookEvents.length > 0) {
    console.log(
      chalk.gray(`    Events detected: ${signals.hasWebhookEvents.join(', ')}`)
    );
  }
  if (signals.files.webhooks?.length > 0) {
    console.log(chalk.gray(`    Files: ${signals.files.webhooks.join(', ')}`));
  }
}
