/* ==========================================================================
   YOUR HOMEPAGE SKETCH · p5.js (Processing for the web)

   Processing → p5.js, the only differences you need for now:
     void setup()        →  function setup()
     int x = 5;          →  let x = 5;
     size(400, 400);     →  createCanvas(400, 400);
     println(x);         →  console.log(x);   (see it in the browser: F12 → Console)
   Everything else — line, ellipse, arc, sin, cos, map, noise, random,
   push/pop, translate, rotate, mouseX, frameCount — works the same.
   Reference: https://p5js.org/reference/

   Helpers from the website (so colours follow light / dark mode):
     ink()      the text colour         paper()   the background colour
     accent()   the red                 heroBox() the size of the space on the page
   ========================================================================== */

// ---- knobs: change these first --------------------------------------------
let lines = 40;        // how many vertical lines
let wave = 0.32;       // how fast the wave travels along the lines (try 0.1 … 0.8)
let speed = 0.025;     // how fast it moves in time
let weight = 2;        // line thickness

let t = 0;

function setup() {
  const box = heroBox();
  createCanvas(box.w, box.h).parent("hero-sketch");
  strokeCap(SQUARE);
}

function draw() {
  clear();                       // transparent: the page's paper shows through
  stroke(ink());
  strokeWeight(weight);

  const gap = width / lines;
  const top = height * 0.15;     // where every line starts
  const shortest = height * 0.15;
  const longest = height * 0.7;

  for (let i = 0; i < lines; i++) {
    const x = gap * (i + 0.5);

    // DOUBLE HELIX: even lines follow one sine wave,
    // odd lines follow the same wave half a turn (PI) later.
    const strand = i % 2 === 0 ? 0 : PI;
    const s = sin(i * wave + t + strand);                 // -1 … 1
    const len = map(s, -1, 1, shortest, longest);

    line(x, top, x, top + len);
  }

  t += speed;
}

// keep the sketch the right size when the window changes
function windowResized() {
  const box = heroBox();
  resizeCanvas(box.w, box.h);
}

// press "s" to save the current frame as a PNG (only while drafts are on,
// so visitors don't trigger it). Handy for thumbnails and cover images.
function keyPressed() {
  if (key === "s" && drafts()) saveCanvas("hero-" + frameCount, "png");
}

/* ==========================================================================
   EXERCISES: small steps from your old sketches towards something new

   1. WARM UP     Change the knobs at the top. Find a setting you like.

   2. THE HAND    Let the mouse bend the wave. Inside draw(), before the loop:
                    wave = map(mouseX, 0, width, 0.05, 0.8, true);
                  (the last `true` keeps it in range when the mouse is outside)

   3. ONE COLOUR  Draw a single line in the accent colour:
                    if (i === 7) stroke(accent()); else stroke(ink());

   4. ARC STUDY   Swap the lines for arcs around the centre, like your spiral:
                    noFill();
                    arc(width/2, height/2, i*gap, i*gap, 0, map(s, -1, 1, 0, TWO_PI));

   5. CORRUPT     Add flicker: skip a line now and then
                    if (random() < 0.05) continue;
                  or nudge it:  x += random(-2, 2);

   6. YOUR NAME   Make it the same "random" every visit:
                    randomSeed(42);  noiseSeed(42);   (in setup)
   ========================================================================== */