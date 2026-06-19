/**
 * SPDX-License-Identifier: Apache-2.0
 */

import { Product } from "../../../types";

export interface KPIDriftMetrics {
  metricKey: "MARGIN_RATIO" | "CONVERSION_VELOCITY" | "STOCKOUT_SQUEEZE" | "MARKETING_ROI";
  driftDirection: "DESCENT" | "ASCENT" | "NOMINAL";
  currentValue: number;
  expectedBaseline: number;
  variancePercentage: number;
  recommendingActionUrgency: "HIGH" | "MEDIUM" | "NONE";
}

export interface DriftDetectionResult {
  isAnomalyDetected: boolean;
  activelyFlaggedAlerts: string[];
  metricsAudited: KPIDriftMetrics[];
}

export class KPIDriftDetector {
  /**
   * Evaluates historical baseline values against active live configurations to spot operational slippage.
   */
  public evaluateMetricsDrift(
    products: Product[],
    currentCapital: number,
    historicalBaselineROI: number = 2.4
  ): DriftDetectionResult {
    const alerts: string[] = [];
    const metrics: KPIDriftMetrics[] = [];

    // 1. Evaluate general margin levels
    const totalCost = products.reduce((sum, p) => sum + p.costPrice, 0);
    const totalSelectedPrice = products.reduce((sum, p) => sum + p.currentPrice, 0);
    let avgMargin = 0;
    if (totalSelectedPrice > 0) {
      avgMargin = (totalSelectedPrice - totalCost) / totalSelectedPrice;
    }

    const marginVariance = ((avgMargin - 0.40) / 0.40) * 100; // Benchmark target is 40% margin
    metrics.push({
      metricKey: "MARGIN_RATIO",
      driftDirection: avgMargin < 0.30 ? "DESCENT" : avgMargin > 0.50 ? "ASCENT" : "NOMINAL",
      currentValue: parseFloat(avgMargin.toFixed(3)),
      expectedBaseline: 0.40,
      variancePercentage: parseFloat(marginVariance.toFixed(1)),
      recommendingActionUrgency: avgMargin < 0.25 ? "HIGH" : avgMargin < 0.35 ? "MEDIUM" : "NONE",
    });

    if (avgMargin < 0.32) {
      alerts.push(`MARGIN_DRIFT_ALERT: Average catalog margins compressed to ${(avgMargin * 100).toFixed(1)}% due to intense competitor clearance.`);
    }

    // 2. Evaluate stocking velocity and stockout warnings
    const criticalProducts = products.filter((p) => p.inventoryLevel <= p.safetyStock);
    const stockoutRatio = products.length > 0 ? (criticalProducts.length / products.length) : 0;
    const stockoutVariance = stockoutRatio * 100;

    metrics.push({
      metricKey: "STOCKOUT_SQUEEZE",
      driftDirection: stockoutRatio > 0.1 ? "ASCENT" : "NOMINAL",
      currentValue: parseFloat(stockoutRatio.toFixed(3)),
      expectedBaseline: 0.05,
      variancePercentage: parseFloat(stockoutVariance.toFixed(1)),
      recommendingActionUrgency: stockoutRatio > 0.2 ? "HIGH" : stockoutRatio > 0.0 ? "MEDIUM" : "NONE",
    });

    if (stockoutRatio > 0.15) {
      alerts.push(`STOCKOUT_DRIFT_ALERT: Critical inventory replenishment needed immediately. ${criticalProducts.length} channels currently risk localized stockouts.`);
    }

    // 3. Evaluate marketing performance drift simulation
    const simulatedActiveROI = 1.85; // Active simulated marketing return
    const roiVariance = ((simulatedActiveROI - historicalBaselineROI) / historicalBaselineROI) * 100;

    metrics.push({
      metricKey: "MARKETING_ROI",
      driftDirection: simulatedActiveROI < historicalBaselineROI ? "DESCENT" : "NOMINAL",
      currentValue: simulatedActiveROI,
      expectedBaseline: historicalBaselineROI,
      variancePercentage: parseFloat(roiVariance.toFixed(1)),
      recommendingActionUrgency: roiVariance < -20 ? "HIGH" : "NONE",
    });

    if (roiVariance < -15) {
      alerts.push(`MARKETING_ROI_DRIFT_ALERT: Advertising campaign return efficiency subsided by ${Math.abs(roiVariance).toFixed(1)}% compared to monthly benchmark.`);
    }

    return {
      isAnomalyDetected: alerts.length > 0,
      activelyFlaggedAlerts: alerts,
      metricsAudited: metrics,
    };
  }
}
