import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, "..");

function read(rel) {
  return fs.readFileSync(path.join(root, rel), "utf8");
}

/** Quartz community plugin: inject CSS + hydrate script. Markdown stays portable. */
export const Hotspots = () => ({
  name: "Hotspots",
  externalResources() {
    return {
      css: [{ content: read("../hotspots.css") + "\n" + read("../plugin-styles.css"), inline: true }],
      js: [
        {
          loadTime: "afterDOMReady",
          contentType: "inline",
          script: read("../hotspots-hydrate.js"),
        },
      ],
    };
  },
});

export default Hotspots;
