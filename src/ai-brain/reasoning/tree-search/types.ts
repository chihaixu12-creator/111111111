/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface TreeSearchNode {
  path: string[];
  cumulativeConfidence: number;
  terminalReward: number;
}
