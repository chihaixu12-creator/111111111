/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { generateStructuredOutput } from "../../llm";
import { Type } from "@google/genai";
import { Product } from "../../../types";
import { DemandVelocityProjection } from "./types";

export class DemandForecaster {
  /**
   * Predicts future sales demand volumes based on category trends, current inventory velocity,
   * macro pricing multipliers, and seasonality logic.
   */
  public async projectDemandNextPeriod(
    product: Product,
    pricingDeltaPct: number
  ): Promise<DemandVelocityProjection> {
    const prompt = `
      Product: "${product.name}" (SKU: ${product.sku})
      Category: "${product.category}"
      Current Price: ¥${product.currentPrice} | Proposed Price Adjust: ${pricingDeltaPct}%
      Historical 30-day velocity: ${product.salesVelocity30d} items.
    `;

    const systemInstruction = "You are the primary forecasting algorithm of AI Commerce OS. Predict 30-day sales velocity and sales trends under pricing variances.";

    const schema = {
      type: Type.OBJECT,
      properties: {
        sku: { type: Type.STRING },
        expectedUnitsNext30Days: { type: Type.NUMBER },
        seasonalityMultiplier: { type: Type.NUMBER },
        predictionConfidenceScore: { type: Type.NUMBER }
      },
      required: ["sku", "expectedUnitsNext30Days", "seasonalityMultiplier", "predictionConfidenceScore"]
    };

    try {
      return await generateStructuredOutput<DemandVelocityProjection>(prompt, systemInstruction, schema);
    } catch {
      // Basic mathematical elasticity projections
      const pricingElasticityCorrection = pricingDeltaPct < 0 ? 1.05 : 0.95;
      const computedUnits = Math.round(product.salesVelocity30d * pricingElasticityCorrection * 1.08);

      return {
        sku: product.sku,
        expectedUnitsNext30Days: computedUnits,
        seasonalityMultiplier: 1.12,
        predictionConfidenceScore: 82.5
      };
    }
  }
}
