/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Product } from "../../../types";
import { SimulationOutput } from "./types";

export class DigitalTwinSimulator {
  /**
   * Projects unit volume, revenue and profit changes under simulated execution conditions.
   */
  public runElasticitySimulation(
    product: Product,
    actionType: string,
    suggestedPrice?: number
  ): SimulationOutput {
    const baseRate = product.salesVelocity30d / 30; // daily sales
    let multiplier = 1.0;

    if (actionType === "ADJUST_PRICE" && suggestedPrice) {
      const pctChange = (suggestedPrice - product.currentPrice) / product.currentPrice;
      // Negative price change boosts sales volume (elasticity factor ~2.8)
      if (pctChange < 0) {
        multiplier = 1 + Math.abs(pctChange) * 2.8;
      } else {
        multiplier = Math.max(0.2, 1 - pctChange * 2.1);
      }
    } else if (actionType === "LAUNCH_CAMPAIGN") {
      multiplier = 1.6;
    } else if (actionType === "RESTOCK_INVENTORY") {
      multiplier = 1.1;
    }

    const volumeGenerated = Math.max(1, Math.round(baseRate * multiplier * 7)); // simulate 7-day period
    const revenueGained = parseFloat((volumeGenerated * (suggestedPrice || product.currentPrice)).toFixed(2));
    const profitGained = parseFloat((volumeGenerated * ((suggestedPrice || product.currentPrice) - product.costPrice)).toFixed(2));

    return {
      success: true,
      volumeGenerated,
      revenueGained,
      profitGained
    };
  }
}
