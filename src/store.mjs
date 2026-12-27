import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";

export class ContextSyncStore {
  constructor(filePath = path.join(process.cwd(), ".context-sync.json")) {
    this.filePath = path.resolve(filePath);
  }

  _load() {
    if (!fs.existsSync(this.filePath)) {
      return { updated_at: null, active_branch: "main", summary: "", decisions: [], tasks: [] };
    }
    return JSON.parse(fs.readFileSync(this.filePath, "utf8"));
  }

  _save(state) {
    state.updated_at = new Date().toISOString();
    fs.mkdirSync(path.dirname(this.filePath), { recursive: true });
    fs.writeFileSync(this.filePath, JSON.stringify(state, null, 2) + "\n", "utf8");
    return state;
  }

  getContext() {
    const state = this._load();
    const state_sha256 = crypto.createHash("sha256").update(JSON.stringify(state)).digest("hex");
    return { ...state, state_sha256 };
  }

  setContext({ active_branch, summary, tasks }) {
    const state = this._load();
    if (typeof active_branch === "string") state.active_branch = active_branch;
    if (typeof summary === "string") state.summary = summary;
    if (Array.isArray(tasks)) state.tasks = tasks;
    this._save(state);
    return this.getContext();
  }

  recordDecision({ title, rationale, author = "agent" }) {
    if (!title || typeof title !== "string") throw new Error("Decision title is required");
    const state = this._load();
    const entry = {
      id: `dec-${state.decisions.length + 1}`,
      title,
      rationale: String(rationale || ""),
      author: String(author),
      created_at: new Date().toISOString(),
    };
    state.decisions.push(entry);
    this._save(state);
    return entry;
  }
}
