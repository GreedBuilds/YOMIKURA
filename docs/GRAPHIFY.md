# Graphify — Codebase Knowledge Graph for YOMIKURA

**Status:** Configured for development / GitHub Codespaces. Graph generation happens inside each developer's environment; a successful graph build must be verified there.

## Why Graphify?

Graphify turns the YOMIKURA source tree into a local, queryable **code knowledge graph**. We use it to understand file relationships, feature boundaries, import/call chains, and how changes in Authentication, Reader, Library, Author, and Admin modules might affect other components.

Graphify is **development tooling**, not a public-facing manga feature or a substitute for the design journal, task tracking, code review, or tests.

**Upstream:** [Graphify-Labs/graphify](https://github.com/Graphify-Labs/graphify)  
**Package:** [`graphifyy`](https://pypi.org/project/graphifyy/) (two "y"s), currently pinned to `0.9.114` in `scripts/setup-graphify.sh`.  
**License:** Apache-2.0 for Graphify itself; YOMIKURA original source remains MIT-licensed. We do not vendor Graphify's library source.

## Automatic setup for a new Codespace

A new Codespace created from `development` runs:

1. `npm install --no-audit --no-fund`
2. `bash scripts/setup-graphify.sh`

The setup script installs the isolated Graphify CLI through `uv` and its pinned Python runtime, registers the **official project-scoped Agent Skills integration** and **VS Code Copilot Chat integration**, then runs a **local code-only extraction**. First-run setup needs internet access. It may increase Codespaces setup time.

## Existing Codespace — one-time setup

Since Codespaces only runs `postCreateCommand` during creation, **existing** Codespaces must run:

```bash
git pull --ff-only origin development
bash scripts/setup-graphify.sh
```

The setup script does not install Graphify in the live Next.js site or in the Vercel production runtime.

### View and query the graph

After successful setup:

```bash
graphify --version
graphify god-nodes --top 5
graphify query "What depends on the authentication components?"
graphify explain "AuthScreen"
graphify update .
```

Open the generated `graphify-out/graph.html` in Codespaces / VS Code to navigate the code relationships visually. If the HTML opens blank in VS Code, use the file's browser preview rather than the app's port 3000—Graphify's visualization is a static file, not the Next.js website.

For an agent that recognizes Graphify project skills, use `/graphify .` (or `$graphify` in Codex) to guide analysis; in a normal terminal use **`graphify extract . --code-only`**, not a slash command.

The graph contains actual source relationships, so `graphify-out/` is ignored by Git and **should remain private**.

## Keeping the map fresh

- After editing code, run `graphify update .`.
- After major architectural changes, run `graphify extract . --code-only`.
- Optionally run `graphify hook install` **inside your Codespace** to update the graph after commits, checkouts, merges and rebases. Note that the hook changes local Git configuration and may modify `.gitattributes`; review those changes before committing.
- Update `docs/DESIGN_JOURNAL.md` independently to record design and decision history. Graphify does not replace this human-authored context.
- Only use the semantic/document extraction mode after reviewing the privacy and external-model implications.

## Privacy and behavior

- Default setup runs **`graphify extract . --code-only`**, which parses source locally without a model call or API key.
- No Graphify Cloud account, MCP connector, hosted graph, or LLM backend is configured by this project.
- Generated files in `graphify-out/` are excluded from Git because this is a **private** repository and the graph may reveal source structure.
- Installer-generated project agent instructions (for example `.agents/skills/graphify/` or `.github/copilot-instructions.md`) may appear as local untracked files. They are tool configuration, not application source; review before deliberately committing them.
- When multiple AI coding assistants are used, avoid duplicating mutually conflicting global and project instructions.

## Verification checklist

- [ ] `graphify --version` reports the pinned CLI version.
- [ ] `graphify-out/graph.json` exists and contains indexed YOMIKURA code.
- [ ] `graphify god-nodes --top 5` prints components from the codebase.
- [ ] `graphify-out/graph.html` opens and shows navigable nodes and edges.
- [ ] Generated Graphify data is **not** staged or committed.
- [ ] The normal Next.js development server still works on port 3000.

### References

- [Graphify source](https://github.com/Graphify-Labs/graphify)
- [Official quickstart](https://docs.graphify.com/quickstart)
- [CLI reference](https://docs.graphify.com/reference/overview)
- [Always-on agent workflows](https://docs.graphify.com/open-source/vibe-coding)
