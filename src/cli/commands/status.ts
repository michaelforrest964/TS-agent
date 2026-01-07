import chalk from 'chalk';
import { StatePersistence } from '../../state/persistence';
import { IntegrationState } from '../../state/types';
import { STATE_DEFINITIONS } from '../../state/machine';

/**
 * Display current integration status
 */
export async function statusCommand(): Promise<void> {
  const persistence = new StatePersistence();

  if (!persistence.hasState()) {
    console.log(chalk.yellow('⚠️  gusto-agent not initialized.'));
    console.log('Run `gusto-agent init` to get started.\n');
    return;
  }

  const state = persistence.loadState();
  if (!state) {
    console.log(chalk.red('❌ Failed to load state file.'));
    return;
  }

  console.log(chalk.bold('\n📊 Gusto Integration Status\n'));

  // Show current state
  const currentDef = STATE_DEFINITIONS[state.state];
  console.log(chalk.bold('Current State: ') + chalk.green(state.state));
  console.log(chalk.gray(currentDef.description));
  console.log();

  // Show progress
  displayProgress(state.state);
  console.log();

  // Show next action
  console.log(chalk.bold('🎯 Next Action:'));
  console.log(chalk.cyan(`   ${currentDef.nextAction}`));
  console.log();

  // Show blockers if any
  if (state.blockers && state.blockers.length > 0) {
    console.log(chalk.bold('🚧 Blockers:'));
    state.blockers.forEach((blocker) => {
      console.log(chalk.yellow(`   • ${blocker}`));
    });
    console.log();
  }

  // Show metadata
  console.log(chalk.gray('Last updated: ' + new Date(state.timestamp).toLocaleString()));
  if (state.lastCheck) {
    console.log(chalk.gray('Last check: ' + new Date(state.lastCheck).toLocaleString()));
  }
  console.log();

  console.log('Run `gusto-agent check` to scan your codebase and get recommendations.\n');
}

function displayProgress(currentState: IntegrationState): void {
  const states = [
    IntegrationState.INIT,
    IntegrationState.AUTH_CONFIGURED,
    IntegrationState.COMPANY_ONBOARDED,
    IntegrationState.EMPLOYEE_CREATED,
    IntegrationState.PAYROLL_CONFIGURED,
    IntegrationState.PAYROLL_RUN_SUCCESS,
    IntegrationState.WEBHOOKS_CONFIGURED,
  ];

  const currentIndex = states.indexOf(currentState);

  console.log(chalk.bold('Progress:'));
  states.forEach((state, index) => {
    const isDone = index <= currentIndex;
    const isCurrent = index === currentIndex;

    let icon = isDone ? '✅' : '⬜';
    let color = isDone ? chalk.green : chalk.gray;

    if (isCurrent) {
      icon = '🔵';
      color = chalk.blue;
    }

    const label = state.replace(/_/g, ' ');
    console.log(`   ${icon} ${color(label)}`);
  });
}
