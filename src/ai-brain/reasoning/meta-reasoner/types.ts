/**
 * SPDX-License-Identifier: Apache-2.0
 */

export interface ReasoningConfidenceMetrics {
  cognitiveConfidencePct: number; // 0 to 100
  evidenceSparingRatio: number; // 0 to 1.0 (How much extra proof do we need)
  furtherEvidenceRequested: string[];
  suggestedActionPathOverride?: string;
  isReliable: boolean;
}
