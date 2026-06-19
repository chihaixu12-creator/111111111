/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { CommerceDatabase, Product } from "../types";

// Simulated stateful e-commerce transactional database
export class CommerceDomain {
  private db: CommerceDatabase;

  constructor() {
    this.db = {
      products: [
        {
          id: "prod-001",
          name: "OmniPro Wireless Earbuds",
          sku: "OMNI-WF-EAR",
          category: "Electronics",
          costPrice: 45.0,
          currentPrice: 99.99,
          inventoryLevel: 42,
          safetyStock: 50,
          salesVelocity30d: 85,
          profitMargin: 54.99,
          activePromotions: [],
        },
        {
          id: "prod-002",
          name: "AeroForm Running Shoes Prime",
          sku: "AERO-RS-PR",
          category: "Apparel",
          costPrice: 35.0,
          currentPrice: 120.0,
          inventoryLevel: 15,
          safetyStock: 30,
          salesVelocity30d: 45,
          profitMargin: 85.0,
          activePromotions: ["SUMMER15"],
        },
        {
          id: "prod-003",
          name: "SmartGlow RGB Bedside Lamp",
          sku: "SMART-RGB-LP",
          category: "Smart Home",
          costPrice: 18.5,
          currentPrice: 49.99,
          inventoryLevel: 120,
          safetyStock: 40,
          salesVelocity30d: 110,
          profitMargin: 31.49,
          activePromotions: [],
        },
        {
          id: "prod-004",
          name: "HydroFlask Thermo Tumbler v2",
          sku: "HYDRO-FLASK-2",
          category: "Kitchenware",
          costPrice: 12.0,
          currentPrice: 34.99,
          inventoryLevel: 280, // Overstock
          safetyStock: 100,
          salesVelocity30d: 65,
          profitMargin: 22.99,
          activePromotions: [],
        },
      ],
      orders: [
        { id: "ord-101", productId: "prod-001", quantity: 2, totalAmount: 199.98, timestamp: "2026-06-18T10:00:00Z", margin: 109.98 },
        { id: "ord-102", productId: "prod-003", quantity: 1, totalAmount: 49.99, timestamp: "2026-06-18T14:30:00Z", margin: 31.49 },
        { id: "ord-103", productId: "prod-002", quantity: 1, totalAmount: 102.0, timestamp: "2026-06-19T01:15:00Z", margin: 67.0 },
      ],
      marketDemands: [
        { category: "Electronics", marketTrend: "rising", competitorAvgPrice: 104.5, sentimentScore: 0.85 },
        { category: "Apparel", marketTrend: "rising", competitorAvgPrice: 115.0, sentimentScore: 0.72 },
        { category: "Smart Home", marketTrend: "stable", competitorAvgPrice: 48.0, sentimentScore: 0.61 },
        { category: "Kitchenware", marketTrend: "declining", competitorAvgPrice: 29.99, sentimentScore: 0.44 },
      ],
    };
  }

  public getProducts(): Product[] {
    return this.db.products;
  }

  public getProduct(id: string): Product | undefined {
    return this.db.products.find((p) => p.id === id);
  }

  public updatePrice(id: string, newPrice: number): boolean {
    const product = this.db.products.find((p) => p.id === id);
    if (product) {
      product.currentPrice = parseFloat(newPrice.toFixed(2));
      product.profitMargin = parseFloat((product.currentPrice - product.costPrice).toFixed(2));
      return true;
    }
    return false;
  }

  public adjustStock(id: string, amount: number): boolean {
    const product = this.db.products.find((p) => p.id === id);
    if (product) {
      product.inventoryLevel = Math.max(0, product.inventoryLevel + amount);
      return true;
    }
    return false;
  }

  public addPromotion(id: string, promoCode: string): boolean {
    const product = this.db.products.find((p) => p.id === id);
    if (product && !product.activePromotions.includes(promoCode)) {
      product.activePromotions.push(promoCode);
      return true;
    }
    return false;
  }

  public removePromotion(id: string, promoCode: string): boolean {
    const product = this.db.products.find((p) => p.id === id);
    if (product) {
      product.activePromotions = product.activePromotions.filter((p) => p !== promoCode);
      return true;
    }
    return false;
  }

  public getMarketDemands() {
    return this.db.marketDemands;
  }

  public getOrders() {
    return this.db.orders;
  }

  // Simulates sales reaction to a promotion or price adjustment.
  // Returns simulated results for reflection engine telemetry.
  public simulateSales(productId: string, actionType: string, payload: any): { success: boolean; volumeGenerated: number; revenueGained: number; profitGained: number } {
    const product = this.getProduct(productId);
    if (!product) {
      return { success: false, volumeGenerated: 0, revenueGained: 0, profitGained: 0 };
    }

    let volumeGenerated = 0;
    const baseRate = product.salesVelocity30d / 30;

    if (actionType === "ADJUST_PRICE") {
      const oldPrice = product.currentPrice;
      const newPrice = payload.newPrice || oldPrice;
      const pctChange = (newPrice - oldPrice) / oldPrice;

      // Elasticity factor
      const multiplier = pctChange < 0 ? (1 + Math.abs(pctChange) * 2.5) : (1 - pctChange * 1.8);
      volumeGenerated = Math.max(1, Math.round(baseRate * multiplier * 7)); // 7-day prediction
    } else if (actionType === "LAUNCH_CAMPAIGN") {
      volumeGenerated = Math.max(1, Math.round(baseRate * 1.5 * 7));
    } else if (actionType === "RESTOCK_INVENTORY") {
      // Restock allows fulfilling unfulfilled demand
      volumeGenerated = Math.max(2, Math.round(baseRate * 7));
    } else {
      volumeGenerated = Math.max(1, Math.round(baseRate * 7));
    }

    const revenueGained = parseFloat((volumeGenerated * product.currentPrice).toFixed(2));
    const profitGained = parseFloat((volumeGenerated * product.profitMargin).toFixed(2));

    // Actually update inventory
    this.adjustStock(productId, -volumeGenerated);

    // Record order logs
    this.db.orders.push({
      id: "ord-sim-" + Math.floor(Math.random() * 10000),
      productId,
      quantity: volumeGenerated,
      totalAmount: revenueGained,
      timestamp: new Date().toISOString(),
      margin: profitGained,
    });

    return {
      success: true,
      volumeGenerated,
      revenueGained,
      profitGained,
    };
  }
}
