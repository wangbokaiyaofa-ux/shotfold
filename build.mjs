import { build } from "esbuild";
import { readFileSync, mkdirSync, writeFileSync, existsSync } from "node:fs";
const read = (p) => readFileSync(p, "utf8");
const bundle = await build({
  entryPoints: ["src/main.jsx"],
  bundle: true,
  write: false,
  outdir: "dist",
  loader: { ".woff2": "dataurl", ".svg": "dataurl" },
  minify: true,
  legalComments: "inline",
  metafile: true,
  jsx: "automatic",
  define: { "process.env.NODE_ENV": '"production"' },
});
const content = (ext) =>
  bundle.outputFiles.find((f) => f.path.endsWith(ext)).text;
const notices = new Set();
for (const file of Object.keys(bundle.metafile.inputs)) {
  const pkg = file.match(/^node_modules\/(?:@[^/]+\/)?[^/]+/)?.[0];
  if (!pkg) continue;
  const path = ["LICENSE", "LICENSE.md", "LICENSE.txt", "OFL.txt"]
    .map((n) => pkg + "/" + n)
    .find(existsSync);
  if (path) notices.add(pkg + "\n" + read(path));
  else console.warn("Check license for", pkg);
}
const html = read("index.html")
  .replace("</head>", () => "<style>" + content(".css") + "</style></head>")
  .replace(
    /<script .*?<\/script>/,
    () =>
      "<script>" +
      content(".js").replace(/<\/script/gi, "<\\/script") +
      "</script><!-- " +
      [...notices].join("\n").replaceAll("--", "—") +
      " -->",
  );
mkdirSync("dist", { recursive: true });
writeFileSync("dist/index.html", html);
console.log("Offline build", Buffer.byteLength(html), "bytes");
