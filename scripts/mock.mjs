import fs from "node:fs";

// Paper order, with the difficulty range allowed for each subject
const SLOTS = { combinatorics: [4, 6], geometry: [6, 8], "number theory": [4, 8] };

function parseCSV(text) {
  const rows = [[]];
  let cell = "", quoted = false;
  text = text.replace(/^\uFEFF/, "");
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (quoted) {
      if (c === '"' && text[i + 1] === '"') { cell += '"'; i++; }
      else if (c === '"') quoted = false;
      else cell += c;
    } else if (c === '"') quoted = true;
    else if (c === ",") { rows.at(-1).push(cell); cell = ""; }
    else if (c === "\n") { rows.at(-1).push(cell); cell = ""; rows.push([]); }
    else if (c !== "\r") cell += c;
  }
  rows.at(-1).push(cell);
  const [head, ...body] = rows.filter(r => r.some(x => x.trim()));
  if (!head) return [];
  return body.map(r => Object.fromEntries(head.map((h, i) => [h.trim().toLowerCase(), (r[i] ?? "").trim()])));
}

const pick = (row, ...keys) => keys.map(k => row[k]).find(Boolean) ?? "";

let bank = JSON.parse(fs.readFileSync("data/problems.json", "utf8"));
for (const f of fs.readdirSync("data").filter(f => f.endsWith(".csv")))
  bank = bank.concat(parseCSV(fs.readFileSync(`data/${f}`, "utf8")));

const problems = bank.map(r => ({
  title: pick(r, "title", "source", "problem source"),
  subject: (pick(r, "subject") || "combinatorics").toLowerCase(),
  difficulty: Number(pick(r, "difficulty")),
  statement: pick(r, "statement", "problem"),
  link: pick(r, "aops", "aops link", "link"),
})).filter(p => p.statement || p.link);

const today = new Date().toISOString().slice(0, 10);
const out = `mocks/${today}.md`;
if (fs.existsSync(out)) { console.log("Today's mock already exists."); process.exit(0); }

const key = p => (p.link || p.statement).replace(/\s+/g, " ");
const usedFile = "mocks/used.json";
const used = new Set(fs.existsSync(usedFile) ? JSON.parse(fs.readFileSync(usedFile, "utf8")) : []);

const chosen = [];
for (const [subject, [lo, hi]] of Object.entries(SLOTS)) {
  const pool = problems.filter(p => p.subject === subject && p.difficulty >= lo && p.difficulty <= hi && !used.has(key(p)));
  if (!pool.length) { console.log(`::warning::No unused ${subject} problem at difficulty ${lo}-${hi}.`); continue; }
  const p = pool[Math.floor(Math.random() * pool.length)];
  chosen.push(p);
  used.add(key(p));
}
if (!chosen.length) { console.log("::warning::No mock made. Add problems to data/."); process.exit(0); }

// Sources stay at the bottom so they don't give hints while solving
let md = `# Mock olympiad, ${today}\n\nTime: 4 hours 30 minutes. Write full proofs.\n\n`;
chosen.forEach((p, i) => { md += `## Problem ${i + 1}\n\n${p.statement || `[Read the problem on AoPS](${p.link})`}\n\n`; });
md += `---\n\n<details><summary>Sources (open after the paper)</summary>\n\n`;
chosen.forEach((p, i) => { md += `${i + 1}. ${p.title || "Unknown source"}${p.link ? ` ([AoPS](${p.link}))` : ""}\n`; });
md += `\n</details>\n`;
fs.writeFileSync(out, md);
fs.writeFileSync(usedFile, JSON.stringify([...used], null, 1));
console.log(`Made ${out} with ${chosen.length} problem(s).`);
