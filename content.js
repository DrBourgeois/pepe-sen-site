/* ==========================================================================
   SETTINGS + ORDER. The works themselves live in the entries/ folder,
   one Markdown (.md) file each. See entries/_TEMPLATE.md for how to write one.

   ADD A WORK      1. copy entries/_TEMPLATE.md → entries/my-new-work.md
                   2. write it
                   3. add "my-new-work" to the order list below
   REMOVE A WORK   delete its name from the order list (the file can stay).
   REORDER         move names up and down in the order list.
   ABOUT PAGE      edit pages/about.md
   ========================================================================== */

const SITE = {
  name: "Pepe Sen",
  tagline: "digital media / photography / installations",
  statement:
    "truth, if it exists,is not a pointbut a pattern —visible only where two waves cross.",
  location: "Bremen, DE",
  email: "msen@hfk-bremen.de.com", // TODO: your public email
  links: [
    { label: "GitHub", url: "https://github.com/DrBourgeois" },
  ],

  // ⚠ set to false before publishing, so drafts disappear from the live site
  showDrafts: true,
  homeLimit: 6,

  // ---- the order of everything on the site (file names in entries/, without .md) ----
  order: [
    "the-cord-that-feeds",
    "delay-as-resistance",

   
    "photographs",
    "circuit-bending-wip",
    "differential-contours",
    "poster-series",
    "coapparition",
    "flowers",
    "reimagining-fragments",
    "xfn-sketch",
    "poster-series-2",
    "oscillating-dialogues",
    "slime-mold",
    "rotary-harmonics",
    
  ],

  sections: [
    { id: "art", title: "Art", layout: "list", intro: "Installations, instruments and speculative devices." },
    { id: "design", title: "Design", layout: "grid", intro: "Photography, glitch and generated images." },
    { id: "lab", title: "Lab", layout: "list", intro: "Experiments and works in progress, guts out." },
    { id: "writing", title: "Writing", layout: "list", intro: "Essays and texts." },
  ],

  // ---- the pixel layer ----
  marks: "creatures",  // "creatures" (pixel sprites) or "tiles" (the Bauhaus shapes)
  dither: true,        // image grid thumbnails drawn as dithered pixels until hovered
  ditherSize: 100,      // pixels across a dithered thumbnail (smaller = chunkier)
  ditherColour: "image",   // "image" = the image's own colour · "creature" = the old way
  ditherContrast: 1.25,    // 1 = as it is · 1.5 = punchier · 0.8 = softer
  creatureColors: ["#3a2bd0", "#0e9f87", "#de0672", "#e2231a", "#2a8a12", "#ff7a00"],

  cv: [
  ],
};
