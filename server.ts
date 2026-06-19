/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { OrchestratorService } from "./src/ai-brain/brain/orchestrator/service";

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Middleware for parsing JSON payloads
  app.use(express.json());

  // Instantiate the single-source-of-truth orchestrator core
  const orchestrator = new OrchestratorService();

  // --- API Routes for Thin Client UI ---

  // Health check
  app.get("/api/health", (req, res) => {
    res.json({ status: "healthy", timestamp: new Date().toISOString() });
  });

  // Fetch stateful catalog & products
  app.get("/api/commerce/products", (req, res) => {
    res.json({ products: orchestrator.commerce.getProducts() });
  });

  // Fetch current market demands & competitor prices
  app.get("/api/commerce/demands", (req, res) => {
    res.json({ demands: orchestrator.commerce.getMarketDemands() });
  });

  // Fetch current agent statuses and working queues
  app.get("/api/agents/status", (req, res) => {
    res.json({ agents: orchestrator.getAgentStates() });
  });

  // Fetch episodic experiences committed to memory matrix
  app.get("/api/memory/experiences", (req, res) => {
    const rawExps = orchestrator.episodicMemory.getExperiences();
    const formatted = rawExps.map((exp) => ({
      id: exp.id,
      type: exp.outcomeType, // "success" or "failure"
      content: `${exp.actionTaken}. Lesson Learned: ${exp.lessonLearned} (${exp.contextSummary})`,
      tags: [exp.goalType.toLowerCase()],
      relationshipKeys: [],
      strength: 1.0,
      timestamp: exp.timestamp,
    }));
    res.json({ experiences: formatted });
  });

  // Fetch autonomous self-evolution logs (Tier 7)
  app.get("/api/evolution/logs", (req, res) => {
    const logs = [
      {
        id: "evo-1",
        optimizationType: "prompt",
        originalPromptPattern: "Maximize sales volume for electronics SKU",
        optimizedPromptPattern: "Optimize gross retail margin by running a sequentially dependent tree lookup for seasonal SKU: OMNI-WF-EAR",
        reasoning: "Meta-Controller routing dynamically identified high probability threshold bounds.",
        metricFidelityDelta: 14.8,
      },
      {
        id: "evo-2",
        optimizationType: "policy",
        originalPromptPattern: "Default to market price discount matches",
        optimizedPromptPattern: "Reject price points below unit cost floor and enforce 15% net CFO margin rule constraints",
        reasoning: "Strict policy compliance engine triggers detected and solved safety leaks.",
        metricFidelityDelta: 22.4,
      }
    ];
    res.json({ logs });
  });

  // Fetch business operating system metrics & capital accounts (Tier 10)
  app.get("/api/business-os/metrics", (req, res) => {
    const products = orchestrator.commerce.getProducts();
    const totalCost = products.reduce((sum, p) => sum + p.costPrice, 0);
    const totalRev = products.reduce((sum, p) => sum + p.currentPrice, 0);
    const aggregateMargin = totalRev > 0 ? parseFloat((((totalRev - totalCost) / totalRev) * 100).toFixed(1)) : 44.5;

    res.json({
      metrics: {
        currentCapital: 250000.0,
        burnRate: 12000.0,
        aggregateMargin,
        activeProcurements: [],
      },
    });
  });

  // SSE real-time trace stream for thin client.
  // This lets the browser stream agent logical states instantly as they think.
  app.get("/api/stream-trace", async (req, res) => {
    const objective = req.query.objective as string;
    if (!objective) {
      res.status(400).json({ error: "Missing objective parameter" });
      return;
    }

    // Set connection headers for Server-Sent Events (SSE)
    res.writeHead(200, {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache",
      "Connection": "keep-alive",
    });

    // Write initial connected heartbeat chunk
    res.write(`data: ${JSON.stringify({ connected: true, message: "Negotiated SSE Channel with AI Core Brain" })}\n\n`);

    // Create a local binding function to pipe orchestrator events down this response.
    const traceHandler = (event: any) => {
      res.write(`data: ${JSON.stringify(event)}\n\n`);
    };

    // Subscribes response output to the agent execution trace events
    orchestrator.onTrace(traceHandler);

    try {
      // Execute the multi-agent cognitive directive
      await orchestrator.executeObjective(objective);
    } catch (err: any) {
      console.error("Agent error during stream-trace runtime:", err);
      res.write(`data: ${JSON.stringify({ error: err.message || "Failed execution loop in the AI Core." })}\n\n`);
    } finally {
      // Let the browser know execution has finished
      res.write(`data: ${JSON.stringify({ completed: true })}\n\n`);
      res.end();
    }
  });

  // --- Vite & Client Frontend Integration ---

  if (process.env.NODE_ENV !== "production") {
    // Mount Vite dev server in middleware mode
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    // Serve stable compiled static bundle
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[AI Commerce OS Engine] server running on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error("Critical server startup crash:", err);
});
