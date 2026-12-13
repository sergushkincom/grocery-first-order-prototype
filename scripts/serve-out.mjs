import { createReadStream, existsSync, statSync } from "node:fs"
import { createServer } from "node:http"
import { extname, join, resolve, sep } from "node:path"

// Serves the static export in `out`.
// Extensionless paths map to `.html`, same as Cloudflare Pages.
// `.txt` is `text/plain` so Next.js client navigations accept the flight payload.

const root = resolve("out")
const port = Number(process.env.PORT || 3000)
const host = "127.0.0.1"

const types = {
  ".html": "text/html; charset=utf-8",
  ".txt": "text/plain; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json",
  ".xml": "application/xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".gif": "image/gif",
  ".svg": "image/svg+xml",
  ".ico": "image/x-icon",
  ".woff": "font/woff",
  ".woff2": "font/woff2",
  ".map": "application/json",
  ".rsc": "text/plain; charset=utf-8",
}

if (!existsSync(join(root, "index.html"))) {
  console.error("Missing out/index.html. Run pnpm build first.")
  process.exit(1)
}

function contentType(file) {
  const ext = extname(file).toLowerCase()
  if (types[ext]) return types[ext]
  // `opengraph-image` is a build-time PNG with no extension. A static host
  // only knows that from `_headers`; match it here too.
  if (file.endsWith(`${sep}opengraph-image`)) return "image/png"
  return "application/octet-stream"
}

function insideRoot(file) {
  const abs = resolve(file)
  return abs === root || abs.startsWith(root + sep)
}

function resolveFile(pathname) {
  let rel = decodeURIComponent(pathname).replace(/^\/+/, "")
  if (rel.includes("\0")) return null
  rel = rel.replace(/\/+$/, "")

  const candidates = rel ? [join(root, rel), join(root, `${rel}.html`), join(root, rel, "index.html")] : [join(root, "index.html")]

  for (const candidate of candidates) {
    if (!insideRoot(candidate)) continue
    try {
      if (statSync(candidate).isFile()) return candidate
    } catch {
      // try the next candidate
    }
  }
  return null
}

const server = createServer((req, res) => {
  if (req.method !== "GET" && req.method !== "HEAD") {
    res.writeHead(405, { Allow: "GET, HEAD" })
    res.end()
    return
  }

  const pathname = new URL(req.url ?? "/", "http://127.0.0.1").pathname
  let file
  try {
    file = resolveFile(pathname)
  } catch {
    file = null
  }

  if (!file) {
    const missing = join(root, "404.html")
    if (existsSync(missing)) {
      const missingStat = statSync(missing)
      res.writeHead(404, {
        "Content-Type": "text/html; charset=utf-8",
        "Content-Length": missingStat.size,
      })
      if (req.method === "HEAD") {
        res.end()
        return
      }
      createReadStream(missing).pipe(res)
      return
    }
    res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" })
    if (req.method === "HEAD") res.end()
    else res.end("Not found")
    return
  }

  const stat = statSync(file)
  res.writeHead(200, {
    "Content-Type": contentType(file),
    "Content-Length": stat.size,
  })
  if (req.method === "HEAD") {
    res.end()
    return
  }
  createReadStream(file).pipe(res)
})

server.listen(port, host, () => {
  console.log(`Serving out at http://${host}:${port}`)
})
