/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Product } from "../../../types";

export interface BusinessStateSnapshot {
  timestamp: string;
  grossAssetValue: number;
  totalProductsCount: number;
  overallCapitalCushion: number;
  stockoutCriticalCount: number;
  productsSummary: { sku: string; health: "stable" | "stockout-risk" | "margin-squeeze" }[];
}
