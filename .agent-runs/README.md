# Agent Run Logs

Structured execution records for `npm run ai:broker` are stored here:
- `<runId>.json`: Individual run record (`assumptions`, `failures`, `evalGatePassed`, `loadedFiles`).
- `runs.jsonl`: Append-only JSON Lines audit log across runs.
