/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type ScenarioCondition = "bull-market" | "stagnation" | "supply-shock" | "competitor-dumping";

export interface SimulatedEnvironmentScenario {
  scenarioId: string;
  condition: ScenarioCondition;
  consumerDemandMultiplier: number; // e.g. 1.35
  supplyDisruptionRate: number; // e.g. 0.15
  competitorPriceIndex: number; // e.g. 0.90
  recommendingSafetyBufferMarginPct: number;
}
