import fs from "node:fs";

function read(dir) {
  return fs.readdirSync(dir)
    .filter(f => f.endsWith(".md") && !f.startsWith("_"))
    .map(f => {
      let body = fs.readFileSync(`${dir}/${f}`, "utf8").replace(/\r/g, "");
      const meta = {};
      const m = body.match(/^---\n([\s\S]*?)\n---\n/);
      if (m) {
        body = body.slice(m[0].length);
        for (const line of m[1].split("\n")) {
          const i = line.indexOf(":");
          if (i > 0) meta[line.slice(0, i).trim()] = line.slice(i + 1).trim();
        }
      }
      const slug = f.slice(0, -3);
      return { ...meta, slug, body, title: meta.title || body.match(/^# (.+)$/m)?.[1] || slug };
    })
    .sort((a, b) => (b.date || b.slug).localeCompare(a.date || a.slug));
}

fs.mkdirSync("_site", { recursive: true });
fs.copyFileSync("web/index.html", "_site/index.html");
fs.writeFileSync("_site/content.json", JSON.stringify({ journal: read("journal"), mocks: read("mocks") }));
