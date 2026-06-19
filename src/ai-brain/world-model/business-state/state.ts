/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Product } from "../../../types";
import { BusinessStateSnapshot } from "./types";

export class BusinessStateEstimator {
  /**
   * Constructs an immersive World Model snapshot of the current industrial or commercial environment.
   */
  public estimateCurrentBusinessState(
    products: Product[],
    currentCapital: number
  ): BusinessStateSnapshot {
    let stockoutCriticalCount = 0;
    const productsSummary = products.map(p => {
      let health: "stable" | "stockout-risk" | "margin-squeeze" = "stable";
      const margin = (p.currentPrice - p.costPrice) / p.currentPrice;

      if (p.inventoryLevel <= p.safetyStock) {
        health = "stockout-risk";
        stockoutCriticalCount++;
      } else if (margin < 0.20) {
        health = "margin-squeeze";
      }

      return {
        sku: p.sku,
        health
      };
    });

    const totalProductAssetValue = products.reduce((sum, p) => sum + (p.currentPrice * p.inventoryLevel), 0);

    return {
      timestamp: new Date().toISOString(),
      grossAssetValue: totalProductAssetValue,
      totalProductsCount: products.length,
      overallCapitalCushion: currentCapital,
      stockoutCriticalCount,
      productsSummary
    };
  }
}
