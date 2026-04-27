// Server-safe exports (no dagre dependency)
export * from './src/types';
export * from './src/constants';
export * from './src/schema';
export * from './src/score';
export * from './src/templates';

// layout and serialize import @dagrejs/dagre — import them directly when needed:
//   import { autoLayout } from '@dc/diagram/src/layout'
//   import { aiOutputToSnapshot } from '@dc/diagram/src/serialize'
