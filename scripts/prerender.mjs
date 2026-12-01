import { createServer } from "vite";
import { readFile, writeFile, mkdir } from "node:fs/promises";
import path from "node:path";

const output = path.join(process.cwd(), "dist/public");
const template = await readFile(path.join(output, "index.html"), "utf8");
const server = await createServer({
  mode: "production",
  server: { middlewareMode: true, hmr: false },
  appType: "custom",
});

function escape(value) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll('"', "&quot;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
}

function setMeta(html, key, value) {
  const pattern = new RegExp(
    `(<meta\\s+(?:name|property)="${key}"\\s+content=")[^"]*("\\s*\\/?>)`
  );
  if (!pattern.test(html)) throw new Error(`Missing metadata template: ${key}`);
  return html.replace(
    pattern,
    (_match, before, after) => before + escape(value) + after
  );
}

try {
  const { render } = await server.ssrLoadModule("/src/entry-server.tsx");
  const pages = [
    {
      route: "/",
      file: "index.html",
      title: "Neural Operators for EV Charging — Charge / Operators",
      description:
        "An animated research field guide to neural operators for electric vehicle charging: mathematical structure, eight capability metrics, benchmarks, manuscript-reported results, and open problems.",
    },
    {
      route: "/ev-charging",
      file: "ev-charging/index.html",
      title: "Neural Operators for EV Charging — Charge / Operators",
      description:
        "An animated research field guide to neural operators for electric vehicle charging: mathematical structure, eight capability metrics, benchmarks, manuscript-reported results, and open problems.",
    },
  ];
  for (const page of pages) {
    const body = render(page.route);
    if (body.length < 5000)
      throw new Error(`Missing prerendered content for ${page.route}`);
    let html = template.replace(
      '<div id="root"></div>',
      `<div id="root">${body}</div>`
    );
    html = html.replace(
      /<title>.*?<\/title>/s,
      `<title>${escape(page.title)}</title>`
    );
    html = setMeta(html, "description", page.description);
    html = setMeta(html, "og:title", page.title);
    html = setMeta(html, "og:description", page.description);
    html = setMeta(
      html,
      "og:type",
      "website"
    );
    html = setMeta(html, "twitter:title", page.title);
    html = setMeta(html, "twitter:description", page.description);
    html = html.replace(
      "</head>",
      '<noscript><style>[style*="opacity:0"]{opacity:1!important;transform:none!important}</style></noscript></head>'
    );
    const destination = path.join(output, page.file);
    await mkdir(path.dirname(destination), { recursive: true });
    await writeFile(destination, html);
    console.log(
      `Prerendered ${page.route}: ${body.length} characters of page content`
    );
  }
} finally {
  await server.close();
}
