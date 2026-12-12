// copy-map-worker.mjs - MapLibre draws the map in a background "worker" file.
// Next.js can't bundle it, so we copy it into public/ where the browser can load it.
import { copyFileSync, mkdirSync } from "node:fs";

const root = new URL("../", import.meta.url);
mkdirSync(new URL("public/", root), { recursive: true });
copyFileSync(
  new URL("node_modules/maplibre-gl/dist/maplibre-gl-worker.mjs", root),
  new URL("public/maplibre-gl-worker.mjs", root),
);
console.log("Copied the MapLibre worker to public/");
