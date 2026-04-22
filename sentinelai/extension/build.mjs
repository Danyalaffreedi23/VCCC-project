import * as esbuild from "esbuild";
import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(__dirname, "..");
const outDir = path.join(__dirname, "dist");

await fs.rm(outDir, { recursive: true, force: true });
await fs.mkdir(outDir, { recursive: true });

const common = {
  bundle: true,
  platform: "browser",
  target: ["chrome120"],
  sourcemap: false,
  logLevel: "info",
};

await esbuild.build({
  ...common,
  entryPoints: [path.join(__dirname, "src", "sw.ts")],
  outfile: path.join(outDir, "sw.js"),
  format: "iife",
});

await esbuild.build({
  ...common,
  entryPoints: [path.join(__dirname, "src", "content-bridge.ts")],
  outfile: path.join(outDir, "content-bridge.js"),
  format: "iife",
});

await esbuild.build({
  ...common,
  entryPoints: [path.join(__dirname, "src", "popup.ts")],
  outfile: path.join(outDir, "popup.js"),
  format: "iife",
});

await fs.copyFile(path.join(__dirname, "manifest.json"), path.join(outDir, "manifest.json"));
await fs.copyFile(path.join(__dirname, "popup.html"), path.join(outDir, "popup.html"));

console.log(`Extension built to ${path.relative(root, outDir)}`);