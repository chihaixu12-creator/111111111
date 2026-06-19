/**
 * SPDX-License-Identifier: Apache-2.0
 */

import { generateStructuredOutput } from "../../llm";
import { Type } from "@google/genai";
import { Product } from "../../../types";
import { ExperimentResult } from "./types";

export class ExperimentEngine {
  /**
   * Spawns multi-variant simulations (A/B testing) over a SKU to evaluate optimal promotional strategy.
   */
  public async executeSandboxAbt(product: Product): Promise<ExperimentResult> {
    const prompt = `
      Formulate A/B experiment variants for ${product.name} (SKU: ${product.sku}).
      Cost: ¥${product.costPrice} | Current Price: ¥${product.currentPrice}
    `;

    const systemInstruction = "You are the Active Simulation & Experiment Engine (A/B Sandbox Test Analyzer) of AI Commerce OS. Maintain precise confidence intervals with zero bias.";

    const schema = {
      type: Type.OBJECT,
      properties: {
        experimentId: { type: Type.STRING },
        targetSku: { type: Type.STRING },
        variants: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              label: { type: Type.STRING },
              suggestedActionPath: { type: Type.STRING },
              simulatedVolumeGained: { type: Type.NUMBER },
              simulatedProfitChange: { type: Type.NUMBER },
              confidenceIntervalMinPct: { type: Type.NUMBER },
              confidenceIntervalMaxPct: { type: Type.NUMBER }
            },
            required: ["label", "suggestedActionPath", "simulatedVolumeGained", "simulatedProfitChange", "confidenceIntervalMinPct", "confidenceIntervalMaxPct"]
          }
        },
        optimumWinningVariant: { type: Type.STRING },
        recommendedRolloutSharePct: { type: Type.NUMBER }
      },
      required: ["experimentId", "targetSku", "variants", "optimumWinningVariant", "recommendedRolloutSharePct"]
    };

    try {
      return await generateStructuredOutput<ExperimentResult>(prompt, systemInstruction, schema);
    } catch {
      // Standard mathematical default modeling
      const margin = product.currentPrice - product.costPrice;

      const actA_Profit = (margin * 1.15) * (product.salesVelocity30d * 0.9) - (margin * product.salesVelocity30d); // +15% price
      const actB_Profit = (margin * 0.92) * (product.salesVelocity30d * 1.35) - (margin * product.salesVelocity30d); // -8% price

      const won = actB_Profit > actA_Profit ? "VARIANT_B" : "VARIANT_A";

      return {
        experimentId: `exp-${product.id}-${Date.now().toString().slice(-4)}`,
        targetSku: product.sku,
        variants: [
          {
            label: "CONTROL",
            suggestedActionPath: `Maintain Price at ¥${product.currentPrice}`,
            simulatedVolumeGained: 0,
            simulatedProfitChange: 0,
            confidenceIntervalMinPct: 95,
            confidenceIntervalMaxPct: 100,
          },
          {
            label: "VARIANT_A",
            suggestedActionPath: `Increase price by 15% (¥${(product.currentPrice * 1.15).toFixed(2)}) for exclusivity brand lift`,
            simulatedVolumeGained: -10,
            simulatedProfitChange: parseFloat(actA_Profit.toFixed(2)),
            confidenceIntervalMinPct: 75,
            confidenceIntervalMaxPct: 88,
          },
          {
            label: "VARIANT_B",
            suggestedActionPath: `Apply tactical 8% markdown (¥${(product.currentPrice * 0.92).toFixed(2)}) with social pairing trigger`,
            simulatedVolumeGained: 35,
            simulatedProfitChange: parseFloat(actB_Profit.toFixed(2)),
            confidenceIntervalMinPct: 82,
            confidenceIntervalMaxPct: 92,
          },
        ],
        optimumWinningVariant: won,
        recommendedRolloutSharePct: won === "VARIANT_B" ? 75 : 40,
      };
    }
  }
}
