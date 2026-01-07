import * as readline from 'readline';
import { StatePersistence } from '../../state/persistence';
import { RepositoryDetector } from '../../scanner/detector';

/**
 * Initialize the gusto-agent in the current repository
 */
export async function initCommand(): Promise<void> {
  const persistence = new StatePersistence();

  console.log('🚀 Initializing gusto-agent...\n');

  // Check if already initialized
  if (persistence.hasState()) {
    console.log('⚠️  gusto-agent is already initialized in this directory.');
    console.log('State file found at: .gusto-agent/state.json\n');

    const answer = await askQuestion('Reinitialize? (y/N): ');
    if (answer.toLowerCase() !== 'y') {
      console.log('Initialization cancelled.');
      return;
    }
  }

  // Detect runtime
  console.log('📊 Detecting project configuration...');
  const detector = new RepositoryDetector();
  const signals = await detector.scan();

  console.log(`   Runtime: ${signals.runtime}`);
  console.log(`   Gusto SDK detected: ${signals.usesSDK ? 'Yes' : 'No'}\n`);

  // Ask confirmation
  console.log('This will create .gusto-agent/state.json to track your integration progress.');
  const confirm = await askQuestion('Continue? (Y/n): ');

  if (confirm.toLowerCase() === 'n') {
    console.log('Initialization cancelled.');
    return;
  }

  // Initialize state
  const state = persistence.initializeState(signals.runtime, signals.usesSDK);

  console.log('\n✅ gusto-agent initialized successfully!\n');
  console.log('Current state: INIT');
  console.log('\nNext steps:');
  console.log('  1. Run `gusto-agent status` to see your progress');
  console.log('  2. Run `gusto-agent check` to scan your codebase and get recommendations');
  console.log('\nGoal: Guide you from zero to a successful first sandbox payroll run with webhooks.\n');
}

function askQuestion(question: string): Promise<string> {
  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
  });

  return new Promise((resolve) => {
    rl.question(question, (answer) => {
      rl.close();
      resolve(answer.trim());
    });
  });
}
