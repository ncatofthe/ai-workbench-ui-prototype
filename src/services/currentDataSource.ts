import type { WorkbenchDataSource } from './WorkbenchDataSource';
import { MockWorkbenchDataSource } from '../mocks/MockWorkbenchDataSource';

/**
 * Composition root. This is the ONLY file that knows a mock is currently
 * behind WorkbenchDataSource. Swapping to a real ApiWorkbenchDataSource
 * later means changing this one line — query hooks and components import
 * `currentDataSource`, never MockWorkbenchDataSource, directly.
 */
export const currentDataSource: WorkbenchDataSource = new MockWorkbenchDataSource();
