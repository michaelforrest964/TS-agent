#!/usr/bin/env node

import { Command } from 'commander';
import { initCommand } from './commands/init';
import { statusCommand } from './commands/status';
import { checkCommand } from './commands/check';

const program = new Command();

program
  .name('gusto-agent')
  .description(
    'Agentic CLI assistant for Gusto Embedded API integration\n' +
      'Guides you from zero to a successful first sandbox payroll run with webhooks.'
  )
  .version('0.1.0');

program
  .command('init')
  .description('Initialize gusto-agent in the current repository')
  .action(async () => {
    try {
      await initCommand();
    } catch (error) {
      console.error('Error:', (error as Error).message);
      process.exit(1);
    }
  });

program
  .command('status')
  .description('Show current integration status and progress')
  .action(async () => {
    try {
      await statusCommand();
    } catch (error) {
      console.error('Error:', (error as Error).message);
      process.exit(1);
    }
  });

program
  .command('check')
  .description(
    'Scan repository, detect progress, and provide recommendations\n' +
      'This command analyzes your codebase and tells you what to do next.'
  )
  .action(async () => {
    try {
      await checkCommand();
    } catch (error) {
      console.error('Error:', (error as Error).message);
      process.exit(1);
    }
  });

program.parse(process.argv);

// Show help if no command provided
if (!process.argv.slice(2).length) {
  program.outputHelp();
}
