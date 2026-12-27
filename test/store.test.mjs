import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { ContextSyncStore } from "../src/store.mjs";

test("ContextSyncStore sets, gets, and records decisions with sha256", () => {
  const tmpFile = path.join(os.tmpdir(), `ctx-sync-${Date.now()}.json`);
  const store = new ContextSyncStore(tmpFile);

  const s1 = store.setContext({ active_branch: "feat/mcp", summary: "Syncing Cursor + Pi", tasks: ["t1"] });
  assert.equal(s1.active_branch, "feat/mcp");
  assert.equal(s1.state_sha256.length, 64);

  const dec = store.recordDecision({ title: "Use stdio MCP", rationale: "Zero-config in Cursor & Claude Code", author: "soren" });
  assert.equal(dec.id, "dec-1");

  const s2 = store.getContext();
  assert.equal(s2.decisions.length, 1);
  assert.notEqual(s1.state_sha256, s2.state_sha256);

  fs.unlinkSync(tmpFile);
});
