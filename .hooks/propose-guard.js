// propose-guard.js — propose-only mutation guard (ships with the template).
// Registered via app/.root/.opencode/opencode.json -> synced to workspace-root
// .opencode/opencode.json (UserPromptSubmit / PreToolUse).
// Language-agnostic; enforces a normalized read-only tool allow-list.

const EXEC_VERBS = new Set([
  "execute","implement","fix","build","run","do","go ahead","start",
  "apply","make it","create","perform","carry out","proceed","deploy"
]);

// Precompile each verb as a whole-word (whole-phrase) pattern so prose
// substrings like "document" ("do") or "todo" ("do") cannot unlock mutation.
// Phrase verbs match their spaces as \s+ ("go   ahead" counts as "go ahead").
function verbPattern(verb) {
  const phrase = verb
    .split(/\s+/)
    .map(w => w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"))
    .join("\\s+");
  return new RegExp(`\\b${phrase}\\b`);
}
const EXEC_PATTERNS = [...EXEC_VERBS].map(verbPattern);

function classify(prompt) {
  const p = (prompt || "").toLowerCase();
  const propose = p.includes("propose") || p.includes("design") || p.includes("spec");
  const action = EXEC_PATTERNS.some(re => re.test(p));
  return { propose, action, mutationAllowed: propose && action };
}

// UserPromptSubmit hook (post-prompt): set session flag.
function onUserPromptSubmit({ prompt, session }) {
  const r = classify(prompt);
  session.mutationAllowed = r.mutationAllowed;
  session.proposeOnly = r.propose && !r.action;
  return { allowed: true, mutationAllowed: r.mutationAllowed, reason: r.proposeOnly ? "propose-only: block mutation until execution verb present" : undefined };
}

// Tools that cannot mutate state. Everything else (edit, write, shell,
// execute, task, MCP tools, unknown/missing names) is blocked under
// propose-only: allow-list, fail-closed.
const READ_ONLY_TOOLS = new Set([
  "read","glob","grep","list","ls","webfetch","websearch","todoread","question","skill"
]);

// PreToolUse hook: under propose-only, allow read-only tools only.
function onPreToolUse({ toolName, session }) {
  const tool = String(toolName ?? "").toLowerCase();
  if (session.proposeOnly && !READ_ONLY_TOOLS.has(tool)) {
    return { allowed: false, reason: "propose-only guard: mutation blocked; include execution verb (e.g., implement fix) or confirm" };
  }
  return { allowed: true };
}

module.exports = { classify, onUserPromptSubmit, onPreToolUse };
