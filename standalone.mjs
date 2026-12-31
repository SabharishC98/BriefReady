import { build } from "esbuild";
import postcss from "postcss";
import tailwind from "@tailwindcss/postcss";
import fs from "node:fs";
import path from "node:path";
const result = await build({
  stdin: {
    contents:
      "import {createRoot} from 'react-dom/client';import Desk from './app/Desk';createRoot(document.getElementById('root')).render(<Desk offline/>)",
    loader: "tsx",
    resolveDir: process.cwd(),
  },
  bundle: true,
  write: false,
  minify: true,
  jsx: "automatic",
  define: { "process.env.NODE_ENV": '"production"' },
});
const js = result.outputFiles[0].text.replace(/<\/script/gi, "<\\/script");
const from = path.resolve("app/style.css");
const styles = await postcss([tailwind()]).process(
  fs.readFileSync(from, "utf8"),
  { from },
);
const css = styles.css.replace(
  /url\(['"]?([^'")]+\.woff2)['"]?\)/g,
  (_, s) =>
    "url(data:font/woff2;base64," +
    fs.readFileSync(path.resolve("app", s)).toString("base64") +
    ")",
);
fs.writeFileSync(
  "BriefReady.html",
  '<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>BriefReady · Local review</title><style>' +
    css +
    '</style><body><div id="root"></div><script>' +
    js +
    "</script></body></html>",
);
