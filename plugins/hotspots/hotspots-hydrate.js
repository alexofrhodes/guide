/* Quartz / static hydrate for Hotspots md-kit fences. No Obsidian APIs. */
(function () {
  const LANGS = [
    "hotspots", "annotated", "callouts", "img-markup", "tabs", "columns", "img-grid",
    "masonry", "carousel", "compare", "table", "data", "list", "timeline", "map",
    "hotmaps", "pannellum", "quiz", "flipcards", "flashcards", "playbook",
  ];

  function parseFence(src) {
    const lines = String(src || "").replace(/^\uFEFF/, "").split(/\r?\n/);
    let i = 0;
    while (i < lines.length && !lines[i].trim()) i++;
    const options = {};
    if ((lines[i] || "").trim().toLowerCase().startsWith("options:")) {
      const first = lines[i].replace(/^\s*options:\s*/i, "").trim();
      if (first.startsWith("{")) {
        try { Object.assign(options, JSON.parse(first)); } catch (e) {}
        i++;
      } else {
        i++;
        while (i < lines.length && (/^\s+\S/.test(lines[i]) || /^\s*[\w-]+\s*:/.test(lines[i]))) {
          const m = lines[i].match(/^\s*([\w-]+)\s*:\s*(.+)$/);
          if (m) options[m[1]] = m[2].trim();
          i++;
        }
      }
    }
    const refs = [];
    const body = [];
    const refRe = /^\s*(?:!)?\[\[([^\]]+)\]\].*$|^\s*\[([^\]]+)\].*$/;
    for (; i < lines.length; i++) {
      const opt = lines[i].match(/^(title|image|media|layout|height)\s*:\s*(.+)$/i);
      if (opt && !body.length && !refs.length) {
        options[opt[1].toLowerCase()] = opt[2].trim();
        continue;
      }
      const m = lines[i].match(refRe);
      if (m) refs.push((m[1] || m[2] || "").split("|")[0].trim());
      else body.push(lines[i]);
    }
    return { options, refs, body: body.join("\n").trim() };
  }

  function el(tag, cls, text) {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text) n.textContent = text;
    return n;
  }

  function siteRoot() {
    if (window.quartzStaticUrl) return new URL("..", window.quartzStaticUrl);
    return new URL(".", location.href);
  }

  function pluginAsset(rel) {
    if (window.quartzStaticUrl) return new URL("plugins/hotspots/vendor/" + rel, window.quartzStaticUrl).href;
    return rel;
  }

  function resolveUrl(path) {
    if (!path) return path;
    if (/^(https?:|data:|blob:|app:)/i.test(path) || path.startsWith("/")) return path;
    const clean = path.replace(/^\.\//, "").replace(/\\/g, "/").toLowerCase();
    try { return new URL(clean, siteRoot()).href; } catch (e) { return clean; }
  }

  async function fetchText(path) {
    const res = await fetch(resolveUrl(path));
    if (!res.ok) throw new Error(path);
    return res.text();
  }

  function parseCsv(text) {
    const rows = [];
    let row = [], cell = "", q = false;
    const s = text.replace(/^\uFEFF/, "");
    for (let i = 0; i < s.length; i++) {
      const ch = s[i];
      if (q) {
        if (ch === '"') { if (s[i + 1] === '"') { cell += '"'; i++; } else q = false; }
        else cell += ch;
      } else if (ch === '"') q = true;
      else if (ch === "," || ch === "\t" || ch === ";") { row.push(cell); cell = ""; }
      else if (ch === "\n" || ch === "\r") {
        if (ch === "\r" && s[i + 1] === "\n") i++;
        row.push(cell); cell = "";
        if (row.some((c) => c.trim())) rows.push(row);
        row = [];
      } else cell += ch;
    }
    row.push(cell);
    if (row.some((c) => c.trim())) rows.push(row);
    if (!rows.length) return [];
    const headers = rows[0].map((h) => h.trim());
    return rows.slice(1).map((r) => {
      const o = {};
      headers.forEach((h, idx) => { o[h] = (r[idx] || "").trim(); });
      return o;
    });
  }

  function asRows(data) {
    if (Array.isArray(data)) return data.map((x) => (x && typeof x === "object" ? x : { name: String(x) }));
    if (data && typeof data === "object") {
      for (const k of ["rows", "items", "data", "cards", "questions", "places", "markers"]) {
        if (Array.isArray(data[k])) return asRows(data[k]);
      }
    }
    return [];
  }

  async function loadData(ref) {
    const text = await fetchText(ref);
    if (/\.json$/i.test(ref) || text.trim().startsWith("{") || text.trim().startsWith("[")) {
      const json = JSON.parse(text);
      return { rows: asRows(json), tree: json };
    }
    const rows = parseCsv(text);
    return { rows, tree: rows };
  }

  function parseList(body) {
    const root = [];
    const stack = [];
    const rows = [];
    String(body || "").split(/\r?\n/).forEach((line) => {
      const m = line.match(/^(\s*)[-*]\s+(?:\[([ xX])\]\s+)?(.+)$/);
      if (m) {
        const indent = m[1].replace(/\t/g, "  ").length;
        const node = { name: m[3].trim(), done: m[2] != null ? m[2].toLowerCase() === "x" : undefined, props: {}, children: [] };
        while (stack.length && stack[stack.length - 1].indent >= indent) stack.pop();
        if (stack.length) stack[stack.length - 1].node.children.push(node);
        else root.push(node);
        stack.push({ indent, node });
        return;
      }
      const kv = line.match(/^\s+([A-Za-z][\w-]*)\s*:\s*(.+)$/);
      if (kv && stack.length) stack[stack.length - 1].node.props[kv[1]] = kv[2].trim();
    });
    const walk = (nodes, group) => {
      nodes.forEach((n) => {
        if (!n.children.length) rows.push(Object.assign({ name: n.name, group: group, done: n.done == null ? "" : n.done }, n.props));
        walk(n.children, n.name);
      });
    };
    walk(root, "");
    return { tree: root, rows };
  }

  function groupTree(rows, keys) {
    if (!keys.length) return rows.map((r) => ({ name: r.name || r.title || "", props: r, children: [] }));
    const k = keys[0];
    const rest = keys.slice(1);
    const map = new Map();
    rows.forEach((r) => {
      const g = r[k] || "(none)";
      if (!map.has(g)) map.set(g, []);
      map.get(g).push(r);
    });
    return [...map.entries()].map(([name, list]) => ({
      name,
      props: {},
      children: rest.length ? groupTree(list, rest) : list.map((r) => ({ name: r.name || r.title || "", props: r, children: [] })),
    }));
  }

  function sections(body) {
    const chunks = String(body || "").split(/^##\s+/m);
    return chunks.slice(1).map((p) => p.trim()).filter(Boolean).map((part) => {
      const nl = part.indexOf("\n");
      return { title: (nl >= 0 ? part.slice(0, nl) : part).trim(), body: nl >= 0 ? part.slice(nl + 1).trim() : "" };
    });
  }

  function btn(text, on) {
    const b = el("button", "hot-btn" + (on ? " is-active" : ""), text);
    b.type = "button";
    return b;
  }

  async function hydrate(lang, src, host) {
    const parsed = parseFence(src);
    host.classList.add("hot-block");
    if (lang === "tabs") {
      let tabs = [];
      if (/^\s*tab:\s+/im.test(src)) {
        let cur = null;
        src.split(/\r?\n/).forEach((line) => {
          const m = line.match(/^\s*tab:\s+(.+)$/i);
          if (m) { cur = { title: m[1].trim(), body: "" }; tabs.push(cur); }
          else if (cur) cur.body += (cur.body ? "\n" : "") + line;
        });
      } else tabs = sections(parsed.body || src);
      const nav = el("div", "hot-tabs-nav");
      const panels = el("div", "hot-tabs-panels");
      host.append(nav, panels);
      const show = (i) => {
        [...nav.children].forEach((b, j) => b.classList.toggle("is-active", j === i));
        panels.innerHTML = "";
        const p = el("div", "hot-tabs-panel");
        p.innerHTML = (tabs[i].body || "").replace(/\n/g, "<br>");
        panels.append(p);
      };
      tabs.forEach((t, i) => {
        const b = btn(t.title, i === 0);
        b.onclick = () => show(i);
        nav.append(b);
      });
      show(Number(parsed.options.default) || 0);
      return;
    }
    if (lang === "columns") {
      host.classList.add("hot-columns");
      host.style.display = "grid";
      const chunks = (parsed.body || src).split(/^\s*---\s*$/m).map((c) => c.trim()).filter(Boolean);
      host.style.gridTemplateColumns = chunks.map(() => "1fr").join(" ");
      host.style.gap = parsed.options.gap || "1rem";
      chunks.forEach((c) => {
        const col = el("div", "hot-col");
        col.innerHTML = c.replace(/\n/g, "<br>");
        host.append(col);
      });
      return;
    }
    if (lang === "img-grid" || lang === "masonry" || lang === "carousel" || lang === "compare") {
      let refs = parsed.refs.length ? parsed.refs : (parsed.body || src).split(/\r?\n/).map((l) => {
        const m = l.match(/\[\[?([^\]]+)\]\]?/);
        return (m ? m[1] : l).split("|")[0].trim();
      }).filter(Boolean);
      refs = refs.flatMap((r) => {
        if (!/\*/.test(r)) return [r];
        const dir = r.replace(/[^/\\]+$/, "");
        if (/\*\.svg$/i.test(r)) return ["sample-a.svg", "sample-b.svg", "sample-c.svg", "demo.svg"].map((n) => dir + n);
        return [r];
      });
      if (lang === "compare" && refs.length >= 2) {
        host.classList.add("hot-compare");
        const stage = el("div", "hot-compare-stage");
        const afterWrap = el("div", "hot-compare-after-wrap");
        const beforeWrap = el("div", "hot-compare-before-wrap");
        const afterImg = document.createElement("img");
        afterImg.className = "hot-compare-img";
        afterImg.src = resolveUrl(refs[1]);
        const beforeImg = document.createElement("img");
        beforeImg.className = "hot-compare-img";
        beforeImg.src = resolveUrl(refs[0]);
        afterWrap.append(afterImg);
        beforeWrap.append(beforeImg);
        const handle = el("button", "hot-compare-handle");
        handle.type = "button";
        stage.append(afterWrap, beforeWrap, handle);
        host.append(stage);
        let pct = 50;
        const apply = () => {
          stage.style.setProperty("--hot-compare", pct + "%");
          host.style.setProperty("--hot-compare", pct + "%");
          beforeWrap.style.clipPath = "inset(0 " + (100 - pct) + "% 0 0)";
          handle.style.left = pct + "%";
        };
        apply();
        handle.onpointerdown = (e) => {
          handle.setPointerCapture(e.pointerId);
          handle.onpointermove = (ev) => {
            const r = stage.getBoundingClientRect();
            pct = Math.max(0, Math.min(100, ((ev.clientX - r.left) / r.width) * 100));
            apply();
          };
        };
        return;
      }
      if (lang === "masonry") {
        host.classList.add("hot-masonry");
        host.style.columnCount = parsed.options.columns || 3;
        refs.forEach((r) => {
          const item = el("div", "hot-masonry-item");
          const img = document.createElement("img");
          img.src = resolveUrl(r);
          item.append(img);
          host.append(item);
        });
        return;
      }
      if (lang === "img-grid") {
        host.classList.add("hot-img-grid");
        const row = el("div", "hot-img-grid-row");
        refs.forEach((r) => {
          const img = document.createElement("img");
          img.src = resolveUrl(r);
          row.append(img);
        });
        host.append(row);
        return;
      }
      host.classList.add("hot-carousel");
      host.style.setProperty("--hot-car-h", (parsed.options.height || 340) + "px");
      const view = el("div", "hot-car-view");
      const chrome = el("div", "hot-car-chrome");
      host.append(view, chrome);
      let i = 0;
      const paint = () => {
        view.innerHTML = "";
        const img = document.createElement("img");
        img.className = "hot-img";
        img.src = resolveUrl(refs[i]);
        view.append(img);
      };
      const prev = btn("‹");
      const next = btn("›");
      prev.onclick = () => { i = (i - 1 + refs.length) % refs.length; paint(); };
      next.onclick = () => { i = (i + 1) % refs.length; paint(); };
      chrome.append(prev, next);
      host.tabIndex = 0;
      host.onkeydown = (e) => {
        if (e.key === "ArrowRight") next.click();
        if (e.key === "ArrowLeft") prev.click();
      };
      paint();
      return;
    }
    if (lang === "table" || lang === "data" || lang === "list") {
      let rows = [];
      let tree = [];
      if (parsed.refs[0]) rows = (await loadData(parsed.refs[0])).rows;
      else if (parsed.body.trim().startsWith("{") || parsed.body.trim().startsWith("[")) rows = asRows(JSON.parse(parsed.body));
      else if (/^\s*[-*]\s+/m.test(parsed.body)) {
        const listed = parseList(parsed.body);
        tree = listed.tree;
        rows = listed.rows;
      } else rows = parseCsv(parsed.body);
      const groupBy = String(parsed.options.groupBy || "").split(",").map((s) => s.trim()).filter(Boolean);
      if (groupBy.length && rows.length) tree = groupTree(rows, groupBy);
      if (!tree.length && rows.length) tree = rows.map((r) => ({ name: r.name || r.title || "", props: r, children: [] }));
      if (lang !== "table") {
        const views = String(parsed.options.views || "table,cards,chart").split(",").map((s) => s.trim());
        const bar = el("div", "hot-viewbar");
        const body = el("div", "hot-data-body");
        host.append(bar, body);
        const skip = { name: 1, title: 1, image: 1, img: 1, photo: 1, done: 1, group: 1 };
        const propsLine = (n) => Object.entries(n.props || {}).filter(([k, v]) => !skip[k] && v !== "" && v != null).map(([k, v]) => k + ": " + v).join(" · ");
        const paintOutline = (nodes, parent) => {
          const ul = el("ul", "hot-outline");
          nodes.forEach((n) => {
            const li = el("li", n.done ? "is-done" : "");
            if (n.done != null) li.append(el("span", "hot-data-check" + (n.done ? " is-done" : ""), n.done ? "☑" : "☐"));
            li.append(el("span", "hot-outline-name", n.name));
            const extra = propsLine(n);
            if (extra) li.append(el("div", "hot-muted hot-outline-props", extra));
            if (n.children.length) paintOutline(n.children, li);
            ul.append(li);
          });
          parent.append(ul);
        };
        const paintTree = (nodes, parent, depth) => {
          const ul = el("ul", "hot-tree");
          nodes.forEach((n) => {
            const li = el("li", n.children.length ? "" : "is-leaf");
            if (n.children.length) {
              const det = document.createElement("details");
              if (depth < 1) det.open = true;
              const sum = document.createElement("summary");
              sum.textContent = n.name + " " + n.children.length;
              det.append(sum);
              paintTree(n.children, det, depth + 1);
              li.append(det);
            } else {
              li.append(el("span", "", n.name));
              const extra = propsLine(n);
              if (extra) li.append(el("div", "hot-muted hot-outline-props", extra));
            }
            ul.append(li);
          });
          parent.append(ul);
        };
        const paint = (view) => {
          [...bar.children].forEach((b) => b.classList.toggle("is-active", b.textContent === view));
          body.innerHTML = "";
          if (view === "cards") {
            const grid = el("div", "hot-card-grid");
            rows.forEach((r) => {
              const c = el("div", "hot-card hot-data-card");
              c.append(el("h3", "hot-card-title", r.name || r.title || ""));
              const fields = Object.entries(r).filter(([k, v]) => !skip[k] && v !== "" && v != null);
              fields.slice(0, 4).forEach(([k, v]) => {
                const row = el("div", "hot-data-kv-row");
                row.append(el("span", "hot-muted", k), el("span", "", String(v)));
                c.append(row);
              });
              if (fields.length > 4) {
                const more = document.createElement("details");
                more.className = "hot-data-more";
                more.append(el("summary", "", (fields.length - 4) + " more"));
                fields.slice(4).forEach(([k, v]) => {
                  const row = el("div", "hot-data-kv-row");
                  row.append(el("span", "hot-muted", k), el("span", "", String(v)));
                  more.append(row);
                });
                c.append(more);
              }
              grid.append(c);
            });
            body.append(grid);
          } else if (view === "outline") {
            paintOutline(tree, body);
          } else if (view === "tree") {
            const tbar = el("div", "hot-data-tree-bar");
            const open = btn("Open all");
            const close = btn("Close all");
            const box = el("div", "hot-data-tree");
            open.onclick = () => box.querySelectorAll("details").forEach((d) => { d.open = true; });
            close.onclick = () => box.querySelectorAll("details").forEach((d) => { d.open = false; });
            tbar.append(open, close);
            body.append(tbar);
            paintTree(tree, box, 0);
          } else if (view === "gallery") {
            const grid = el("div", "hot-gallery");
            const light = el("div", "hot-lightbox");
            light.hidden = true;
            light.onclick = () => { light.hidden = true; light.innerHTML = ""; };
            rows.forEach((r) => {
              const tile = el("button", "hot-gallery-tile");
              tile.type = "button";
              if (r.image) {
                const img = document.createElement("img");
                img.className = "hot-gallery-img";
                img.src = resolveUrl(r.image);
                tile.append(img);
              }
              tile.append(el("div", "hot-gallery-cap", r.name || r.title || ""));
              tile.onclick = () => {
                light.innerHTML = "";
                light.hidden = false;
                if (r.image) {
                  const img = document.createElement("img");
                  img.src = resolveUrl(r.image);
                  light.append(img);
                }
                light.append(el("p", "", r.name || r.title || ""));
              };
              grid.append(tile);
            });
            body.append(grid, light);
          } else if (view === "chart") {
            const by = parsed.options.by || Object.keys(rows[0] || {})[0];
            const counts = {};
            rows.forEach((r) => { const k = r[by] || "(none)"; counts[k] = (counts[k] || 0) + 1; });
            const max = Math.max(1, ...Object.values(counts));
            Object.entries(counts).forEach(([k, n]) => {
              const row = el("div", "hot-chart-row");
              row.append(el("span", "", k));
              const barEl = el("div", "hot-chart-bar");
              barEl.style.width = (n / max) * 100 + "%";
              row.append(barEl, el("span", "", String(n)));
              body.append(row);
            });
          } else {
            body.append(tableEl(rows));
          }
        };
        views.forEach((v, i) => {
          const b = btn(v, i === 0);
          b.onclick = () => paint(v);
          bar.append(b);
        });
        paint(parsed.options.view || views[0]);
        return;
      }
      host.append(tableEl(rows));
      return;
    }
    if (lang === "timeline") {
      host.classList.add("hot-timeline");
      const view = parsed.options.view || "vertical";
      const events = [];
      (parsed.body || src).split(/\r?\n/).forEach((line) => {
        const parts = line.split("|").map((s) => s.trim());
        if (/^-?\d/.test(parts[0] || "")) events.push({ start: parts[0], title: parts[1] || parts[0], note: parts.slice(2).join(" · ") });
      });
      const list = el("div", "hot-tl-list is-" + view);
      let alt = 0;
      events.forEach((e) => {
        const card = el("div", "hot-tl-card" + (view === "alternate" ? (alt % 2 ? " is-right" : " is-left") : ""));
        alt++;
        card.append(el("div", "hot-tl-date", e.start), el("h3", "", e.title), el("div", "", e.note));
        list.append(card);
      });
      host.append(list);
      return;
    }
    if (lang === "pannellum") {
      host.classList.add("hot-pano");
      const media = parsed.options.media || parsed.options.image || parsed.refs[0];
      const stage = el("div", "hot-pano-stage");
      stage.id = "hot-pano-" + Math.random().toString(36).slice(2, 10);
      stage.style.height = (parsed.options.height || 420) + "px";
      host.append(stage);
      if (!media) {
        host.append(el("p", "hot-err", "pannellum: need an equirect image ref"));
        return;
      }
      await loadPannellum();
      const spots = parsePanoHotspots(src).map((h, i) => {
        const yp = yawPitch(h);
        return { id: h.id || "hs-" + (i + 1), pitch: yp.pitch, yaw: yp.yaw, type: "info", text: h.title || h.text || "Hotspot" };
      });
      window.pannellum.viewer(stage, {
        type: "equirectangular",
        panorama: resolveUrl(media),
        autoLoad: true,
        yaw: +parsed.options.yaw || 0,
        pitch: +parsed.options.pitch || 0,
        hfov: +parsed.options.hfov || 100,
        autoRotate: String(parsed.options.autorotate) === "true" ? -2 : 0,
        compass: String(parsed.options.compass) !== "false",
        showControls: String(parsed.options.showControls) !== "false",
        hotSpots: spots,
      });
      return;
    }
    if (lang === "map" || lang === "hotmaps") {
      host.classList.add("hot-map");
      const canvas = el("div", "hot-map-canvas");
      canvas.style.height = (parsed.options.height || 380) + "px";
      host.append(canvas);
      const markers = [];
      (parsed.body || src).split(/\r?\n/).forEach((line) => {
        const m = line.trim().match(/^(-?\d+(?:\.\d+)?)\s*,\s*(-?\d+(?:\.\d+)?)(?:\s*\|\s*(.*))?$/);
        if (m) markers.push({ lat: +m[1], lng: +m[2], title: (m[3] || "").split("|")[0] });
      });
      if (parsed.refs[0]) {
        try {
          const data = await loadData(parsed.refs[0]);
          data.rows.forEach((r) => {
            const lat = +(r.lat || r.latitude);
            const lng = +(r.lng || r.lon || r.longitude);
            if (isFinite(lat) && isFinite(lng)) markers.push({ lat, lng, title: r.title || r.name || "" });
          });
        } catch (e) {}
      }
      await loadLeaflet();
      const map = L.map(canvas, { scrollWheelZoom: false });
      L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", { attribution: "&copy; OSM" }).addTo(map);
      const bounds = [];
      const tracks = [];
      markers.forEach((m) => {
        bounds.push([m.lat, m.lng]);
        L.circleMarker([m.lat, m.lng], { radius: 8 }).addTo(map).bindTooltip(m.title);
      });
      if (parsed.refs[0] && /\.gpx$/i.test(parsed.refs[0])) {
        try {
          const gpx = await fetchText(parsed.refs[0]);
          const pts = [...gpx.matchAll(/<trkpt\b([^>]*)/gi)].map((p) => {
            const lat = +((p[1].match(/lat="([^"]+)"/) || [])[1]);
            const lng = +((p[1].match(/lon="([^"]+)"/) || [])[1]);
            return [lat, lng];
          }).filter((p) => isFinite(p[0]) && isFinite(p[1]));
          if (pts.length) {
            tracks.push(pts);
            pts.forEach((p) => bounds.push(p));
            L.polyline(pts, { color: "#2563eb", weight: 5, opacity: 0.95, className: "hot-map-track" }).addTo(map);
          }
          [...gpx.matchAll(/<wpt\b([^>]*?)(?:\/>|>([\s\S]*?)<\/wpt>)/gi)].forEach((wm) => {
            const lat = +((wm[1].match(/lat="([^"]+)"/) || [])[1]);
            const lng = +((wm[1].match(/lon="([^"]+)"/) || [])[1]);
            const name = ((wm[2] || "").match(/<name>([^<]*)<\/name>/i) || [])[1] || "";
            if (isFinite(lat) && isFinite(lng)) {
              bounds.push([lat, lng]);
              L.circleMarker([lat, lng], { radius: 8 }).addTo(map).bindTooltip(name);
            }
          });
        } catch (e) {}
      }
      (parsed.body || src).split(/\r?\n/).forEach((line) => {
        if (/^track:/i.test(line.trim())) tracks.push([]);
        const m = line.trim().match(/^(-?\d+(?:\.\d+)?)\s*,\s*(-?\d+(?:\.\d+)?)/);
        if (m && tracks.length && tracks[tracks.length - 1] && !/^track:/i.test(line)) {
          /* inline points already in markers; rebuild track from body below */
        }
      });
      let cur = null;
      (parsed.body || src).split(/\r?\n/).forEach((line) => {
        const t = line.trim();
        if (/^track:/i.test(t)) { cur = []; tracks.push(cur); return; }
        if (/^end$/i.test(t)) { cur = null; return; }
        const m = t.match(/^(-?\d+(?:\.\d+)?)\s*,\s*(-?\d+(?:\.\d+)?)/);
        if (m && cur) { cur.push([+m[1], +m[2]]); bounds.push([+m[1], +m[2]]); }
      });
      tracks.forEach((pts) => {
        if (pts.length) L.polyline(pts, { color: "#f59e0b", weight: 5, opacity: 0.95, className: "hot-map-track" }).addTo(map);
      });
      if (bounds.length) map.fitBounds(bounds, { padding: [24, 24] });
      setTimeout(() => map.invalidateSize(), 80);
      setTimeout(() => map.invalidateSize(), 320);
      return;
    }
    if (lang === "playbook") {
      host.classList.add("hot-playbook");
      const scenes = [];
      let cur = null;
      (parsed.body || src).split(/\r?\n/).forEach((line) => {
        const sm = line.trim().match(/^#{1,3}\s+([\w-]+)\s*:\s*(.*)$/);
        if (sm) { cur = { id: sm[1], title: sm[2] || sm[1], body: "", choices: [] }; scenes.push(cur); return; }
        if (!cur) return;
        const cm = line.trim().match(/^[-*]\s+\[([^\]]+)\]\(#([\w-]+)\)\s*(\{.*\})?\s*$/);
        if (cm) { cur.choices.push({ label: cm[1], to: cm[2], rules: cm[3] || "" }); return; }
        cur.body += (cur.body ? "\n" : "") + line;
      });
      if (!scenes.length) { host.append(el("p", "hot-err", "playbook: add # id: Title scenes")); return; }
      const vars = {};
      String(parsed.options.init || "").split(",").forEach((p) => {
        const m = p.trim().match(/^([\w-]+)\s*=\s*(.+)$/);
        if (m) vars[m[1]] = /^-?\d+(\.\d+)?$/.test(m[2]) ? Number(m[2]) : m[2];
      });
      const testIf = (expr) => {
        if (!expr) return true;
        return expr.split(/\s*&\s*/).every((part) => {
          const t = part.trim();
          if (!t) return true;
          if (t[0] === "!") return !vars[t.slice(1)];
          const m = t.match(/^([\w-]+)\s*(>=|<=|==|>|<)\s*(.+)$/);
          if (m) {
            const a = Number(vars[m[1]]);
            const b = Number(m[3]);
            if (m[2] === ">=") return a >= b;
            if (m[2] === "<=") return a <= b;
            if (m[2] === ">") return a > b;
            if (m[2] === "<") return a < b;
            return String(vars[m[1]]) === m[3];
          }
          return !!vars[t];
        });
      };
      const applyRules = (srcRules) => {
        const inner = String(srcRules || "").replace(/^\{|\}$/g, "");
        inner.split(";").forEach((part) => {
          const m = part.match(/^\s*(if|set|unset|add)\s*:\s*(.*?)\s*$/i);
          if (!m) return;
          if (m[1].toLowerCase() === "set") m[2].split(",").forEach((x) => {
            const [k, ...v] = x.split("=");
            if (k.trim()) vars[k.trim()] = v.length ? v.join("=").trim() : true;
          });
          if (m[1].toLowerCase() === "add") m[2].split(",").forEach((x) => {
            const mm = x.trim().match(/^([\w-]+)\s*([+-]?\s*\d+(?:\.\d+)?)$/);
            if (mm) vars[mm[1]] = Number(vars[mm[1]] || 0) + Number(mm[2].replace(/\s+/g, ""));
          });
        });
      };
      const fill = (text) => String(text || "").replace(/\{\{([\w-]+)\}\}/g, (_, k) => (vars[k] == null ? "" : String(vars[k])));
      const bodyText = (raw) => {
        let out = "";
        let skip = false;
        String(raw || "").split(/\r?\n/).forEach((line) => {
          const t = line.trim();
          const iff = t.match(/^\{if:\s*(.+)\}$/i);
          if (iff) { skip = !testIf(iff[1]); return; }
          if (/^\{else\}$/i.test(t)) { skip = !skip; return; }
          if (/^\{\/if\}$/i.test(t)) { skip = false; return; }
          if (!skip) out += (out ? "\n" : "") + line;
        });
        return fill(out);
      };
      const startId = parsed.options.start || scenes[0].id;
      let id = scenes.some((s) => s.id === startId) ? startId : scenes[0].id;
      const hist = [];
      const title = el("h3", "hot-pb-title");
      const body = el("div", "hot-pb-body");
      const choices = el("div", "hot-pb-choices");
      const foot = el("div", "hot-pb-foot");
      const back = btn("Back");
      const restart = btn("Restart");
      const mapBtn = btn("Map");
      const mapBox = el("div", "hot-pb-map");
      mapBox.hidden = true;
      foot.append(back, restart, mapBtn);
      host.append(title, body, choices, foot, mapBox);
      const paint = () => {
        const s = scenes.find((x) => x.id === id) || scenes[0];
        title.textContent = s.title;
        body.innerHTML = bodyText(s.body).replace(/\n/g, "<br>");
        choices.innerHTML = "";
        s.choices.forEach((c) => {
          const iff = (c.rules.match(/if:\s*([^;}]+)/i) || [])[1] || "";
          if (!testIf(iff)) return;
          const b = btn(c.label);
          b.onclick = () => {
            hist.push({ id, vars: Object.assign({}, vars) });
            applyRules(c.rules);
            id = c.to;
            paint();
          };
          choices.append(b);
        });
        if (!s.choices.length) choices.append(el("p", "hot-pb-end", "The end."));
        back.disabled = !hist.length;
      };
      back.onclick = () => {
        const prev = hist.pop();
        if (!prev) return;
        id = prev.id;
        Object.keys(vars).forEach((k) => delete vars[k]);
        Object.assign(vars, prev.vars);
        paint();
      };
      restart.onclick = () => {
        hist.length = 0;
        id = startId;
        Object.keys(vars).forEach((k) => delete vars[k]);
        String(parsed.options.init || "").split(",").forEach((p) => {
          const m = p.trim().match(/^([\w-]+)\s*=\s*(.+)$/);
          if (m) vars[m[1]] = /^-?\d+(\.\d+)?$/.test(m[2]) ? Number(m[2]) : m[2];
        });
        paint();
      };
      mapBtn.onclick = () => {
        mapBox.hidden = !mapBox.hidden;
        mapBox.innerHTML = "";
        const ul = document.createElement("ul");
        scenes.forEach((s) => ul.append(el("li", s.id === id ? "is-here" : "", s.title)));
        mapBox.append(ul);
      };
      paint();
      return;
    }
    if (lang === "quiz") {
      let qs = [];
      if (parsed.refs[0]) qs = asRows((await loadData(parsed.refs[0])).tree.questions ? (await loadData(parsed.refs[0])).tree : (await loadData(parsed.refs[0])).tree);
      const questions = (parsed.refs[0] ? ((await loadData(parsed.refs[0])).tree.questions || (await loadData(parsed.refs[0])).rows) : []).map((q) => ({
        prompt: q.q || q.prompt,
        choices: (q.options || q.choices || []).map((c) => typeof c === "string" ? { text: c, correct: c === q.answer } : { text: c.t || c.text, correct: (c.t || c.text) === q.answer || c.k === q.answer }),
      }));
      let i = 0, score = 0;
      const paint = () => {
        host.innerHTML = "";
        host.classList.add("hot-quiz");
        if (i >= questions.length) { host.append(el("p", "", "Score: " + score + " / " + questions.length)); return; }
        const q = questions[i];
        host.append(el("h3", "", q.prompt));
        q.choices.forEach((c) => {
          const b = btn(c.text);
          b.onclick = () => { if (c.correct) score++; i++; paint(); };
          host.append(b);
        });
      };
      paint();
      return;
    }
    if (lang === "flipcards" || lang === "flashcards") {
      let cards = [];
      if (parsed.refs[0]) {
        const tree = (await loadData(parsed.refs[0])).tree;
        cards = (tree.cards || asRows(tree)).map((c) => ({ front: c.front || c.q, back: c.back || c.a }));
      }
      (parsed.body || src).split(/^\s*---\s*$/m).forEach((chunk) => {
        const parts = chunk.split(/^\s*--\s*$/m);
        if (parts.length >= 2) cards.push({ front: parts[0].replace(/^#+\s*/, "").trim(), back: parts.slice(1).join("\n").trim() });
      });
      if (lang === "flashcards") {
        let i = 0, back = false;
        const paint = () => {
          host.innerHTML = "";
          host.classList.add("hot-flashcards");
          host.append(el("div", "hot-flash-face", back ? cards[i].back : cards[i].front));
          const flip = btn("Flip");
          flip.onclick = () => { back = !back; paint(); };
          const next = btn("Next");
          next.onclick = () => { i = (i + 1) % cards.length; back = false; paint(); };
          host.append(flip, next);
        };
        paint();
        return;
      }
      host.classList.add("hot-flipcards");
      cards.forEach((c) => {
        const card = el("div", "hot-flip");
        const inner = el("div", "hot-flip-inner");
        inner.append(el("div", "hot-flip-face is-front", c.front), el("div", "hot-flip-face is-back", c.back));
        card.append(inner);
        card.onclick = () => card.classList.toggle("is-flipped");
        host.append(card);
      });
      return;
    }
    if (lang === "hotspots" || lang === "annotated" || lang === "callouts" || lang === "img-markup") {
      const media = parsed.options.media || parsed.options.image || parsed.refs[0]
        || ((src.match(/^(?:image|media):\s*(.+)$/m) || [])[1] || "").trim();
      const items = sections(parsed.body || src);
      const stage = el("div", "hot-anno-stage");
      const frame = el("div", "hot-frame");
      const img = document.createElement("img");
      img.className = "hot-img";
      img.src = resolveUrl(media);
      const layer = el("div", "hot-pin-layer");
      frame.append(img, layer);
      const rail = el("div", "hot-anno-rail");
      items.forEach((it, i) => {
        const at = (it.title.match(/at:\s*([\d.]+)\s*%?\s*,\s*([\d.]+)/i) || []);
        const title = it.title.replace(/\s*\{[^}]*\}\s*$/, "");
        if (at[1]) {
          const pin = btn(String(i + 1));
          pin.className = "hot-pin";
          pin.style.left = at[1] + "%";
          pin.style.top = at[2] + "%";
          layer.append(pin);
        }
        const card = el("div", "hot-card");
        card.append(el("h3", "hot-card-title", title), el("div", "hot-card-body", it.body));
        rail.append(card);
      });
      stage.append(frame, rail);
      host.append(stage);
    }
  }

  function tableEl(rows) {
    const table = el("table", "hot-grid");
    if (!rows.length) return table;
    const cols = Object.keys(rows[0]);
    const hr = document.createElement("tr");
    cols.forEach((c) => hr.append(el("th", "", c)));
    table.append(hr);
    rows.forEach((r) => {
      const tr = document.createElement("tr");
      cols.forEach((c) => tr.append(el("td", "", r[c] == null ? "" : String(r[c]))));
      table.append(tr);
    });
    return table;
  }

  function loadCss(href, key) {
    if (document.querySelector("link[data-hot-" + key + "]")) return;
    const css = document.createElement("link");
    css.rel = "stylesheet";
    css.href = href;
    css.setAttribute("data-hot-" + key, href);
    document.head.append(css);
  }

  function loadScript(src, key, ready) {
    return new Promise((resolve, reject) => {
      if (ready()) { resolve(); return; }
      const existing = document.querySelector("script[data-hot-" + key + "]");
      if (existing) {
        const t0 = Date.now();
        const tick = () => {
          if (ready()) resolve();
          else if (Date.now() - t0 > 8000) reject(new Error(key + " timeout"));
          else requestAnimationFrame(tick);
        };
        tick();
        return;
      }
      const s = document.createElement("script");
      s.src = src;
      s.async = true;
      s.setAttribute("data-hot-" + key, src);
      s.onload = () => resolve();
      s.onerror = () => reject(new Error("load " + src));
      document.head.append(s);
    });
  }

  function loadLeaflet() {
    if (window.L) return Promise.resolve();
    const localCss = pluginAsset("leaflet/leaflet.css");
    const localJs = pluginAsset("leaflet/leaflet.js");
    return loadCss(localCss, "leaflet"), loadScript(localJs, "leaflet", () => !!window.L).catch(() => {
      loadCss("https://unpkg.com/leaflet@1.9.4/dist/leaflet.css", "leaflet-cdn");
      return loadScript("https://unpkg.com/leaflet@1.9.4/dist/leaflet.js", "leaflet-cdn", () => !!window.L);
    });
  }

  function loadPannellum() {
    if (window.pannellum?.viewer) return Promise.resolve();
    return loadCss(pluginAsset("pannellum/pannellum.css"), "pano"),
      loadScript(pluginAsset("pannellum/pannellum.js"), "pano", () => !!window.pannellum?.viewer).catch(() => {
        loadCss("https://cdn.jsdelivr.net/npm/pannellum@2.5.6/build/pannellum.css", "pano-cdn");
        return loadScript("https://cdn.jsdelivr.net/npm/pannellum@2.5.6/build/pannellum.js", "pano-cdn", () => !!window.pannellum?.viewer);
      });
  }

  function parsePanoHotspots(src) {
    const items = [];
    const json = String(src || "").match(/hotspots:\s*(\[[\s\S]*?\])/);
    if (json) {
      try { return JSON.parse(json[1]); } catch (e) {}
    }
    let cur = null;
    String(src || "").split(/\r?\n/).forEach((line) => {
      if (/^\s*-\s+/.test(line) && /hotspots|id:|x:|yaw:|title:/.test(line + src)) {
        /* start below */
      }
      const dash = line.match(/^\s*-\s+(.*)$/);
      if (dash && cur === null && items.length === 0 && !/^\s*-\s+\[/.test(line)) {
        cur = {};
        items.push(cur);
        const rest = dash[1];
        const kv = rest.match(/^([\w-]+)\s*:\s*(.*)$/);
        if (kv) cur[kv[1]] = kv[2].replace(/^"|"$/g, "").trim();
        return;
      }
      if (dash && /^\s*-\s+/.test(line)) {
        cur = {};
        items.push(cur);
        const rest = dash[1];
        const kv = rest.match(/^([\w-]+)\s*:\s*(.*)$/);
        if (kv) cur[kv[1]] = kv[2].replace(/^"|"$/g, "").trim();
        return;
      }
      const m = line.match(/^\s+([\w-]+)\s*:\s*(.*)$/);
      if (m && cur) cur[m[1]] = m[2].replace(/^"|"$/g, "").trim();
    });
    return items.filter((h) => h && (h.id || h.title || h.x != null || h.yaw != null));
  }

  function yawPitch(h) {
    let yaw = Number(h.yaw);
    let pitch = Number(h.pitch);
    if (!isFinite(yaw) || !isFinite(pitch)) {
      const cx = Math.min(100, Math.max(0, Number(h.x) || 0));
      const cy = Math.min(100, Math.max(0, Number(h.y) || 0));
      yaw = (cx / 100) * 360 - 180;
      pitch = 90 - (cy / 100) * 180;
    }
    return { yaw, pitch };
  }

  async function run() {
    const codes = document.querySelectorAll("pre > code, code[data-language], code[class*='language-']");
    for (const code of codes) {
      const cls = [...code.classList].find((c) => c.startsWith("language-"));
      const lang = (code.dataset.language || (cls ? cls.slice(9) : "") || "").toLowerCase();
      if (!LANGS.includes(lang)) continue;
      const pre = code.closest("pre") || code;
      const wrap = pre.closest("figure") || pre;
      if (wrap.dataset.hotHydrated) continue;
      wrap.dataset.hotHydrated = "1";
      const host = el("div", "hot-block");
      wrap.replaceWith(host);
      try { await hydrate(lang, code.textContent || "", host); }
      catch (err) { host.append(el("p", "hot-err", lang + " failed: " + err.message)); }
    }
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", run);
  else run();
  document.addEventListener("nav", run);
})();
