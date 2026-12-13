import { existsSync, readdirSync, readFileSync, statSync } from "node:fs"
import { join } from "node:path"

const configs = ["next.config.mjs", "next.config.js", "next.config.ts", "next.config.mts"].filter((name) =>
  existsSync(name),
)

if (configs.length === 0) {
  console.error("static export guard: next.config is missing")
  process.exit(1)
}

for (const name of configs) {
  const source = readFileSync(name, "utf8")
  if (!/output\s*:\s*['"]export['"]/.test(source)) {
    console.error(`static export guard: ${name} must set output: 'export'`)
    process.exit(1)
  }
}

if (!existsSync("out")) {
  console.error("static export guard: build output directory out is missing")
  process.exit(1)
}

const hits = []

function walk(dir) {
  for (const entry of readdirSync(dir)) {
    const path = join(dir, entry)
    const stat = statSync(path)
    if (stat.isDirectory()) {
      if (entry === "functions") hits.push(path + "/")
      walk(path)
      continue
    }
    if (entry === "_worker.js") hits.push(path)
  }
}

walk("out")

if (hits.length > 0) {
  console.error("static export guard: build output must stay fully static")
  for (const hit of hits) console.error(`  ${hit}`)
  process.exit(1)
}

console.log("static export guard: ok")
