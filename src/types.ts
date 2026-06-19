/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

// --- Base Configurations ---
export interface AIConfig {
  modelName: string;
  temperature: number;
}

// --- E-Commerce Domain Types ---
export interface Product {
  id: string;
  name: string;
  sku: string;
  category: string;
  costPrice: number;
  currentPrice: number;
  recommendedPrice?: number;
  inventoryLevel: number;
  safetyStock: number;
  salesVelocity30d: number;
  demandForecast30d?: number;
  profitMargin: number;
  activePromotions: string[];
}

export interface CommerceDatabase {
  products: Product[];
  orders: {
    id: string;
    productId: string;
    quantity: number;
    totalAmount: number;
    timestamp: string;
    margin: number;
  }[];
  marketDemands: {
    category: string;
    marketTrend: 'rising' | 'stable' | 'declining';
    competitorAvgPrice: number;
    sentimentScore: number; // 0 to 1
  }[];
}

// --- 1. Cognitive OS / Runtime States ---
export interface CognitiveCycle {
  cycleId: string;
  status: 'idle' | 'running' | 'completed' | 'exception';
  startTime: string;
  currentStage: string;
  activeObjective: string;
  consciousnessBuffer: string[];
}

// --- 2. Reasoning Fabric (Trees, MCD, Causality) ---
export interface ReasoningBranch {
  branchId: string;
  decisionPath: string;
  thoughtProcess: string;
  confidenceScore: number;
  pros: string[];
  cons: string[];
  causalImpact: {
    underlyingHeuristics: string;
    competitorCountermove: string;
    riskVector: string;
  };
}

export interface ReasoningTree {
  objective: string;
  exploredBranches: ReasoningBranch[];
  optimalBranchId: string;
}

// --- 3. Digital Twin & Simulation Engine ---
export interface DigitalTwinState {
  productId: string;
  originalPrice: number;
  simulatedPrice: number;
  expectedVolumeDelta: number; // percentage
  predictedRevenue: number;
  predictedProfit: number;
  stockoutProbability: number; // 0-1
}

export interface SimulationResult {
  simulationId: string;
  scenarioName: string;
  timestamp: string;
  twins: DigitalTwinState[];
  predictedMarketReaction: string;
  anomaliesDetected: string[];
}

// --- 4. Collective Intelligence & Debate Engine ---
export interface DebateSpeech {
  agentRole: AgentRole;
  stance: 'pro' | 'con' | 'neutral';
  argument: string;
  confidence: number;
}

export interface CollectiveDebate {
  debateId: string;
  topic: string;
  round: number;
  contributions: DebateSpeech[];
  juryVerdict: string;
  approvalRatio: number; // 0 to 1
  passed: boolean;
}

// --- 5. Memory Matrix (Episodic, Semantic, Strategic) ---
export interface MemoryMatrixRecord {
  id: string;
  type: 'working' | 'episodic' | 'semantic' | 'procedural' | 'strategic' | 'failure' | 'success';
  content: string;
  tags: string[];
  relationshipKeys: string[]; // Graph edges to other nodes
  strength: number; // Utility level/decay rate (e.g. 0 to 1)
  timestamp: string;
}

// --- 6. Knowledge Intelligence & Ontologies ---
export interface KnowledgeDoc {
  docId: string;
  source: string;
  title: string;
  contentSnippet: string;
  concepts: string[];
}

// --- 7. Autonomous Evolution logs ---
export interface EvolutionLog {
  id: string;
  optimizationType: 'prompt' | 'strategy' | 'policy' | 'workflow';
  originalPromptPattern: string;
  optimizedPromptPattern: string;
  reasoning: string;
  metricFidelityDelta: number; // improvement %
}

// --- 8. Decision Intelligence ---
export interface DecisionProposal {
  actionId: string;
  actionType: string;
  targetProductId?: string;
  description: string;
  estimatedROI: number; // Percentage
  estimatedCost: number;
  riskScore: number; // 1 (low) to 10 (high)
  riskDescription: string;
  policyCompliant: boolean;
  policyReviewText: string;
  utilityScore: number; // Weighted calculation score
}

// --- 9. Execution Intelligence Logs ---
export interface ExecutionLog {
  transactionId: string;
  stepId: string;
  actionType: string;
  payload: any;
  status: 'draft' | 'audited' | 'committed' | 'rolled_back' | 'retrying';
  compensatingAction?: string;
  auditSignature: string;
}

// --- 10. Business Operating System Analytics ---
export interface BusinessOSMetrics {
  currentCapital: number;
  burnRate: number;
  aggregateMargin: number;
  activeProcurements: { itemId: string; qty: number; cost: number }[];
  priceElasticityIndexes: Record<string, number>;
}

// --- Base Tasks & Agent States ---
export interface TaskStep {
  id: string;
  title: string;
  assignedAgent: string;
  dependencies: string[]; // step IDs
  status: 'pending' | 'active' | 'completed' | 'failed';
  actionType: string;
  parameters: Record<string, any>;
  result?: {
    success: boolean;
    output: string;
    metricsAffected?: string[];
  };
}

export interface ExecutionPlan {
  goalId: string;
  steps: TaskStep[];
  dependencyGraph: Record<string, string[]>;
}

export type AgentRole =
  | 'CEO'
  | 'CMO'
  | 'CFO'
  | 'COO'
  | 'Pricing'
  | 'Inventory'
  | 'Strategist'
  | 'Analyst'
  | 'Critic';

export interface AgentState {
  role: AgentRole;
  status: 'idle' | 'planning' | 'reasoning' | 'deciding' | 'executing' | 'reflecting';
  currentTask?: string;
  messageLog: string[];
}

export interface TraceEvent {
  id: string;
  timestamp: string;
  stage: 'cognitive-os' | 'reasoning' | 'simulation' | 'debate' | 'memory' | 'knowledge' | 'evolution' | 'decision' | 'execution' | 'business-os' | 'governance';
  agent?: AgentRole;
  message: string;
  data?: any;
}

// --- Dynamic Modular Cognitive Extensions ---
export interface Goal {
  id: string;
  rawText: string;
  parsedObjective: string;
  targetMetrics: {
    marginIncrease?: number;
    revenueIncrease?: number;
    revealIncrease?: number;
    sellThroughRate?: number;
    inventoryRotation?: number;
  };
  constraints: string[];
  priority: string;
}

export interface WorkingMemoryItem {
  id: string;
  agentId: string;
  content: string;
  timestamp: string;
}

export interface ExperiencePattern {
  id: string;
  goalType: string;
  actionTaken: string;
  outcomeType: 'success' | 'failure';
  contextSummary: string;
  lessonLearned: string;
  timestamp: string;
}

export interface SemanticMemoryItem {
  id: string;
  text: string;
  metadata: Record<string, any>;
  timestamp: string;
}

export interface OutcomeReview {
  actionId: string;
  success: boolean;
  actualVsEstimatedROI: number;
  failuresIdentified: string[];
  feedbackPrompt: string;
}

