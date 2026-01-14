# Token Basin

Token Basin is a CLI planner that assigns token budgets across prompt sections.

## Quick start

```bash
npx tsc --project tsconfig.json
node dist/app.js --input sections.json --budget 280 --reserve 40
```

## Features

- Estimates token counts with a lightweight tokenizer.
- Allocates remaining budget proportionally or greedily.
- Emits a trimmed JSON output for downstream prompt assembly.

## Example

```bash
node dist/app.js --input sections.json --budget 320 --reserve 40 --strategy proportional --output plan.json
```

## Options

- `--input`: Path to JSON array with `{ id, text }`.
- `--budget`: Total token budget.
- `--reserve`: Tokens reserved for tool outputs or model responses.
- `--strategy`: `proportional` or `greedy`.
- `--min-keep`: Minimum tokens per section.
- `--output`: Write trimmed sections as JSON.
