"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const fs = require("fs");
function parseArgs(argv) {
    const map = new Map();
    for (let i = 0; i < argv.length; i += 1) {
        const arg = argv[i];
        if (!arg.startsWith("--")) {
            continue;
        }
        const key = arg.slice(2);
        const next = argv[i + 1];
        if (next && !next.startsWith("--")) {
            map.set(key, next);
            i += 1;
        }
        else {
            map.set(key, "true");
        }
    }
    return {
        input: map.get("input") ?? "sections.json",
        budget: Number(map.get("budget") ?? 4096),
        reserve: Number(map.get("reserve") ?? 512),
        minKeep: Number(map.get("min-keep") ?? 64),
        strategy: map.get("strategy") ?? "proportional",
        output: map.get("output") ?? undefined,
    };
}
function tokenize(text) {
    return text.match(/\w+|[^\s\w]/g) ?? [];
}
function estimateTokens(text) {
    return tokenize(text).length;
}
function allocateBudget(sections, counts, args) {
    const minKeeps = counts.map((count) => Math.min(count, args.minKeep));
    const baseTotal = minKeeps.reduce((sum, val) => sum + val, 0);
    const available = args.budget - args.reserve - baseTotal;
    if (available < 0) {
        throw new Error("Budget too small for min-keep + reserve.");
    }
    const weights = counts.map((count, idx) => Math.max(0, count - minKeeps[idx]));
    const allocations = [...minKeeps];
    if (available === 0) {
        return { allocations, tokens: sections.map((s) => tokenize(s.text)) };
    }
    if (args.strategy === "greedy") {
        const order = weights
            .map((weight, idx) => ({ weight, idx }))
            .sort((a, b) => b.weight - a.weight);
        let remaining = available;
        for (const item of order) {
            if (remaining <= 0)
                break;
            const extra = Math.min(remaining, item.weight);
            allocations[item.idx] += extra;
            remaining -= extra;
        }
    }
    else {
        const totalWeight = weights.reduce((sum, w) => sum + w, 0);
        if (totalWeight > 0) {
            const shares = weights.map((w) => (available * w) / totalWeight);
            const extras = shares.map((share) => Math.floor(share));
            let remainder = available - extras.reduce((sum, val) => sum + val, 0);
            const order = shares
                .map((share, idx) => ({ idx, frac: share - Math.floor(share) }))
                .sort((a, b) => b.frac - a.frac);
            for (const item of order) {
                if (remainder <= 0)
                    break;
                extras[item.idx] += 1;
                remainder -= 1;
            }
            extras.forEach((extra, idx) => {
                allocations[idx] += Math.min(extra, weights[idx]);
            });
        }
    }
    return { allocations, tokens: sections.map((s) => tokenize(s.text)) };
}
function main() {
    const args = parseArgs(process.argv.slice(2));
    const raw = fs.readFileSync(args.input, "utf-8");
    const sections = JSON.parse(raw);
    const counts = sections.map((section) => estimateTokens(section.text));
    const { allocations, tokens } = allocateBudget(sections, counts, args);
    console.log(`Budget: ${args.budget} (reserve ${args.reserve})`);
    console.log(`Strategy: ${args.strategy}`);
    console.log(`Sections: ${sections.length}`);
    console.log("");
    const plan = sections.map((section, idx) => {
        const keep = allocations[idx];
        const total = counts[idx];
        const percent = total === 0 ? 0 : Math.round((keep / total) * 100);
        console.log(`- ${section.id}: ${total} -> ${keep} tokens (${percent}%)`);
        const trimmed = tokens[idx].slice(0, keep).join(" ").trim();
        return {
            id: section.id,
            tokens: keep,
            text: trimmed,
        };
    });
    if (args.output) {
        fs.writeFileSync(args.output, JSON.stringify(plan, null, 2));
        console.log(`\nWrote ${args.output}`);
    }
}
main();
