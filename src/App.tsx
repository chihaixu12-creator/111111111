/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect, useRef } from "react";
import {
  Play,
  RotateCw,
  Terminal,
  Cpu,
  Bookmark,
  TrendingUp,
  Sliders,
  ShieldCheck,
  Zap,
  CheckCircle2,
  XCircle,
  HelpCircle,
  FolderOpen
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { Product, TraceEvent, AgentState, ExperiencePattern } from "./types";

export default function App() {
  // Input goal text
  const [objective, setObjective] = useState<string>(
    "Optimize prices and clear excess stock for HydroFlask and Wireless Earbuds to maintain a 25% profit margin."
  );

  // Connection & Run states
  const [isRunning, setIsRunning] = useState<boolean>(false);
  const [sseConnected, setSseConnected] = useState<boolean>(false);
  const [currentStep, setCurrentStep] = useState<string>("");

  // System states (Read directly from API)
  const [products, setProducts] = useState<Product[]>([]);
  const [marketDemands, setMarketDemands] = useState<any[]>([]);
  const [agents, setAgents] = useState<AgentState[]>([]);
  const [experiences, setExperiences] = useState<ExperiencePattern[]>([]);

  // Local trace event streams
  const [traces, setTraces] = useState<TraceEvent[]>([]);
  const [executionPlan, setExecutionPlan] = useState<any | null>(null);

  // Auto-scroll ref for streaming console logs
  const consoleBottomRef = useRef<HTMLDivElement>(null);

  // Fetch stateful system DBs from backend
  const fetchSystemState = async () => {
    try {
      const [prodRes, demRes, agentRes, expRes] = await Promise.all([
        fetch("/api/commerce/products").then((r) => r.json()),
        fetch("/api/commerce/demands").then((r) => r.json()),
        fetch("/api/agents/status").then((r) => r.json()),
        fetch("/api/memory/experiences").then((r) => r.json()),
      ]);

      setProducts(prodRes.products || []);
      setMarketDemands(demRes.demands || []);
      setAgents(agentRes.agents || []);
      setExperiences(expRes.experiences || []);
    } catch (err) {
      console.error("Failed to query full-stack backend state API:", err);
    }
  };

  useEffect(() => {
    fetchSystemState();
  }, []);

  useEffect(() => {
    if (consoleBottomRef.current) {
      consoleBottomRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [traces]);

  // Execute Goal utilizing real-time SSE stream
  const executeObjective = () => {
    if (!objective.trim() || isRunning) return;

    setIsRunning(true);
    setTraces([]);
    setExecutionPlan(null);
    setCurrentStep("");

    const encodedObjective = encodeURIComponent(objective);
    const eventSource = new EventSource(`/api/stream-trace?objective=${encodedObjective}`);

    eventSource.onopen = () => {
      setSseConnected(true);
    };

    eventSource.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);

        if (data.connected) {
          setTraces((prev) => [
            ...prev,
            {
              id: "sse-init",
              timestamp: new Date().toISOString(),
              stage: "planner",
              message: "Connected to Server-Sent-Events (SSE) Stream. Commencing Core Orchestrator execution loop...",
            },
          ]);
          return;
        }

        if (data.completed) {
          eventSource.close();
          setIsRunning(false);
          setSseConnected(false);
          setCurrentStep("Completed");
          fetchSystemState(); // Dynamic reload backend state post-execution
          return;
        }

        if (data.error) {
          setTraces((prev) => [
            ...prev,
            {
              id: "err-init",
              timestamp: new Date().toISOString(),
              stage: "reflection",
              message: `CRITICAL EXECUTION ERROR: ${data.error}`,
            },
          ]);
          eventSource.close();
          setIsRunning(false);
          setSseConnected(false);
          return;
        }

        // Handle specific planner steps visualization
        if (data.stage === "planner" && data.data?.steps) {
          setExecutionPlan(data.data);
        }

        // Live task progression updater
        if (data.stage === "execution" && data.agent) {
          setCurrentStep(`${data.agent}: ${data.message}`);
        }

        // Add to streaming trace logs
        setTraces((prev) => [...prev, data]);
        fetchSystemState(); // Instant telemetry update
      } catch (err) {
        console.error("Failed parsing message chunk:", err);
      }
    };

    eventSource.onerror = (err) => {
      console.error("SSE stream error:", err);
      eventSource.close();
      setIsRunning(false);
      setSseConnected(false);
    };
  };

  // Preset triggers (pushed directly as raw goals)
  const presets = [
    "Increase HydroFlask tumbler velocity through clearance bundling; ensure final net margins remain above 10%.",
    "SmartGlow Bedside Lamp overstock markdown strategy paired with competitor matching protection tiers.",
    "Verify pricing and lift order margin trends across apparel shoes while stock values range below safety stock thresholds.",
  ];

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans flex flex-col antialiased selection:bg-cyan-500/30 selection:text-cyan-200">
      {/* 1. Technical Diagnostic Header */}
      <header className="border-b border-slate-800 bg-slate-900/50 backdrop-blur-md px-6 py-4 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 shrink-0 transition-all">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-gradient-to-br from-cyan-500 to-indigo-600 rounded-lg shadow-lg shadow-cyan-500/10 border border-cyan-400/20">
            <Cpu className="w-6 h-6 text-cyan-200 animate-pulse" />
          </div>
          <div>
            <h1 className="text-lg font-bold tracking-tight text-white font-mono flex items-center gap-2">
              AI Commerce OS <span className="text-xs px-2 py-0.5 bg-slate-800 border border-slate-700 text-slate-400 rounded-full font-sans font-medium">v1.2 Core</span>
            </h1>
            <p className="text-xs text-slate-400 mt-0.5">Autonomous Agent & Decoupled LLM-Brain Controller Panel</p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 md:gap-4 font-mono text-xs text-slate-400">
          <div className="flex items-center gap-2 px-3 py-1.5 bg-slate-900 rounded-md border border-slate-800">
            <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">Stream:</span>
            <span className={`inline-block w-2.5 h-2.5 rounded-full ${isRunning ? "bg-emerald-500 animate-ping" : "bg-slate-700"}`} />
            <span className={isRunning ? "text-emerald-400" : "text-slate-500"}>
              {isRunning ? "STREAMING" : "IDLE"}
            </span>
          </div>

          <div className="flex items-center gap-2 px-3 py-1.5 bg-slate-900 rounded-md border border-slate-800">
            <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">SSE Conn:</span>
            <span className={`inline-block w-2.5 h-2.5 rounded-full ${sseConnected ? "bg-cyan-400" : "bg-slate-700"}`} />
            <span className={sseConnected ? "text-cyan-400" : "text-slate-500"}>
              {sseConnected ? "ACTIVE" : "STANDBY"}
            </span>
          </div>

          <button
            onClick={fetchSystemState}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-800 hover:bg-slate-700 active:bg-slate-900 text-slate-200 rounded-md border border-slate-700 transition cursor-pointer"
            title="Refresh transactional database state"
          >
            <RotateCw className="w-3.5 h-3.5" />
            <span>SYNC</span>
          </button>
        </div>
      </header>

      {/* 2. Primary Layout Framework (Three panels grid) */}
      <main className="flex-1 w-full max-w-[1700px] mx-auto p-4 md:p-6 grid grid-cols-1 lg:grid-cols-4 gap-6 overflow-hidden">
        
        {/* PANEL A: Input Objectives & Controllers (Thin Client Client-to-API Boundary) */}
        <div className="lg:col-span-1 flex flex-col gap-6">
          <div className="bg-slate-900/60 rounded-xl border border-slate-800 p-5 flex flex-col gap-4">
            <h2 className="text-sm font-semibold text-white tracking-wide uppercase font-mono flex items-center gap-2">
              <Sliders className="w-4 h-4 text-cyan-400" /> Objective Input
            </h2>
            <p className="text-xs text-slate-400 leading-relaxed">
              Define a dynamic commercial directive. This prompt will be routed to the Master Planner to generate procedural agent tasks.
            </p>

            <textarea
              id="objective-input"
              value={objective}
              onChange={(e) => setObjective(e.target.value)}
              disabled={isRunning}
              className="w-full h-32 bg-slate-950/85 border border-slate-800 rounded-lg p-3 text-sm text-slate-100 placeholder-slate-600 focus:outline-none focus:border-cyan-500/50 resize-none font-sans leading-relaxed focus:ring-1 focus:ring-cyan-500/20 disabled:opacity-50"
              placeholder="State a high-level operational objective..."
            />

            <button
              onClick={executeObjective}
              disabled={isRunning || !objective.trim()}
              className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-gradient-to-r from-cyan-500 to-indigo-600 hover:from-cyan-400 hover:to-indigo-500 text-white font-mono font-medium rounded-lg text-sm transition shadow-lg shadow-cyan-550/15 disabled:opacity-50 cursor-pointer"
            >
              <Play className="w-4 h-4 fill-current" />
              <span>DISPATCH ENGINE</span>
            </button>
          </div>

          <div className="bg-slate-900/40 rounded-xl border border-slate-800/80 p-5 flex flex-col gap-3">
            <h3 className="text-xs font-semibold text-slate-300 font-mono tracking-wider uppercase">Strategic Presets</h3>
            <div className="flex flex-col gap-2.5">
              {presets.map((p, i) => (
                <button
                  key={i}
                  onClick={() => setObjective(p)}
                  disabled={isRunning}
                  className="w-full text-left p-2.5 bg-slate-950/40 hover:bg-slate-900 border border-slate-800/60 hover:border-slate-700/80 text-xs text-slate-400 hover:text-slate-200 rounded-md transition duration-200 leading-relaxed disabled:opacity-40 text-ellipsis overflow-hidden"
                >
                  {p}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* PANEL B: Cognitive Engine Output Terminal (Real-time Stream Displays) */}
        <div className="lg:col-span-2 flex flex-col gap-6 h-full min-h-[500px]">
          {/* Active Process Step Dashboard */}
          <div className="bg-slate-900/60 rounded-xl border border-slate-800 p-4 shrink-0">
            <h2 className="text-xs font-medium text-slate-400 font-mono uppercase tracking-wider">Operational Focus</h2>
            <div className="flex items-center gap-3 mt-2 font-mono">
              <div className={`p-1.5 rounded bg-slate-950 border border-slate-800 ${isRunning ? "text-cyan-400 animate-spin" : "text-slate-600"}`}>
                <Terminal className="w-4 h-4" />
              </div>
              <div className="text-sm font-semibold truncate text-white">
                {isRunning ? currentStep || "Running diagnostics..." : "Steady State Monitoring"}
              </div>
            </div>
          </div>

          {/* Stream Logs Output */}
          <div className="flex-1 bg-slate-950 border border-slate-800 rounded-xl flex flex-col overflow-hidden min-h-[300px]">
            <div className="bg-slate-900 px-4 py-2 border-b border-slate-800 flex items-center justify-between text-xs font-mono">
              <span className="text-slate-400">COGNITIVE ENGINE TRACE STREAM</span>
              <span className="text-cyan-500/80 hover:text-cyan-400 transition cursor-pointer" onClick={() => setTraces([])}>
                Clear
              </span>
            </div>

            <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-3 font-mono text-xs">
              {traces.length === 0 ? (
                <div className="flex-1 flex flex-col items-center justify-center text-slate-600 py-10">
                  <Terminal className="w-8 h-8 opacity-40 mb-2 stroke-[1.5]" />
                  <span>Terminal idle. Dispatch an objective to stream live traces.</span>
                </div>
              ) : (
                traces.map((trace) => {
                  const stageStyles: Record<string, string> = {
                    planner: "text-purple-400 bg-purple-500/10 border-purple-500/20",
                    reasoning: "text-amber-400 bg-amber-500/10 border-amber-500/20",
                    decision: "text-sky-400 bg-sky-500/10 border-sky-500/20",
                    execution: "text-emerald-400 bg-emerald-500/10 border-emerald-500/20",
                    reflection: "text-pink-400 bg-pink-500/10 border-pink-500/20",
                    learning: "text-indigo-400 bg-indigo-500/10 border-indigo-500/20",
                    memory: "text-teal-400 bg-teal-500/10 border-teal-500/20",
                  };

                  return (
                    <div key={trace.id} className="border-l-2 border-slate-800 pl-3 py-1 bg-slate-900/20 rounded-r-md">
                      <div className="flex flex-wrap items-center gap-2 mb-1.5 text-[10px]">
                        <span className="text-slate-500">
                          {new Date(trace.timestamp).toLocaleTimeString()}
                        </span>
                        <span className={`px-2 py-0.5 border text-[9px] rounded font-bold uppercase tracking-wider ${stageStyles[trace.stage] || "text-slate-400"}`}>
                          {trace.stage}
                        </span>
                        {trace.agent && (
                          <span className="px-1.5 py-0.5 bg-slate-800 text-slate-300 border border-slate-700/80 rounded font-semibold text-[9px]">
                            {trace.agent}
                          </span>
                        )}
                      </div>
                      <p className="text-slate-200 mb-1 leading-relaxed text-sm">{trace.message}</p>

                      {/* Display structural data if appended */}
                      {trace.data && (
                        <pre className="mt-2 text-[11px] bg-slate-900/65 overflow-x-auto p-3 rounded border border-slate-800 max-h-72 leading-relaxed text-slate-400 font-mono">
                          {JSON.stringify(trace.data, null, 2)}
                        </pre>
                      )}
                    </div>
                  );
                })
              )}
              <div ref={consoleBottomRef} />
            </div>
          </div>

          {/* Dependency Decomposition Step Graph Map */}
          {executionPlan && (
            <div className="bg-slate-900/55 rounded-xl border border-slate-800 p-5 flex flex-col gap-3 shrink-0">
              <h3 className="text-xs font-semibold text-slate-300 font-mono tracking-wider uppercase">Decomposed Execution Steps</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                {executionPlan.steps.map((step: any) => (
                  <div
                    key={step.id}
                    className={`p-3 rounded-lg border flex flex-col justify-between gap-2.5 transition ${
                      step.status === "completed"
                        ? "bg-emerald-950/20 border-emerald-800/40"
                        : step.status === "failed"
                        ? "bg-rose-950/20 border-rose-800/40"
                        : "bg-slate-950 border-slate-800"
                    }`}
                  >
                    <div className="flex items-center justify-between text-[10px] font-mono">
                      <span className="text-slate-500 font-bold">{step.id}</span>
                      <span className="px-1.5 py-0.5 bg-slate-800 text-slate-400 rounded text-[9px] font-medium border border-slate-700">
                        {step.assignedAgent}
                      </span>
                    </div>
                    <div className="font-sans text-xs text-slate-200 line-clamp-2 leading-snug">{step.title}</div>
                    <div className="flex items-center gap-1 mt-1 text-[10px] font-mono font-bold">
                      {step.status === "completed" ? (
                        <span className="text-emerald-400 flex items-center gap-1 uppercase tracking-wider text-[9px]">
                          <CheckCircle2 className="w-3 h-3" /> COMMITTED
                        </span>
                      ) : step.status === "failed" ? (
                        <span className="text-rose-400 flex items-center gap-1 uppercase tracking-wider text-[9px]">
                          <XCircle className="w-3 h-3" /> BYPASSED
                        </span>
                      ) : (
                        <span className="text-slate-500 tracking-wider">PENDING</span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* PANEL C: Live Databases & Telemetry Trackers */}
        <div className="lg:col-span-1 flex flex-col gap-6">
          {/* Commerce Catalog DB Monitor */}
          <div className="bg-slate-900/60 rounded-xl border border-slate-800 p-5 flex flex-col gap-4">
            <h2 className="text-xs font-semibold text-white tracking-widest uppercase font-mono flex items-center gap-2">
              <FolderOpen className="w-4 h-4 text-cyan-400" /> Catalog DB State
            </h2>
            <div className="flex flex-col gap-3">
              {products.map((p) => (
                <div key={p.id} className="p-3 bg-slate-950/80 rounded-lg border border-slate-800 flex flex-col gap-2 relative">
                  {p.inventoryLevel < p.safetyStock && (
                    <span className="absolute top-2.5 right-2 px-1.5 py-0.5 bg-rose-500/10 border border-rose-500/20 text-rose-400 text-[8px] uppercase tracking-wider rounded font-mono font-bold animate-pulse">
                      Low Stock
                    </span>
                  )}
                  <div className="flex justify-between font-medium">
                    <span className="text-xs text-white truncate max-w-[140px]">{p.name}</span>
                    <span className="text-xs font-mono font-bold text-cyan-400">¥{p.currentPrice}</span>
                  </div>
                  <div className="grid grid-cols-2 gap-y-1.5 gap-x-2 text-[10px] font-mono text-slate-500 border-t border-slate-900 pt-1.5 mt-0.5">
                    <div>
                      Stock: <span className="text-slate-350 font-bold">{p.inventoryLevel}</span>
                    </div>
                    <div>
                      Safety: <span className="text-slate-350">{p.safetyStock}</span>
                    </div>
                    <div>
                      Margin: <span className="text-emerald-550 font-semibold">{p.profitMargin > 0 ? "¥" + p.profitMargin : "Invalid"}</span>
                    </div>
                    <div>
                      Acq: <span className="text-slate-400">¥{p.costPrice}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Memory Store Experience Log */}
          <div className="bg-slate-900/60 rounded-xl border border-slate-800 p-5 flex flex-col gap-4 max-h-[300px] overflow-hidden">
            <h2 className="text-xs font-semibold text-white tracking-widest uppercase font-mono flex items-center gap-2">
              <Bookmark className="w-4 h-4 text-cyan-400" /> Epistemic Memory
            </h2>
            <div className="flex-1 overflow-y-auto flex flex-col gap-2.5 pr-1">
              {experiences.length === 0 ? (
                <span className="text-xs text-slate-600 italic">No experiential memories recorded.</span>
              ) : (
                experiences
                  .slice()
                  .reverse()
                  .map((e) => (
                    <div key={e.id} className="p-2.5 bg-slate-950/60 border border-slate-800/80 rounded text-xs leading-relaxed">
                      <div className="flex items-center justify-between text-[9px] font-mono mb-1.5">
                        <span className={`px-1.5 text-slate-300 font-bold rounded ${e.outcomeType === "success" ? "bg-emerald-500/10 text-emerald-400" : "bg-rose-500/10 text-rose-400"}`}>
                          {e.outcomeType.toUpperCase()}
                        </span>
                        <span className="text-slate-500">{new Date(e.timestamp).toLocaleDateString()}</span>
                      </div>
                      <div className="text-slate-300 font-medium mb-1 truncate">{e.actionTaken}</div>
                      <div className="text-slate-450 italic font-medium scale-[0.98] origin-left text-slate-400 bg-slate-900/40 p-1.5 rounded">{e.lessonLearned}</div>
                    </div>
                  ))
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
