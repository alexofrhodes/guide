import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));

function read(rel) {
  return fs.readFileSync(path.join(here, rel), "utf8");
}

/** Quartz community plugin: inject CSS + hydrate script. Markdown stays portable. */
export const Hotspots = () => ({
  name: "Hotspots",
  markdownPlugins() {
    return [];
  },
  externalResources() {
    return {
      css: [{ content: read("hotspots.css") + "\n" + read("plugin-styles.css"), inline: true }],
      js: [
        {
          loadTime: "afterDOMReady",
          contentType: "inline",
          script: read("hotspots-hydrate.js"),
        },
      ],
      assets: [{ from: path.join(here, "vendor"), to: "hotspots/vendor" }],
    };
  },
});

export default Hotspots;
