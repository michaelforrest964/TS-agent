import * as fs from 'fs';
import * as path from 'path';
import { StateMetadata, IntegrationState } from './types';

const STATE_DIR = '.gusto-agent';
const STATE_FILE = 'state.json';

export class StatePersistence {
  private stateDir: string;
  private stateFile: string;

  constructor(workingDir: string = process.cwd()) {
    this.stateDir = path.join(workingDir, STATE_DIR);
    this.stateFile = path.join(this.stateDir, STATE_FILE);
  }

  ensureStateDir(): void {
    if (!fs.existsSync(this.stateDir)) {
      fs.mkdirSync(this.stateDir, { recursive: true });
    }
  }

  loadState(): StateMetadata | null {
    if (!fs.existsSync(this.stateFile)) {
      return null;
    }

    try {
      const content = fs.readFileSync(this.stateFile, 'utf-8');
      return JSON.parse(content) as StateMetadata;
    } catch (error) {
      console.error('Failed to parse state file:', error);
      return null;
    }
  }

  saveState(state: StateMetadata): void {
    this.ensureStateDir();
    fs.writeFileSync(this.stateFile, JSON.stringify(state, null, 2), 'utf-8');
  }

  initializeState(runtime: string, usesSDK: boolean): StateMetadata {
    const initialState: StateMetadata = {
      state: IntegrationState.INIT,
      timestamp: new Date().toISOString(),
      evidence: {},
      blockers: [],
      runtime: runtime as any,
      usesSDK,
    };

    this.saveState(initialState);
    return initialState;
  }

  updateState(updates: Partial<StateMetadata>): StateMetadata {
    const current = this.loadState();
    if (!current) {
      throw new Error('No state file found. Run `gusto-agent init` first.');
    }

    const updated: StateMetadata = {
      ...current,
      ...updates,
      timestamp: new Date().toISOString(),
    };

    this.saveState(updated);
    return updated;
  }

  hasState(): boolean {
    return fs.existsSync(this.stateFile);
  }
}
