# Prompt Token Budgeter

![TypeScript](https://img.shields.io/badge/TypeScript-5%2B-3178C6?logo=typescript&logoColor=white)
![License](https://img.shields.io/badge/License-MIT-blue.svg)

**Fit prompt sections into a token budget.**

Prompt Token Budgeter estimates token counts for labeled text sections and trims them to fit a target budget. Use it to prepare structured prompts while keeping the most useful context available.

## Quick start

```bash
npx tsc --project tsconfig.json
node dist/prompt_token_budgeter.js --input sections.json --budget 280 --reserve 40
```

Choose how the available space is shared and optionally save the result:

```bash
node dist/prompt_token_budgeter.js --input sections.json --budget 320 --reserve 40 --strategy proportional --output plan.json
```

## Input format

Provide a JSON array of sections:

```json
[
  { "id": "system", "text": "Keep answers short and structured." },
  { "id": "context", "text": "Sales peaked in week seven." }
]
```

The tokenizer is a lightweight estimate, not an exact count for a specific language model. Check the final prompt with the model's tokenizer before relying on a strict limit.

## License

[MIT](LICENSE)
