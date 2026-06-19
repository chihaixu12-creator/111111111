/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { generateStructuredOutput } from "../../llm";
import { Type } from "@google/genai";
import { ScenarioCondition, SimulatedEnvironmentScenario } from "./types";

export class ScenarioGenerator {
  /**
   * Generates divergent commercial and supply-chain macro scenarios to stress-test policies.
   */
  public async deviseStressScenarios(
    condition: ScenarioCondition
  ): Promise<SimulatedEnvironmentScenario> {
    const prompt = `
      Generate stress scenario parameters for the macroeconomic condition: "${condition}".
      Determine consumer demand multipliers, supply chain disruption indices, competitive pricing movements, and safety thresholds.
    `;

    const systemInstruction = "You are the macroeconomic Scenario Synthesis Engine of AI Commerce OS. Output structural parameters for stressful market environments.";

    const schema = {
      type: Type.OBJECT,
      properties: {
        scenarioId: { type: Type.STRING },
        condition: { type: Type.STRING, enum: ["bull-market", "stagnation", "supply-shock", "competitor-dumping"] },
        consumerDemandMultiplier: { type: Type.NUMBER },
        supplyDisruptionRate: { type: Type.NUMBER },
        competitorPriceIndex: { type: Type.NUMBER },
        recommendingSafetyBufferMarginPct: { type: Type.NUMBER }
      },
      required: ["scenarioId", "condition", "consumerDemandMultiplier", "supplyDisruptionRate", "competitorPriceIndex", "recommendingSafetyBufferMarginPct"]
    };

    try {
      return await generateStructuredOutput<SimulatedEnvironmentScenario>(prompt, systemInstruction, schema);
    } catch {
      // Robust structural fallback values
      switch (condition) {
        case "bull-market":
          return { scenarioId: `scen-bull-${Date.now()}`, condition, consumerDemandMultiplier: 1.45, supplyDisruptionRate: 0.0, competitorPriceIndex: 1.05, recommendingSafetyBufferMarginPct: 5.0 };
        case "supply-shock":
          return { scenarioId: `scen-disrupt-${Date.now()}`, condition, consumerDemandMultiplier: 0.95, supplyDisruptionRate: 0.45, competitorPriceIndex: 1.10, recommendingSafetyBufferMarginPct: 25.0 };
        case "competitor-dumping":
          return { scenarioId: `scen-dump-${Date.now()}`, condition, consumerDemandMultiplier: 0.85, supplyDisruptionRate: 0.05, competitorPriceIndex: 0.75, recommendingSafetyBufferMarginPct: 20.0 };
        case "stagnation":
        default:
          return { scenarioId: `scen-stagnant-${Date.now()}`, condition, consumerDemandMultiplier: 0.80, supplyDisruptionRate: 0.10, competitorPriceIndex: 0.95, recommendingSafetyBufferMarginPct: 15.0 };
      }
    }
  }
}
