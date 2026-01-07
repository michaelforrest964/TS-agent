/**
 * gusto-agent - Agentic CLI for Gusto Embedded API integration
 *
 * Main exports for programmatic usage
 */

export { StatePersistence } from './state/persistence';
export { RepositoryDetector } from './scanner/detector';
export { PatchGenerator } from './patches/generator';
export { MCPClient } from './mcp/client';
export {
  IntegrationState,
  StateMetadata,
  DetectedSignals,
  PatchSuggestion,
} from './state/types';
export { evaluateState, getBlockers, STATE_DEFINITIONS } from './state/machine';
