#!/usr/bin/env node
import readline from "node:readline";
import { ContextSyncStore } from "../src/store.mjs";

const TOOLS = [
  {
    name: "get_live_context",
    description: "Read current shared branch, summary, tasks, and architecture decisions across IDEs.",
    inputSchema: { type: "object", properties: {} },
  },
  {
    name: "set_live_context",
    description: "Update shared branch, summary, or active tasks.",
    inputSchema: {
      type: "object",
      properties: {
        active_branch: { type: "string" },
        summary: { type: "string" },
        tasks: { type: "array", items: { type: "string" } },
      },
    },
  },
  {
    name: "record_decision",
    description: "Append an architecture or workflow decision to shared cross-IDE memory.",
    inputSchema: {
      type: "object",
      properties: {
        title: { type: "string" },
        rationale: { type: "string" },
        author: { type: "string" },
      },
      required: ["title"],
    },
  },
];

function serveStdio(store) {
  const rl = readline.createInterface({ input: process.stdin, crlfDelay: Infinity });
  rl.on("line", (line) => {
    if (!line.trim()) return;
    let req;
    try {
      req = JSON.parse(line);
    } catch {
      return;
    }
    const { id, method, params } = req;
    if (method === "initialize") {
      process.stdout.write(JSON.stringify({ jsonrpc: "2.0", id, result: { protocolVersion: "2024-11-05", capabilities: { tools: {} }, serverInfo: { name: "context-sync-mcp", version: "0.1.0" } } }) + "\n");
    } else if (method === "tools/list") {
      process.stdout.write(JSON.stringify({ jsonrpc: "2.0", id, result: { tools: TOOLS } }) + "\n");
    } else if (method === "tools/call") {
      try {
        const name = params?.name;
        const args = params?.arguments || {};
        let out;
        if (name === "get_live_context") out = store.getContext();
        else if (name === "set_live_context") out = store.setContext(args);
        else if (name === "record_decision") out = store.recordDecision(args);
        else throw new Error(`Unknown tool: ${name}`);
        process.stdout.write(JSON.stringify({ jsonrpc: "2.0", id, result: { content: [{ type: "text", text: JSON.stringify(out, null, 2) }] } }) + "\n");
      } catch (err) {
        process.stdout.write(JSON.stringify({ jsonrpc: "2.0", id, error: { code: -32000, message: err.message } }) + "\n");
      }
    }
  });
}

const args = process.argv.slice(2);
const store = new ContextSyncStore();
if (args[0] === "serve" || args.length === 0) {
  serveStdio(store);
} else if (args[0] === "get") {
  console.log(JSON.stringify(store.getContext(), null, 2));
} else if (args[0] === "set" && args[1]) {
  console.log(JSON.stringify(store.setContext({ summary: args.slice(1).join(" ") }), null, 2));
} else {
  console.log("Usage: context-sync-mcp [serve | get | set <summary>]");
}
