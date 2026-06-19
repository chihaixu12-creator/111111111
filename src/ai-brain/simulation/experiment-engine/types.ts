/**
 * SPDX-License-Identifier: Apache-2.0
 */

export interface ExperimentVariant {
  label: "CONTROL" | "VARIANT_A" | "VARIANT_B";
  suggestedActionPath: string;
  simulatedVolumeGained: number;
  simulatedProfitChange: number;
  confidenceIntervalMinPct: number;
  confidenceIntervalMaxPct: number;
}

export interface ExperimentResult {
  experimentId: string;
  targetSku: string;
  variants: ExperimentVariant[];
  optimumWinningVariant: "CONTROL" | "VARIANT_A" | "VARIANT_B";
  recommendedRolloutSharePct: number;
}
