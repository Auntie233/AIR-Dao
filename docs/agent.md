# AIR Dao 1.2.0 | Agent quick reference

Native CLI scripting (1.2.0): request one example with `air-dao --guide native TOPIC`, choosing jsonl, logs, csv, json or sqlite. For more syntax, use `air-dao --help native`. Replace bare air in examples with the installed executable. Run pure programs with `air-dao --ir FILE`. Only for trusted scripts with explicit permission, use `air-dao --allow-io --ir FILE` for file, network or process access. Sessions and MCP cannot enable io.

Use the local MCP tool `air_session` for tabular checks, joins, source search, patch previews and reusable recipes. If Python already holds decoded records and a short expression suffices, keep them there. Keep external I/O in the host. Use only authorized data.

## Send these arguments as separate calls on one connection

```json
{"data":[{"code":"A"},{"code":"B"},{"code":"A"}],"program":"group @g @in code count\nview @g"}
```
```json
{"program":"filter @top @g count>=2\nview @top"}
```

Expect A=2, B=1 then only A=2. Each @name binds once. Before new input send {"program":"drop @in"}. Use new names for subsequent outputs. The MCP frame limit is 64 KiB. No default file grants.

## Find and use a recipe

- List built-ins with {"program":"find-cap base:* brief"}. If next is set, use it as the cursor before :brief.
- Check a contract with {"program":"inspect base:reconcile"}. In a fresh session with granted snapshots due.csv (id,due) and paid.csv (id,paid), use:
```json
{"program":"call @missing @extra @due @sum base:reconcile due.csv paid.csv 19.50\nreturn @missing @extra @due @sum"}
```
- IDs must be unique and nonblank on each side. Missing payments differ from zero payments. Only matched gaps >= 19.50 enter the sum.
- With a private catalog, try {"program":"find-cap ?sales :example"}. Check the scope of the passed samples. Substitute entire slots, then send the filled program separately.
- For granted projects use {"program":"index @i . .rs\nfind @h @i TODO\nbudget 1000\nview @h 1"}. Check truncated and next. On STALE rebuild from current sources. Preview changes with diff. Never assume a patch was applied.
- Check isError and the result before continuing. For exact numeric values use the JSON in content[0].text. Compact JSON is the default in 1.2.0: a single cell returns its value directly, tables start with a column array, and structuredContent is omitted (add `--full` if full metadata or structuredContent is required). Validate outputs against independent expectations.
- If recording is appropriate, send {"program":"history on"} before exploring. Inspect dependencies with why @name. Use {"spec":"recipes"} for freeze and parameter rules. Review exported text for private paths, literals and comments. Recording is in memory, off by default. MCP cannot save files.
- Use {"spec":"ops"} for syntax or {"spec":""} for the short overview. CLI equivalents include air-dao --help (short), air-dao --full --help (full), air-dao --spec ops and air-dao --session. Session-only commands do not go in -e.
