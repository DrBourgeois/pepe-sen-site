/* ==========================================================================
   SITE.JS: the stage manager. It reads your content and builds every page.

   HOW A PAGE IS MADE (follow this path to understand the whole file)
     1. The browser opens e.g. entry.html. That file is almost empty: a <div id="app">,
        then content.js (your settings) and this file.
     2. START (bottom of this file) calls load(): for every name in SITE.order it fetches
        entries/<name>.md and turns it into an object with parseEntry():
          { title: "Delay as Resistance", section: "works", year: "2025", tags: [...], blocks: [...] }
     3. Then it runs the function named in <body data-page="…">: home(), section(),
        archive(), entry() or about(). Each one writes HTML into <div id="app">.

   CHAPTERS (search for the ---------- lines)
     tiny markdown ......... turns your *text* into HTML
     randomness ............ the same name always gives the same "random" numbers
     marks ................. pixel creatures / Bauhaus tiles (decoration, optional)
     pixel icons ........... arrows etc., drawn with # and .
     loading entries ....... reads the .md files (front matter + body)
     chrome ................ header (menu) and footer
     blocks ................ how image / video / quote / audio become HTML
     views ................. index rows, image grid, filters, hover preview
     dithered frames ....... pixel-processing of thumbnails (decoration, optional)
     pages ................. home, section, archive, entry, about
     start ................. where everything begins

   JAVASCRIPT SHORTHANDS YOU'LL SEE EVERYWHERE
     const f = (x) => x * 2;      a function. Same as: function f(x) { return x * 2; }
     `<h1>${title}</h1>`          a template string: HTML with ${gaps} filled in
     a ? b : c                    "if a then b else c", in one line
     a || b                       "a, or b if a is empty"      a ?? b   "a, or b if a is missing"
     list.map((e) => …)           do something to every item, get a new list back
     list.filter((e) => …)        keep only the items where the test is true
     $("selector")                find one element on the page (like CSS selectors)
     $$("selector")               find all of them
   ========================================================================== */
(() => {
  // two shortcuts: $(".row") finds the first .row, $$(".row") finds all of them
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  // esc() makes text safe to put inside HTML: a "<" in a title must not become a tag
  const esc = (s) =>
    String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
  let ENTRIES = [], visible = [], failed = [];
  const SECTIONS = SITE.sections || [];
  const secOf = (id) => SECTIONS.find((s) => s.id === id);
  //const inSe = (id) => visible.filter((e) => e.kind === id);
  const inSec = (id) => visible.filter((e) => (e.sections || [e.kind]).includes(id));
  const uniq = (a) => [...new Set(a)];
  const params = new URLSearchParams(location.search);
  const app = $("#app");

  /* ---------- tiny markdown ----------
     REGULAR EXPRESSIONS (the lines full of symbols) are search patterns, like
     "find with wildcards". They're written between slashes: /pattern/g
       \*        a real star (a bare * means "repeat", so it needs a backslash)
       .         any character            +   one or more of the thing before
       ?         after + means "as few as possible" (stop at the first closing **)
       ( … )     a group: remember this part. $1, $2 put it back in the replacement
       [^\]]     any character except ]      ^   the start of the text
       (?!\s)    "not followed by a space"   g   at the end: replace ALL matches, not just the first
     Try them live at https://regex101.com: paste a pattern, type text, watch it match. */
  // inline(): bold, italic and links inside one line of text
  const inline = (s) =>
    String(s ?? "")                                   // make sure it's text (or "" if missing)
      // **bold**  → find "**", then any text (group 1), then "**"  → <strong>group 1</strong>
      .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
      // *italic*  → a * that isn't part of ** (group 1 = the character before it), not followed by a space,
      //             then text (group 2), then *  → put group 1 back, then <em>group 2</em>
      .replace(/(^|[^*])\*(?!\s)(.+?)\*/g, "$1<em>$2</em>")
      // [text](url) → group 1 = the text inside [ ], group 2 = the url inside ( ).
      //   Here the replacement is a function: (m, t, u) receives the whole match, the text, the url.
      //   /^https?:/.test(u) asks "does the url start with http: or https:?". If yes, open in a new tab.
      .replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (m, t, u) =>
        `<a href="${u}"${/^https?:/.test(u) ? ' target="_blank" rel="noopener"' : ""}>${t}</a>`);

  // md(): whole paragraphs. Split the text at blank lines, then look at how each piece starts:
  //   "## " → heading, "> " → quote, "- " → list, anything else → a normal paragraph
  const md = (src) =>
    String(src ?? "").trim().split(/\n\s*\n/).map((b) => {
      b = b.trim();
      if (b.startsWith("### ")) return `<h3>${inline(b.slice(4))}</h3>`;
      if (b.startsWith("## ")) return `<h2>${inline(b.slice(3))}</h2>`;
      if (/^>\s?/.test(b)) return `<blockquote>${inline(b.replace(/^>\s?/gm, "")).replace(/\n/g, "<br>")}</blockquote>`;
      if (/^- /.test(b)) return `<ul>${b.split("\n").map((l) => `<li>${inline(l.replace(/^- /, ""))}</li>`).join("")}</ul>`;
      return `<p>${inline(b).replace(/\n/g, " ")}</p>`;
    }).join("");

  /* ---------- randomness from a name ----------
     Like randomSeed() in Processing: rng("delay-as-resistance") returns a function that gives
     "random" numbers between 0 and 1, but always the SAME sequence for the same name.
     That's why each work keeps its creature/colour forever. The maths (hashing + mulberry32)
     is a standard recipe. You don't need to understand it to use it. */
  function rng(seed) {
    let h = 2166136261 >>> 0;
    for (const c of String(seed)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); }
    let a = h >>> 0;
    return () => {
      a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  const PALETTE = SITE.creatureColors || ["#3a2bd0", "#0e9f87", "#de0672", "#e2231a", "#2a8a12", "#ff7a00"];
  const colorOf = (seed, override) => override || PALETTE[Math.floor(rng("color:" + seed)() * PALETTE.length)];

  /* ---------- marks, option 1: pixel creatures (default) ----------
     The recipe: a 7×7 grid. Only the LEFT half is decided by chance, then mirrored to the
     right (symmetry is why we read them as faces/bodies). Cells near the centre are more
     likely to be filled, which makes a body rather than noise. Then: punch a hole for an eye,
     colour 2 pixels, and make a second frame where the bottom rows (legs) are re-rolled.
     CSS (style.css, "pixel layer") flips between frame 1 and 2 like a flipbook.
     A mirrored sprite generated from the entry id. Two frames, so it "walks"
     like a GIF when you hover its row. */
  function sprite(seed, o = {}) {
    const r = rng("px:" + seed), W = o.w || 7, H = o.h || W, half = Math.ceil(W / 2);
    const color = colorOf(seed, o.color);
    const g = [];
    for (let y = 0; y < H; y++) {
      g[y] = [];
      for (let x = 0; x < half; x++) {
        const cx = half > 1 ? x / (half - 1) : 1;                 // 0 at edge, 1 at centre
        const cy = 1 - Math.abs(y - (H - 1) / 2) / ((H - 1) / 2);   // 1 in the middle rows
        g[y][x] = r() < 0.18 + 0.42 * cx + 0.3 * cy ? 1 : 0;
      }
    }
    // eyes: a hole with body around it
    const ey = 1 + Math.floor(r() * Math.max(1, Math.floor(H / 3)));
    const ex = Math.max(0, half - 2);
    [[ey - 1, ex], [ey + 1, ex], [ey, ex - 1], [ey, ex + 1]].forEach(([y, x]) => { if (g[y] && x >= 0 && x < half) g[y][x] = 1; });
    g[ey][ex] = 0;
    // accent pixels (mirrored), kept in both frames
    const acc = new Set();
    const filled = [];
    g.forEach((row, y) => row.forEach((v, x) => v && filled.push(y + "," + x)));
    for (let k = 0; k < 2 && filled.length; k++) acc.add(filled[Math.floor(r() * filled.length)]);
    // second frame: the legs move
    const g2 = g.map((row) => row.slice());
    for (let y = H - 2; y < H; y++) for (let x = 0; x < half; x++) g2[y][x] = r() < 0.5 ? 1 : 0;
    if (JSON.stringify(g2) === JSON.stringify(g)) g2[H - 1][0] ^= 1;
    const draw = (grid, cls) => {
      let s = `<g class="${cls}">`;
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
        const sx = x < half ? x : W - 1 - x;
        if (grid[y][sx]) s += `<rect x="${x}" y="${y}" width="1" height="1"${acc.has(y + "," + sx) ? ` fill="${color}"` : ""}/>`;
      }
      return s + "</g>";
    };
    return `<svg class="sprite${o.live ? " live" : ""}" viewBox="-.5 -.5 ${W + 1} ${H + 1}" shape-rendering="crispEdges"
      xmlns="http://www.w3.org/2000/svg" aria-hidden="true" fill="${o.ink || "currentColor"}">${draw(g, "f1")}${o.still ? "" : draw(g2, "f2")}</svg>`;
  }

  /* ---------- marks, option 2: the Bauhaus tiles (set marks: "tiles" in content.js) ---------- */
  const SHAPES = ["", "M0 0H1V1H0Z", "M0 0H1A1 1 0 0 1 0 1Z", "M0 0H1A.5 .5 0 0 1 0 0Z",
    "M0 .5A.5 .5 0 1 0 1 .5A.5 .5 0 1 0 0 .5Z", "M0 0H1L0 1Z", "M0 0H1V.5H0Z"];
  const WEIGHTS = [3, 1, 3, 2, 1, 2, 1];
  function sigil(seed, n = 3, colors) {
    const r = rng(seed);
    const total = WEIGHTS.reduce((a, b) => a + b, 0);
    const pick = () => { let x = r() * total; for (let i = 0; i < WEIGHTS.length; i++) if ((x -= WEIGHTS[i]) < 0) return i; return 0; };
    const cells = [];
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) cells.push({ x, y, s: pick(), rot: Math.floor(r() * 4) * 90 });
    let filled = cells.filter((c) => c.s);
    if (!filled.length) { cells[0].s = 2; filled = [cells[0]]; }
    const accent = filled[Math.floor(r() * filled.length)];
    const fill = (c) => colors ? ` fill="${c === accent ? colors[1] : colors[0]}"` : c === accent ? ' class="ac"' : "";
    const paths = filled.map((c) =>
      `<path d="${SHAPES[c.s]}" transform="translate(${c.x} ${c.y}) rotate(${c.rot} .5 .5)"${fill(c)}/>`).join("");
    return `<svg class="sigil" viewBox="0 0 ${n} ${n}" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${paths}</svg>`;
  }

  const mark = (seed, o = {}) => (SITE.marks === "tiles" ? sigil(seed, o.n || (o.w > 7 ? 4 : 3)) : sprite(seed, o));

  // favicon
  const fav = document.createElement("link");
  fav.rel = "icon";
  fav.href = "data:image/svg+xml," + encodeURIComponent(SITE.marks === "tiles"
    ? sigil(SITE.name, 3, ["#121212", "#e2231a"])
    : sprite(SITE.name, { ink: "#121212", still: true }));
  document.head.append(fav);

  /* ---------- pixel icons (drawn by hand on a 7×7 grid) ----------
     # = a filled pixel, . = empty. Edit the rows to redraw an icon, or add a new one:
       heart: [".#...#.", "###.###", ... ]   then use it anywhere with icon("heart") */
  const PX = {
    next: ["...#...", "....#..", ".....#.", "#######", ".....#.", "....#..", "...#..."],
    prev: ["...#...", "..#....", ".#.....", "#######", ".#.....", "..#....", "...#..."],
    ext: ["..#####", ".....##", "....#.#", "...#..#", "..#....", ".#.....", "#......"],
    close: ["#.....#", ".#...#.", "..#.#..", "...#...", "..#.#..", ".#...#.", "#.....#"],
    contrast: ["..###..", ".#.###.", "#..####", "#..####", "#..####", ".#.###.", "..###.."],
  };
  const icon = (name) => {
    const rows = PX[name] || [];
    let s = "";
    rows.forEach((row, y) => [...row].forEach((c, x) => { if (c === "#") s += `<rect x="${x}" y="${y}" width="1" height="1"/>`; }));
    return `<svg class="px" viewBox="0 0 7 7" shape-rendering="crispEdges" fill="currentColor" aria-hidden="true">${s}</svg>`;
  };

  /* ---------- loading entries from entries/*.md ----------
     THE BRIDGE between your .md files and the site:
       • the part between the two --- lines is the "front matter"
       • every line "key: value" becomes a property:  title: Delay…  →  e.title = "Delay…"
       • section: works  →  e.kind = "works", which is matched to SITE.sections[].id in content.js
       • everything below the second --- is the body, cut into blocks by parseBody() */
  // Front matter:  key: value   ·   lists:  key:  then lines  "- label: value"
  function parseEntry(id, text) {
    text = text.replace(/\r\n?/g, "\n");
    const m = text.match(/^﻿?---\s*\n([\s\S]*?)\n---[ \t]*\n?([\s\S]*)$/);
    const front = m ? m[1] : "", body = m ? m[2] : text;
    const e = { id };
    let listKey = null;
    front.split("\n").forEach((line) => {
      if (!line.trim() || line.trim().startsWith("#")) return;
      const li = line.match(/^\s*-\s+(.*)$/);
      if (li && listKey) {
        const s = li[1], k = s.indexOf(": ");
        (e[listKey] ||= []).push(k > -1 ? [s.slice(0, k).trim(), s.slice(k + 2).trim()] : [s.trim(), ""]);
        return;
      }
      const k = line.indexOf(":");
      if (k < 0) return;
      const key = line.slice(0, k).trim().toLowerCase(), val = line.slice(k + 1).trim();
      if (!val) { listKey = key; return; }
      listKey = null;
      e[key] = val;
    });
    const yes = (v) => /^(yes|true|1)$/i.test(String(v || ""));
    e.sections = String(e.section || e.kind || "").split(",").map((x) => x.trim()).filter(Boolean);
    e.kind = e.sections[0]; // the first section is its "home": menu highlight, back link, archive label
    e.tags = e.tags ? String(e.tags).split(",").map((t) => t.trim()).filter(Boolean) : [];
    e.draft = yes(e.draft);
    e.hidden = yes(e.hidden);
    if (/^(none|no|false)$/i.test(e.cover || "")) e.cover = false;
    e.links = Array.isArray(e.links) ? e.links.map(([label, url]) => ({ label, url })) : undefined;
    e.meta = Array.isArray(e.meta) ? e.meta : [];
    e.blocks = parseBody(body);
    return e;
  }

  const IMG = /!\[([^\]]*)\]\(([^)\s]+)\)/g;
  const videoOf = (url, caption) => {
    let m;
    if ((m = url.match(/(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([\w-]{6,})/))) return { type: "video", youtube: m[1], caption };
    if ((m = url.match(/vimeo\.com\/(?:video\/)?(\d+)/))) return { type: "video", vimeo: m[1], caption };
    if (/\.(mp4|webm|mov|m4v)(\?.*)?$/i.test(url)) return { type: "video", src: url, caption };
    if (/\.(mp3|wav|ogg|m4a|flac)(\?.*)?$/i.test(url)) return { type: "audio", src: url, caption };
    return null;
  };
  // {small} {medium} {wide} · {left} {center} {right} · {ratio=4:3} · {fit} · {width=40%}
  const parseOpts = (str) => {
    const o = {};
    String(str || "").split(/[\s,]+/).filter(Boolean).forEach((tok) => {
      const [k, v] = tok.split("=");
      if (["small", "medium", "wide"].includes(k)) o.size = k;
      else if (["left", "center", "right"].includes(k)) o.align = k;
      else if (k === "fit") o.fit = true;
      else if (k === "masonry") o.masonry = true;
      else if (k === "ratio" && v) o.ratio = v.replace(":", "/");
      else if (k === "width" && v) o.width = v;
    });
    return o;
  };

  function parseBody(body) {
    const blocks = [], buf = [];
    const flush = () => { if (buf.length) blocks.push({ type: "text", text: buf.splice(0).join("\n\n") }); };
    body.trim().split(/\n\s*\n/).forEach((para) => {
      const t = para.trim();
      if (!t) return;
      // size options in {curly brackets} at the end of a media line
      const om = t.match(/\s*\{([^{}]*)\}\s*$/);
      const core = om ? t.slice(0, om.index).trim() : t;
      const opts = om ? parseOpts(om[1]) : {};
      // a paragraph of only images → one image, or a row of images
      const imgs = [...core.matchAll(IMG)];
      if (imgs.length && !core.replace(IMG, "").trim()) {
        flush();
        const items = imgs.map((x) => ({ src: x[2], caption: x[1] }));
        blocks.push(items.length === 1 ? { type: "image", ...items[0], opts } : { type: "images", cols: Math.min(items.length, 3), items, opts });
        return;
      }
      // a paragraph that is only a video/audio link, optionally followed by "caption"
      const v = core.match(/^(\S+)(?:\s+"([^"]*)")?$/);
      const vid = v && videoOf(v[1], v[2]);
      if (vid) { flush(); blocks.push({ ...vid, opts }); return; }
      // a quote whose last line is "> — Name" → large pull quote
      if (/^>/.test(t)) {
        const lines = t.split("\n").map((l) => l.replace(/^>\s?/, ""));
        const cite = lines[lines.length - 1].match(/^\s*(?:—|–|--)\s*(.+)$/);
        if (cite) { flush(); blocks.push({ type: "quote", text: lines.slice(0, -1).join(" "), by: cite[1] }); return; }
      }
      // raw HTML
      if (/^<[a-z]/i.test(t)) { flush(); blocks.push({ type: "html", html: t }); return; }
      buf.push(t);
    });
    flush();
    return blocks;
  }

  async function fetchText(path) {
    const r = await fetch(path, { cache: "no-cache" });
    if (!r.ok) throw new Error(r.status + " " + r.statusText);
    return r.text();
  }

  async function load() {
    if (Array.isArray(SITE.order)) {
      const res = await Promise.all(SITE.order.map(async (id) => {
        try { return parseEntry(id, await fetchText(`entries/${id}.md`)); }
        catch (err) { return { id, error: String(err.message || err) }; }
      }));
      failed = res.filter((e) => e.error);
      ENTRIES = res.filter((e) => !e.error);
    } else if (typeof window.ENTRIES !== "undefined") {
      ENTRIES = window.ENTRIES; // old single-file format still works
    }
    visible = ENTRIES.filter((e) => !e.hidden && (!e.draft || SITE.showDrafts));
  }

  /* ---------- chrome ----------
     header() and footer() return HTML as text. The menu is built from SITE.sections:
     each section's title becomes a link, plus "Archive" and "About" at the end. */
  const page = document.body.dataset.page;
  let current = "";
  const secHref = (s) => `section.html?s=${encodeURIComponent(s.id)}`;
  const tagHref = (t) => `archive.html?tag=${encodeURIComponent(t)}`;
  const num = (i) => String(i + 1).padStart(2, "0");

  const header = () => {
    const items = [
      ...SECTIONS.map((s) => ({ label: s.title, href: secHref(s), key: "s:" + s.id })),
      { label: "Archive", href: "archive.html", key: "archive" },
      { label: "About", href: "about.html", key: "about" },
    ];
    return `
    <header class="top">
      <a class="name" href="index.html">${esc(SITE.name)}</a>
      <span class="tag mono">${esc(SITE.tagline)}</span>
      <nav class="mono">${items.map((n) =>
        `<a href="${n.href}"${n.key === current ? ' aria-current="page"' : ""}>${esc(n.label)}</a>`).join("")}
        <button class="theme" type="button" aria-label="Dark mode" title="dark / light">${icon("contrast")}</button>
      </nav>
    </header>`;
  };
  const footer = () => `
    <footer class="foot mono">
      <div>${SITE.email ? `<a href="mailto:${esc(SITE.email)}">${esc(SITE.email)}</a>` : ""}</div>
      <div>${esc(SITE.location || "")}</div>
      <div>${(SITE.links || []).map((l) => `<a href="${l.url}" target="_blank" rel="noopener">${esc(l.label)}</a>`).join("<br>")}</div>
      <div>© ${new Date().getFullYear()} ${esc(SITE.name)}</div>
    </footer>`;
  // shown only while drafts are on: which files couldn't be read
  const notice = () => !SITE.showDrafts || !failed.length ? "" :
    `<div class="notice mono">couldn't load: ${failed.map((f) => `entries/${esc(f.id)}.md (${esc(f.error)})`).join(" · ")}</div>`;
  const missing = () => {
    app.innerHTML = header() + `<main class="missing">${notice()}<p>Nothing here.</p><a class="mono" href="index.html">${icon("prev")} home</a></main>` + footer();
    after();
  };

  /* ---------- blocks ----------
     Each block type has a small function that returns its HTML. To change how quotes or
     videos look in the markup, edit them here. For looks only (size, colour), use style.css. */
  // turns {options} into classes the stylesheet understands
  let curMedia = ""; // the entry's default size (front matter "media: medium")
  const mAttr = (b, cls) => {
    const o = b.opts || {}, c = [cls], st = [];
    const size = o.size || curMedia;
    if (size) c.push("size-" + size);
    if (o.align) c.push("align-" + o.align);
    if (o.ratio) { c.push("has-ratio"); st.push(`--ratio:${o.ratio}`); }
    if (o.fit) c.push("fit");
    if (o.masonry) c.push("masonry");
    if (o.width) st.push(`width:${o.width}`);
    return `class="${c.join(" ")}"${st.length ? ` style="${st.join(";")}"` : ""}`;
  };
  const figImg = (it, attr = 'class="fig"') => {
    it = typeof it === "string" ? { src: it } : it;
    return `<figure ${attr}><img src="${esc(it.src)}" alt="${esc(it.alt || it.caption || "")}" loading="lazy" data-lb>${
      it.caption ? `<figcaption class="mono">${inline(it.caption)}</figcaption>` : ""}</figure>`;
  };
  const BLOCKS = {
    text: (b) => `<div class="prose">${md(b.text)}</div>`,
    heading: (b) => `<h2 class="h">${esc(b.text)}</h2>`,
    image: (b) => figImg(b, mAttr(b, "fig")),
    images: (b) => `<div ${mAttr(b, "grid g" + (b.cols || 2))}>${(b.items || []).map((it) => figImg(it)).join("")}</div>`,
    video: (b) => {
      const cap = b.caption ? `<figcaption class="mono">${inline(b.caption)}</figcaption>` : "";
      if (b.src) return `<figure ${mAttr(b, "fig")}><video src="${esc(b.src)}" controls playsinline preload="metadata"></video>${cap}</figure>`;
      const src = b.youtube ? `https://www.youtube-nocookie.com/embed/${b.youtube}`
        : b.vimeo ? `https://player.vimeo.com/video/${b.vimeo}` : b.embed;
      return `<figure ${mAttr(b, "fig")}><div class="frame"><iframe src="${esc(src)}" title="${esc(b.caption || "video")}" loading="lazy"
        allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe></div>${cap}</figure>`;
    },
    audio: (b) => `<figure ${mAttr(b, "fig audio")}><audio src="${esc(b.src)}" controls preload="metadata"></audio>${
      b.caption ? `<figcaption class="mono">${inline(b.caption)}</figcaption>` : ""}</figure>`,
    quote: (b) => `<blockquote class="pull"><p>${inline(b.text)}</p>${b.by ? `<cite class="mono">— ${esc(b.by)}</cite>` : ""}</blockquote>`,
    links: (b) => `<ul class="linklist mono">${(b.items || []).map((l) =>
      `<li><a href="${l.url}" target="_blank" rel="noopener">${esc(l.label)} ${icon("ext")}</a></li>`).join("")}</ul>`,
    html: (b) => b.html,
  };
  const renderBlocks = (list) => (list || []).map((b) => {
    if (!BLOCKS[b.type]) { console.warn("Unknown block type:", b.type, b); return ""; }
    return BLOCKS[b.type](b);
  }).join("");

  const href = (e) => e.url || `entry.html?id=${encodeURIComponent(e.id)}`;
  const ext = (e) => (e.url ? ' target="_blank" rel="noopener"' : "");
  const titleOf = (e) => esc(e.title) + (e.url ? " " + icon("ext") : "") + (e.draft ? ' <span class="draft mono">draft</span>' : "");
  const data = (e) => `data-kind="${esc(e.kind)}" data-tags="${esc((e.tags || []).join("|"))}"`;

  // Preview image: the entry's cover, or else the first image on its page. "cover: none" switches it off.
  const coverOf = (e) => {
    if (e.cover === false) return "";
    if (e.cover) return e.cover;
    for (const b of e.blocks || []) {
      if (b.type === "image" && b.src) return b.src;
      if (b.type === "images" && b.items && b.items.length) {
        const first = b.items[0];
        return typeof first === "string" ? first : first.src;
      }
    }
    return "";
  };

  /* ---------- views ----------
     listView = the index rows, gridView = the image cards. filterBar + bindFilters make the
     tag buttons work: clicking sets li.hidden = true on rows that don't have that tag. */
  const listView = (items, opt = {}) => `<ol class="rows">${items.map((e) => `
      <li ${data(e)}>
        <a class="row" href="${href(e)}"${ext(e)}${coverOf(e) ? ` data-cover="${esc(coverOf(e))}"` : ""}>
          <span class="r-year mono">${esc(opt.archive ? secOf(e.kind)?.title || "" : e.year || "")}</span>
          <span class="r-sig">${mark(e.id, { color: e.color })}</span>
          <span class="r-title">${titleOf(e)}</span>
          <span class="r-medium">${esc(e.medium || e.subtitle || "")}</span>
          <span class="r-tags mono">${esc((e.tags || []).join(", "))}</span>
        </a>
      </li>`).join("")}</ol>`;

  const gridView = (items) => `<ul class="cards">${items.map((e) => {
    const c = coverOf(e);
    return `
      <li ${data(e)}>
        <a class="card" href="${href(e)}"${ext(e)}>
          <div class="thumb"${c && SITE.dither !== false ? ` data-dither="${colorOf(e.id, e.color)}"` : ""}>
            ${c ? `<img src="${esc(c)}" alt="" loading="lazy">` : mark(e.id, { color: e.color })}
          </div>
          <div class="card-cap"><span class="c-title">${titleOf(e)}</span><span class="mono">${esc(e.year || "")}</span></div>
        </a>
      </li>`;
  }).join("")}</ul>`;

  const view = (s, items, opt) => (s && s.layout === "grid" ? gridView(items) : listView(items, opt));

  const filterBar = (group, label, values) => values.length < 2 ? "" : `
    <div class="filters mono" data-group="${group}">
      <span class="f-label">${esc(label)}</span>
      <button data-val="">all</button>${values.map(([v, l]) => `<button data-val="${esc(v)}">${esc(l)}</button>`).join("")}
    </div>`;

  function bindFilters(root) {
    const state = {};
    $$(".filters", root).forEach((f) => { const v = params.get(f.dataset.group); if (v) state[f.dataset.group] = v; });
    const apply = () => {
      let n = 0;
      $$("li[data-kind]", root).forEach((li) => {
        const ok = Object.entries(state).every(([g, v]) => !v ||
          (g === "kind" ? li.dataset.kind === v : li.dataset.tags.split("|").includes(v)));
        li.hidden = !ok;
        if (ok) n++;
      });
      $$(".year-group", root).forEach((g) => (g.hidden = !$$("li[data-kind]:not([hidden])", g).length));
      $$(".filters", root).forEach((f) => $$("button", f).forEach((b) =>
        b.setAttribute("aria-pressed", b.dataset.val === (state[f.dataset.group] || ""))));
      const c = $(".count", root);
      if (c) c.textContent = n;
      const p = new URLSearchParams(location.search);
      Object.entries(state).forEach(([g, v]) => (v ? p.set(g, v) : p.delete(g)));
      history.replaceState(null, "", location.pathname + (p.toString() ? "?" + p : ""));
    };
    $$(".filters", root).forEach((f) => $$("button", f).forEach((b) =>
      b.addEventListener("click", () => { state[f.dataset.group] = b.dataset.val; apply(); })));
    apply();
  }

  function peekInit() {
    const peek = document.createElement("img");
    peek.className = "peek"; peek.alt = "";
    document.body.append(peek);
    $$(".row[data-cover]").forEach((row) => {
      row.addEventListener("mouseenter", () => { peek.src = row.dataset.cover; peek.classList.add("on"); });
      row.addEventListener("mouseleave", () => peek.classList.remove("on"));
      row.addEventListener("mousemove", (ev) => {
        const w = peek.offsetWidth || 300;
        const x = ev.clientX + 24 + w > innerWidth ? ev.clientX - w - 24 : ev.clientX + 24;
        peek.style.transform = `translate(${x}px, ${ev.clientY - 40}px)`;
      });
    });
    peek.addEventListener("error", () => peek.classList.remove("on"));
  }

  /* ---------- dithered image frames ----------
     The recipe, in plain words:
       1. draw the photo very small (56 pixels wide) on a hidden canvas
       2. for every pixel, measure brightness from 0 (black) to 1 (white)
       3. we only have 3 colours: dark, the work's colour, light
       4. a brightness between two of them is decided by a tiny 4×4 pattern of thresholds
          (the BAYER numbers), repeated over the image. It makes cross-hatch textures like
          newspaper halftone or a Game Boy screen. This is called "ordered dithering".
       5. CSS scales the tiny canvas up with image-rendering: pixelated, so pixels stay sharp
       6. on hover, CSS fades the real photo in on top
     Grid thumbnails are redrawn as low-res, 3-colour ordered dither
     (ink · the entry's creature colour · paper). Hover reveals the photo. */
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
    // the image's own main colour: an average where colourful pixels count more than greys
    const imageColour = (p) => {
      let r = 0, g = 0, b = 0, total = 0, ar = 0, ag = 0, ab = 0, n = 0;
      for (let i = 0; i < p.length; i += 4) {
        const R = p[i], G = p[i + 1], B = p[i + 2];
        const sat = (Math.max(R, G, B) - Math.min(R, G, B)) / 255; // 0 = grey, 1 = vivid
        const w = sat * sat;
        r += R * w; g += G * w; b += B * w; total += w;
        ar += R; ag += G; ab += B; n++;
      }
      if (total < 1) return [ar / n, ag / n, ab / n].map(Math.round); // a grey image: plain average
      return [r / total, g / total, b / total].map(Math.round);
    };
  const toRgb = (c) => {
    c = c.trim();
    if (c[0] === "#") { if (c.length === 4) c = "#" + [...c.slice(1)].map((x) => x + x).join(""); return [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16)); }
    const m = c.match(/\d+/g); return m ? m.slice(0, 3).map(Number) : [0, 0, 0];
  };
  const cssVar = (v) => getComputedStyle(document.documentElement).getPropertyValue(v);
  function dither(t, img) {
    try {
      const W = SITE.ditherSize || 56, H = Math.round(W * 5 / 4);
      let c = $("canvas", t);
      if (!c) { c = document.createElement("canvas"); t.prepend(c); }
      c.width = W; c.height = H;
      const x = c.getContext("2d", { willReadFrequently: true });
      const ir = img.naturalWidth / img.naturalHeight, cr = W / H;
      let sw, sh, sx, sy;
      if (ir > cr) { sh = img.naturalHeight; sw = sh * cr; sx = (img.naturalWidth - sw) / 2; sy = 0; }
      else { sw = img.naturalWidth; sh = sw / cr; sx = 0; sy = (img.naturalHeight - sh) / 2; }
      x.drawImage(img, sx, sy, sw, sh, 0, 0, W, H);
      const d = x.getImageData(0, 0, W, H), p = d.data;
      const a = toRgb(cssVar("--ink")), b = toRgb(cssVar("--tile")), mid = SITE.ditherColour === "image" ? imageColour(p) : toRgb(t.dataset.dither);
      const lum = (q) => 0.299 * q[0] + 0.587 * q[1] + 0.114 * q[2];
      const levels = lum(a) < lum(b) ? [a, mid, b] : [b, mid, a];
      for (let i = 0; i < W * H; i++) {
        let L = (0.299 * p[i * 4] + 0.587 * p[i * 4 + 1] + 0.114 * p[i * 4 + 2]) / 255;
        L = Math.min(1, Math.max(0, (L - 0.5) * (SITE.ditherContrast || 1.25) + 0.5));
        const th = (BAYER[((i / W) | 0) % 4 * 4 + (i % W) % 4] + 0.5) / 16;
        const v = L * 2, lo = Math.min(1, Math.floor(v));
        const col = levels[Math.min(2, v - lo > th ? lo + 1 : lo)];
        p[i * 4] = col[0]; p[i * 4 + 1] = col[1]; p[i * 4 + 2] = col[2]; p[i * 4 + 3] = 255;
      }
      x.putImageData(d, 0, 0);
      t.classList.add("dithered");
    } catch (err) { t.classList.remove("dithered"); } // e.g. opened without a server: plain photo instead
  }
  function ditherAll() {
    $$(".thumb[data-dither]").forEach((t) => {
      const img = $("img", t);
      if (!img) return;
      const go = () => dither(t, img);
      img.complete && img.naturalWidth ? go() : img.addEventListener("load", go, { once: true });
    });
  }

  /* ---------- dark mode switch ---------- */
  function bindTheme() {
    const b = $(".theme");
    if (!b) return;
    const root = document.documentElement;
    b.setAttribute("aria-pressed", root.dataset.theme === "dark");
    b.addEventListener("click", () => {
      const dark = root.dataset.theme !== "dark";
      if (dark) root.dataset.theme = "dark"; else delete root.dataset.theme;
      try { localStorage.setItem("theme", dark ? "dark" : "light"); } catch (e) {}
      b.setAttribute("aria-pressed", dark);
      ditherAll();
    });
  }

  function evenRows() {
    $$(".grid:not(.has-ratio) .fig img").forEach((img) => {
      const set = () => { if (img.naturalWidth) img.closest(".fig").style.flexGrow = (img.naturalWidth / img.naturalHeight).toFixed(3); };
      img.complete ? set() : img.addEventListener("load", set, { once: true });
    });
  }
  const after = () => { bindTheme(); ditherAll(); evenRows(); };

  /* ---------- the homepage sketch (sketches/hero.js, written in p5.js) ----------
     Helpers you can use inside the sketch: ink(), paper(), accent(), heroBox(), drafts() */
  window.ink = () => cssVar("--ink").trim();
  window.paper = () => cssVar("--paper").trim();
  window.accent = () => cssVar("--accent").trim();
  window.heroBox = () => { const el = $("#hero-sketch"); return { w: el.clientWidth, h: el.clientHeight }; };
  window.drafts = () => !!SITE.showDrafts;
  const addScript = (src) => new Promise((ok, fail) => {
    const s = document.createElement("script");
    s.src = src; s.onload = ok; s.onerror = () => fail(new Error("couldn't load " + src));
    document.body.append(s);
  });
  async function startSketch() {
    try {
      await addScript((SITE.heroFile || "sketches/hero.js") + "?v=" + Date.now()); // your setup() and draw()
      await addScript(SITE.p5 || "https://cdnjs.cloudflare.com/ajax/libs/p5.js/1.9.4/p5.min.js");
    } catch (err) {
      console.warn(err);
      $("#hero-sketch").outerHTML = mark(SITE.name, { w: 9, live: true }); // fall back to the creature
    }
  }

  /* ---------- pages ----------
     Each page function: (1) gather the entries it needs, (2) write header + content + footer
     into #app with app.innerHTML = …, (3) switch on the interactive bits (filters, preview…). */
  function home() {
    current = "home";
    const lim = SITE.homeLimit || 6;
    const sections = SECTIONS.map((s, i) => {
      const items = inSec(s.id);
      if (!items.length) return "";
      return `<section class="index" id="${esc(s.id)}">
          <div class="sec-head">
            <h2 class="mono"><span>${num(i)}</span> <a href="${secHref(s)}">${esc(s.title)}</a></h2>
            <a class="more mono" href="${secHref(s)}">${items.length > lim ? `all ${items.length}` : "open"} ${icon("next")}</a>
          </div>
          ${view(s, items.slice(0, lim))}
        </section>`;
    }).join("");

    app.innerHTML = header() + `<main>${notice()}
        <section class="intro">
          <p class="statement">${inline(SITE.statement)}</p>
          ${SITE.hero === "sketch" ? `
          <figure class="mark sketch">
            <div id="hero-sketch"></div>
            <figcaption class="mono">${inline(SITE.heroCaption || "")}</figcaption>
          </figure>` : `
          <figure class="mark">
            <button id="mark" aria-label="Generate a new mark">${mark(SITE.name, { w: 9, live: true })}</button>
            <figcaption class="mono">specimen № <span id="markno">000</span> · click</figcaption>
          </figure>`}
        </section>${sections}</main>` + footer();

    if (SITE.hero === "sketch") startSketch();
    else {
      let n = 0;
      $("#mark").addEventListener("click", () => {
        n++;
        $("#mark").innerHTML = mark(SITE.name + n, { w: 9, live: true });
        $("#markno").textContent = String(n).padStart(3, "0");
      });
    }
    peekInit();
    after();
  }

  function section() {
    const s = secOf(params.get("s"));
    if (!s) return missing();
    current = "s:" + s.id;
    document.title = `${s.title} — ${SITE.name}`;
    const items = inSec(s.id);
    // filter rows: the section's own groups (content.js → filters), then any leftover tags
    const used = uniq(items.flatMap((e) => e.tags || []));
    const grouped = (s.filters || []).flatMap((f) => f.tags || []);
    const bars = (s.filters || []).map((f) =>
      filterBar(f.label.toLowerCase(), f.label, (f.tags || []).filter((t) => used.includes(t)).map((t) => [t, t])));
    bars.push(filterBar("tag", s.filters ? "other" : "tag", used.filter((t) => !grouped.includes(t)).map((t) => [t, t])));
    app.innerHTML = header() + `<main class="listing">${notice()}
        <div class="page-head">
          <h1>${esc(s.title)}</h1>
          <p class="mono"><span class="count">${items.length}</span> entries</p>
          ${s.intro ? `<p class="page-intro">${inline(s.intro)}</p>` : ""}
        </div>
        <section class="index">
          <div class="sec-head${s.filters ? " stack" : ""}">${bars.join("")}</div>
          ${items.length ? view(s, items) : `<p class="mono empty">nothing here yet.</p>`}
        </section>
      </main>` + footer();
    bindFilters($("main"));
    peekInit();
    after();
  }

  function archive() {
    current = "archive";
    document.title = `Archive — ${SITE.name}`;
    const groups = {};
    visible.forEach((e) => (groups[e.year || "undated"] ||= []).push(e));
    const years = Object.keys(groups).sort((a, b) =>
      a === "undated" ? 1 : b === "undated" ? -1 : Number(b) - Number(a));
    const kinds = SECTIONS.filter((s) => inSec(s.id).length).map((s) => [s.id, s.title]);
    const tags = uniq(visible.flatMap((e) => e.tags || [])).sort().map((t) => [t, t]);
    app.innerHTML = header() + `<main class="listing">${notice()}
        <div class="page-head">
          <h1>Archive</h1>
          <p class="mono"><span class="count">${visible.length}</span> entries · everything, by year</p>
        </div>
        <section class="index">
          <div class="sec-head stack">${filterBar("kind", "section", kinds)}${filterBar("tag", "tag", tags)}</div>
          ${years.map((y) => `<div class="year-group">
              <h2 class="y">${esc(y)}</h2>
              ${listView(groups[y], { archive: true })}
            </div>`).join("")}
        </section>
      </main>` + footer();
    bindFilters($("main"));
    peekInit();
    after();
  }

  function entry() {
    const e = visible.find((x) => x.id === params.get("id"));
    if (!e) return missing();
    const s = secOf(e.kind);
    current = "s:" + e.kind;
    document.title = `${e.title} — ${SITE.name}`;
    const rows = [
      [e.kind === "writing" ? "Date" : "Year", esc(e.date || e.year || "")],
      ["Section", s ? `<a href="${secHref(s)}">${esc(s.title)}</a>` : ""],
      ["Medium", esc(e.medium || "")],
      ...(e.meta || []).map(([k, v]) => [k, esc(v)]),
      ["Tags", (e.tags || []).map((t) => `<a class="tag-link" href="${tagHref(t)}">${esc(t)}</a>`).join(", ")],
    ].filter((r) => r[1]);
    const sibs = inSec(e.kind).filter((x) => !x.url);
    const i = sibs.indexOf(e);
    const prev = i > 0 ? sibs[i - 1] : null;
    const next = i > -1 && i < sibs.length - 1 ? sibs[i + 1] : null;

    app.innerHTML = header() + `<main class="entry">
        <aside class="meta"><div class="meta-in">
          ${mark(e.id, { color: e.color, live: true })}
          <h1>${esc(e.title)}${e.draft ? ' <span class="draft mono">draft</span>' : ""}</h1>
          ${e.subtitle ? `<p class="sub">${inline(e.subtitle)}</p>` : ""}
          <dl class="mono">${rows.map(([k, v]) => `<dt>${esc(k)}</dt><dd>${v}</dd>`).join("")}</dl>
          ${e.links ? BLOCKS.links({ items: e.links }) : ""}
          <a class="back mono" href="${s ? secHref(s) : "index.html"}">${icon("prev")} ${esc(s ? s.title : "home")}</a>
        </div></aside>
        <article class="body">
          ${(curMedia = e.media || "", renderBlocks(e.blocks))}
          <nav class="pager mono">
            <span>${prev ? `<a href="${href(prev)}">${icon("prev")} ${esc(prev.title)}</a>` : ""}</span>
            <span>${next ? `<a href="${href(next)}">${esc(next.title)} ${icon("next")}</a>` : ""}</span>
          </nav>
        </article>
      </main>` + footer();
    lightbox();
    after();
  }

  async function about() {
    current = "about";
    let blocks = SITE.about || [];
    try { blocks = parseEntry("about", await fetchText("pages/about.md")).blocks; } catch (e) {}
    const cv = (SITE.cv || []).filter((s) => s.items && s.items.length).map((s) => `
      <section class="cv"><h2 class="mono">${esc(s.title)}</h2>
        <dl>${s.items.map(([y, t]) => `<dt class="mono">${esc(y)}</dt><dd>${inline(t)}</dd>`).join("")}</dl>
      </section>`).join("");
    app.innerHTML = header() + `<main class="entry">
        <aside class="meta"><div class="meta-in">
          ${mark(SITE.name, { live: true })}
          <h1>About</h1>
          <dl class="mono">
            ${SITE.location ? `<dt>Based</dt><dd>${esc(SITE.location)}</dd>` : ""}
            ${SITE.email ? `<dt>Contact</dt><dd><a href="mailto:${esc(SITE.email)}">${esc(SITE.email)}</a></dd>` : ""}
          </dl>
        </div></aside>
        <article class="body">${renderBlocks(blocks)}${cv}</article>
      </main>` + footer();
    lightbox();
    after();
  }

  /* ---------- lightbox ---------- */
  function lightbox() {
    const imgs = $$("img[data-lb]");
    if (!imgs.length) return;
    const dlg = document.createElement("dialog");
    dlg.id = "lb";
    dlg.innerHTML = `<img alt=""><div class="lb-bar mono">
      <button data-d="-1" aria-label="previous">${icon("prev")}</button><span class="lb-n"></span>
      <button data-d="1" aria-label="next">${icon("next")}</button><button class="lb-x" aria-label="close">${icon("close")}</button></div>`;
    document.body.append(dlg);
    let cur = 0;
    const show = (k) => {
      cur = (k + imgs.length) % imgs.length;
      $("img", dlg).src = imgs[cur].src;
      $("img", dlg).alt = imgs[cur].alt;
      $(".lb-n", dlg).textContent = `${String(cur + 1).padStart(2, "0")} / ${String(imgs.length).padStart(2, "0")}`;
    };
    imgs.forEach((im, k) => im.addEventListener("click", () => { show(k); dlg.showModal(); }));
    $$("[data-d]", dlg).forEach((b) => b.addEventListener("click", () => show(cur + +b.dataset.d)));
    $(".lb-x", dlg).addEventListener("click", () => dlg.close());
    dlg.addEventListener("click", (ev) => { if (ev.target === dlg) dlg.close(); });
    document.addEventListener("keydown", (ev) => {
      if (!dlg.open) return;
      if (ev.key === "ArrowLeft") show(cur - 1);
      if (ev.key === "ArrowRight") show(cur + 1);
    });
  }

  /* ---------- start ----------
     async / await = "wait for the files to arrive before going on". Then the page named in
     <body data-page="…"> is looked up in { home, section, … } and run. */
  (async () => {
    if (location.protocol === "file:" && Array.isArray(SITE.order)) {
      app.innerHTML = `<main class="missing mono"><p>The entries are Markdown files, so the site needs a local server to read them.</p>
        <p>In VS Code: right-click index.html → <b>Open with Live Server</b>.</p></main>`;
      return;
    }
    await load();
    ({ home, section, archive, entry, about })[page]?.();
  })();
})();
